import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const GEMINI_MODEL = 'gemini-helium';

// Simple in-memory cache for OpenStreetMap Overpass responses (30 min TTL)
const osmCache = new Map<string, { expiresAt: number; payload: unknown }>();
const OSM_CACHE_TTL_MS = 30 * 60 * 1000;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function parseFiniteCoord(val: unknown, min: number, max: number): number | null {
  const n = Number(val);
  if (!Number.isFinite(n) || n < min || n > max) return null;
  return n;
}

function computeHaversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function parseOsmBuildingHeight(tags: Record<string, string> | undefined): { height: number; levels?: number } {
  if (!tags) return { height: 9 };
  const rawHeight = tags['height'];
  if (rawHeight) {
    const num = parseFloat(rawHeight);
    if (Number.isFinite(num) && num > 1) {
      return { height: Math.max(4, Math.min(140, num)) };
    }
  }
  const rawLevels = tags['building:levels'];
  if (rawLevels) {
    const lv = parseFloat(rawLevels);
    if (Number.isFinite(lv) && lv >= 1) {
      return { height: Math.max(4, Math.min(120, lv * 3.4)), levels: Math.round(lv) };
    }
  }
  const bType = (tags['building'] || '').toLowerCase();
  if (bType === 'temple' || bType === 'mosque' || bType === 'church' || bType === 'cathedral') {
    return { height: 15 };
  }
  if (bType === 'commercial' || bType === 'hotel' || bType === 'office') {
    return { height: 16 };
  }
  return { height: 8.5 };
}

const ITINERARY_SCHEMA = {
  type: 'object',
  properties: {
    tripTitle: { type: 'string' },
    destinationName: { type: 'string' },
    overview: { type: 'string' },
    totalEstimatedInr: { type: 'number' },
    budgetBreakdownInr: {
      type: 'object',
      properties: {
        transportation: { type: 'number' },
        accommodation: { type: 'number' },
        food: { type: 'number' },
        activities: { type: 'number' },
        shopping: { type: 'number' },
        other: { type: 'number' },
      },
      required: ['transportation', 'accommodation', 'food', 'activities', 'shopping', 'other'],
    },
    days: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          dayNumber: { type: 'number' },
          theme: { type: 'string' },
          morning: { type: 'string' },
          afternoon: { type: 'string' },
          evening: { type: 'string' },
          localFood: { type: 'string' },
          estimatedDayCostInr: { type: 'number' },
        },
        required: ['dayNumber', 'theme', 'morning', 'afternoon', 'evening', 'localFood', 'estimatedDayCostInr'],
      },
    },
    topAttractions: { type: 'array', items: { type: 'string' } },
    recommendedStays: { type: 'array', items: { type: 'string' } },
    transportAdvice: { type: 'string' },
    travelTips: { type: 'array', items: { type: 'string' } },
  },
  required: [
    'tripTitle',
    'destinationName',
    'overview',
    'totalEstimatedInr',
    'budgetBreakdownInr',
    'days',
    'topAttractions',
    'recommendedStays',
    'transportAdvice',
    'travelTips',
  ],
};

const DESTINATION_INTEL_SCHEMA = {
  type: 'object',
  properties: {
    summary: { type: 'string' },
    localCulture: { type: 'string' },
    suggestedDuration: { type: 'string' },
    highlights: { type: 'array', items: { type: 'string' } },
    travelTips: { type: 'array', items: { type: 'string' } },
  },
  required: ['summary', 'localCulture', 'suggestedDuration', 'highlights', 'travelTips'],
};

async function createServerApp() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // =========================================================================
  // OPENSTREETMAP OVERPASS API (Buildings + Roads with safe caching & bounds)
  // =========================================================================
  app.post('/api/osm/city', async (req: Request, res: Response) => {
    const lat = parseFiniteCoord(req.body?.lat, -90, 90);
    const lng = parseFiniteCoord(req.body?.lng, -180, 180);
    if (lat === null || lng === null) {
      res.status(400).json({ error: 'Valid latitude and longitude are required.' });
      return;
    }

    const radiusMeters = Math.max(250, Math.min(800, Math.round(Number(req.body?.radiusMeters) || 600)));
    const cacheKey = `${lat.toFixed(3)},${lng.toFixed(3)},${radiusMeters}`;
    const cached = osmCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      res.json(cached.payload);
      return;
    }

    const overpassQuery = `[out:json][timeout:6];(way["building"](around:${radiusMeters},${lat},${lng});way["highway"~"primary|secondary|tertiary|residential|pedestrian|living_street"](around:${radiusMeters},${lat},${lng}););out geom 320;`;

    try {
      const response = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          'User-Agent': 'TravelMateAI/1.0',
        },
        body: `data=${encodeURIComponent(overpassQuery)}`,
        signal: AbortSignal.timeout(7000),
      });

      if (!response.ok) {
        throw new Error(`Overpass HTTP ${response.status}`);
      }

      const data = (await response.json()) as {
        elements?: Array<{
          type: string;
          id: number;
          tags?: Record<string, string>;
          geometry?: Array<{ lat: number; lon: number }>;
        }>;
      };

      const buildings: Array<{
        id: string;
        name?: string;
        height: number;
        levels?: number;
        buildingType?: string;
        footprint: Array<[number, number]>;
      }> = [];
      const roads: Array<{
        id: string;
        name?: string;
        roadType: string;
        points: Array<[number, number]>;
      }> = [];

      for (const el of data.elements || []) {
        if (el.type !== 'way' || !Array.isArray(el.geometry) || el.geometry.length < 2) continue;
        const tags = el.tags || {};

        if (tags['building'] && el.geometry.length >= 4 && buildings.length < 220) {
          const { height, levels } = parseOsmBuildingHeight(tags);
          const footprint: Array<[number, number]> = el.geometry
            .filter((pt) => Number.isFinite(pt?.lat) && Number.isFinite(pt?.lon))
            .slice(0, 28)
            .map((pt) => [pt.lat, pt.lon]);
          if (footprint.length >= 4) {
            buildings.push({
              id: `osm-b-${el.id}`,
              name: tags['name'] ? sanitizeText(tags['name'], 80) : undefined,
              height,
              levels,
              buildingType: sanitizeText(tags['building'], 40),
              footprint,
            });
          }
        } else if (tags['highway'] && roads.length < 160) {
          const points: Array<[number, number]> = el.geometry
            .filter((pt) => Number.isFinite(pt?.lat) && Number.isFinite(pt?.lon))
            .slice(0, 32)
            .map((pt) => [pt.lat, pt.lon]);
          if (points.length >= 2) {
            roads.push({
              id: `osm-r-${el.id}`,
              name: tags['name'] ? sanitizeText(tags['name'], 80) : undefined,
              roadType: sanitizeText(tags['highway'], 30),
              points,
            });
          }
        }
      }

      const payload = {
        status: buildings.length > 0 || roads.length > 0 ? 'osm-live' : 'unavailable',
        fetchedAt: Date.now(),
        centerLat: lat,
        centerLng: lng,
        radiusMeters,
        buildings,
        roads,
        message:
          buildings.length === 0
            ? 'Detailed OpenStreetMap building footprints are limited at this center; showing curated landmark models and 2D map data.'
            : undefined,
      };

      // Bound cache size
      if (osmCache.size > 40) {
        const firstKey = osmCache.keys().next().value;
        if (firstKey) osmCache.delete(firstKey);
      }
      osmCache.set(cacheKey, { expiresAt: Date.now() + OSM_CACHE_TTL_MS, payload });
      res.json(payload);
    } catch {
      res.json({
        status: 'unavailable',
        fetchedAt: Date.now(),
        centerLat: lat,
        centerLng: lng,
        radiusMeters,
        buildings: [],
        roads: [],
        message:
          'Live OpenStreetMap 3D footprints could not be reached right now. Showing curated landmark geometry and 2D map orientation.',
      });
    }
  });

  // =========================================================================
  // OSRM ROUTING PROXY (Road distance vs Straight-line Haversine distance)
  // =========================================================================
  app.post('/api/routes', async (req: Request, res: Response) => {
    const fromLat = parseFiniteCoord(req.body?.fromLat, -90, 90);
    const fromLng = parseFiniteCoord(req.body?.fromLng, -180, 180);
    const toLat = parseFiniteCoord(req.body?.toLat, -90, 90);
    const toLng = parseFiniteCoord(req.body?.toLng, -180, 180);
    if (fromLat === null || fromLng === null || toLat === null || toLng === null) {
      res.status(400).json({ error: 'Valid origin and destination coordinates are required.' });
      return;
    }

    const rawMode = sanitizeText(req.body?.mode, 20).toLowerCase();
    const mode: 'walking' | 'driving' | 'cycling' =
      rawMode === 'walking' || rawMode === 'cycling' ? rawMode : 'driving';
    const straightLineKm = computeHaversineKm(fromLat, fromLng, toLat, toLng);

    // Public router.project-osrm.org serves driving only; FOSSGIS hosts genuine foot & bike profiles.
    const routeUrl =
      mode === 'walking'
        ? `https://routing.openstreetmap.de/routed-foot/route/v1/foot/${fromLng},${fromLat};${toLng},${toLat}?overview=full&geometries=geojson`
        : mode === 'cycling'
        ? `https://routing.openstreetmap.de/routed-bike/route/v1/bike/${fromLng},${fromLat};${toLng},${toLat}?overview=full&geometries=geojson`
        : `https://router.project-osrm.org/route/v1/driving/${fromLng},${fromLat};${toLng},${toLat}?overview=full&geometries=geojson`;

    try {
      const response = await fetch(routeUrl, {
        headers: { 'User-Agent': 'TravelMateAI/1.0' },
        signal: AbortSignal.timeout(6000),
      });

      if (!response.ok) {
        throw new Error(`OSRM HTTP ${response.status}`);
      }

      const data = (await response.json()) as {
        code?: string;
        routes?: Array<{
          distance: number;
          duration: number;
          geometry?: { coordinates?: Array<[number, number]> };
        }>;
      };

      const route = data.routes?.[0];
      if (data.code !== 'Ok' || !route) {
        throw new Error('No route found');
      }

      const geometry: Array<[number, number]> = (route.geometry?.coordinates || []).map(
        ([lon, lat]) => [lat, lon]
      );

      res.json({
        routingAvailable: true,
        mode,
        straightLineKm,
        roadDistanceKm: route.distance / 1000,
        durationMinutes: route.duration / 60,
        geometry,
        source: mode === 'driving' ? 'OSRM (OpenStreetMap)' : 'OSRM FOSSGIS (OpenStreetMap)',
      });
    } catch {
      res.json({
        routingAvailable: false,
        mode,
        straightLineKm,
        geometry: [],
        source: 'Haversine (straight-line only)',
        message: 'Live road routing service is currently unavailable; showing straight-line distance only.',
      });
    }
  });

  // =========================================================================
  // GEMINI AI TRIP ITINERARY (accepts selected 3D Explorer landmarks & weather)
  // =========================================================================
  app.post('/api/gemini/itinerary', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini API is not configured on the server.' });
      return;
    }

    const body = req.body ?? {};
    const destination = sanitizeText(body.destination, 160);
    const origin = sanitizeText(body.origin, 160) || 'India';
    const departureDate = sanitizeText(body.departureDate, 32);
    const returnDate = sanitizeText(body.returnDate, 32);
    const travelStyle = sanitizeText(body.travelStyle, 80) || 'Relaxation';
    const transport = sanitizeText(body.transport, 120) || 'Flight + Private Cab';
    const accommodation = sanitizeText(body.accommodation, 160) || 'Boutique Heritage Hotel';
    const languageName = sanitizeText(body.languageName, 80) || 'English';
    const languageNative = sanitizeText(body.languageNative, 80) || 'English';
    const weatherSummary = sanitizeText(body.weatherSummary, 240);

    const travellers = Math.max(1, Math.min(50, Math.round(Number(body.travellers) || 2)));
    const budgetInr = Math.max(1000, Math.min(50000000, Math.round(Number(body.budgetInr) || 45000)));
    const numDays = Math.max(1, Math.min(10, Math.round(Number(body.numDays) || 4)));

    const rawInterests: unknown[] = Array.isArray(body.interests) ? body.interests : [];
    const interests = rawInterests
      .map((item) => sanitizeText(item, 60))
      .filter(Boolean)
      .slice(0, 12);

    const rawSelected: unknown[] = Array.isArray(body.selectedAttractions) ? body.selectedAttractions : [];
    const selectedAttractions = rawSelected
      .map((item) => sanitizeText(item, 120))
      .filter(Boolean)
      .slice(0, 12);

    if (!destination) {
      res.status(400).json({ error: 'Destination is required.' });
      return;
    }

    const prompt = `Create a detailed, realistic ${numDays}-day luxury & smart travel itinerary for ${destination} departing from ${origin} for ${travellers} travellers.
Dates: ${departureDate || 'flexible'} to ${returnDate || 'flexible'}.
Total Budget: ₹${budgetInr} INR.
Travel Style: ${travelStyle}.
Interests: ${interests.length > 0 ? interests.join(', ') : 'Culture, Heritage, Food'}.
${selectedAttractions.length > 0 ? `MUST-INCLUDE LANDMARKS & EXPERIENCES SELECTED BY USER: ${selectedAttractions.join(', ')}.` : ''}
${weatherSummary ? `Current Weather Context: ${weatherSummary}.` : ''}
Transportation Preference: ${transport}.
Accommodation Preference: ${accommodation}.
CRITICAL LANGUAGE REQUIREMENT: Write all descriptive text (title, overview, day themes, morning/afternoon/evening activities, attraction descriptions, food recommendations, stay suggestions, and travel tips) fluently in ${languageName} (${languageNative}). Keep JSON keys in English. Do not fabricate opening hours if uncertain.`;

    try {
      const interaction = await ai.interactions.create({
        model: GEMINI_MODEL,
        input: prompt,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: ITINERARY_SCHEMA,
        },
      });

      const text = interaction.output_text?.trim();
      if (!text) {
        res.status(502).json({ error: 'Received an empty response from Gemini.' });
        return;
      }

      const itinerary = JSON.parse(text);
      if (!itinerary || !Array.isArray(itinerary.days) || !itinerary.tripTitle) {
        res.status(502).json({ error: 'Gemini returned an unexpected itinerary format.' });
        return;
      }
      res.json({ itinerary });
    } catch (err) {
      console.error('Gemini itinerary generation error:', err);
      res.status(502).json({ error: 'Failed to generate itinerary with Gemini.' });
    }
  });

  // =========================================================================
  // GEMINI DESTINATION INTELLIGENCE
  // =========================================================================
  app.post('/api/gemini/destination', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini API is not configured on the server.' });
      return;
    }

    const destination = sanitizeText(req.body?.destination, 160);
    const region = sanitizeText(req.body?.region, 120);
    const languageName = sanitizeText(req.body?.languageName, 80) || 'English';
    const languageNative = sanitizeText(req.body?.languageNative, 80) || 'English';

    if (!destination) {
      res.status(400).json({ error: 'Destination is required.' });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: GEMINI_MODEL,
        input: `Provide concise, factual destination intelligence for ${destination}${region ? `, ${region}` : ''}. Describe the character of the place, local culture, suggested stay duration, 4 highlights, and 3 practical travel tips. Write all text fluently in ${languageName} (${languageNative}). Do not invent exact ticket prices or opening hours.`,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: DESTINATION_INTEL_SCHEMA,
        },
      });

      const text = interaction.output_text?.trim();
      if (!text) {
        res.status(502).json({ error: 'Received an empty response from Gemini.' });
        return;
      }

      const data = JSON.parse(text);
      if (!data || typeof data.summary !== 'string' || !Array.isArray(data.highlights)) {
        res.status(502).json({ error: 'Gemini returned an unexpected destination brief format.' });
        return;
      }
      res.json({ intelligence: data });
    } catch (err) {
      console.error('Gemini destination intelligence error:', err);
      res.status(502).json({ error: 'Failed to load destination intelligence.' });
    }
  });

  // =========================================================================
  // GEMINI LANDMARK INTELLIGENCE
  // =========================================================================
  app.post('/api/gemini/landmark', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini API is not configured on the server.' });
      return;
    }

    const landmarkName = sanitizeText(req.body?.landmarkName, 160);
    const destinationName = sanitizeText(req.body?.destinationName, 160);
    const question = sanitizeText(req.body?.question, 800);
    const languageName = sanitizeText(req.body?.languageName, 80) || 'English';
    const languageNative = sanitizeText(req.body?.languageNative, 80) || 'English';

    if (!landmarkName) {
      res.status(400).json({ error: 'Landmark name is required.' });
      return;
    }

    const prompt = question
      ? `The traveller is currently viewing "${landmarkName}"${destinationName ? ` in ${destinationName}` : ''} inside TravelMate 3D Explorer. Answer their question accurately and concisely without inventing opening hours or unverified figures. Question: ${question}`
      : `Provide a rich, factual brief about "${landmarkName}"${destinationName ? ` in ${destinationName}` : ''}, covering architectural highlights, historical context, nearby things to explore, and one photography or timing tip. Avoid fabricating exact ticket fees or opening hours.`;

    try {
      const interaction = await ai.interactions.create({
        model: GEMINI_MODEL,
        system_instruction: `You are TravelMate AI's cultural historian and architectural guide. Respond clearly and warmly in ${languageName} (${languageNative}). Keep answers crisp and scannable (2-3 short paragraphs or brief bullet points).`,
        input: prompt,
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'Received an empty reply from Gemini.' });
        return;
      }

      res.json({ reply });
    } catch (err) {
      console.error('Gemini landmark intelligence error:', err);
      res.status(502).json({ error: 'Failed to load landmark intelligence.' });
    }
  });

  // =========================================================================
  // GEMINI CONTEXT-AWARE CONCIERGE CHAT
  // =========================================================================
  app.post('/api/gemini/chat', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini API is not configured on the server.' });
      return;
    }

    const body = req.body ?? {};
    const message = sanitizeText(body.message, 2000);
    const languageName = sanitizeText(body.languageName, 80) || 'English';
    const languageNative = sanitizeText(body.languageNative, 80) || 'English';

    const ctx = body.context && typeof body.context === 'object' ? body.context : {};
    const ctxDest = sanitizeText(ctx.destinationName, 120);
    const ctxLandmark = sanitizeText(ctx.landmarkName, 140);
    const ctxItinerary = sanitizeText(ctx.currentItineraryTitle, 160);
    const ctxPrefs = sanitizeText(ctx.travelPreferences, 240);
    const savedPlaces: string[] = Array.isArray(ctx.savedPlaces)
      ? ctx.savedPlaces.map((p: unknown) => sanitizeText(p, 80)).filter(Boolean).slice(0, 10)
      : [];

    if (!message) {
      res.status(400).json({ error: 'Message is required.' });
      return;
    }

    const contextBlock = [
      ctxDest ? `Active destination: ${ctxDest}` : '',
      ctxLandmark ? `Selected landmark in 3D Explorer: ${ctxLandmark}` : '',
      ctxItinerary ? `Active itinerary: ${ctxItinerary}` : '',
      savedPlaces.length > 0 ? `User saved/wishlisted places: ${savedPlaces.join(', ')}` : '',
      ctxPrefs ? `User preferences: ${ctxPrefs}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const interaction = await ai.interactions.create({
        model: GEMINI_MODEL,
        system_instruction: `You are TravelMate AI, an expert luxury Indian & global travel concierge. Respond helpfully, concisely, and warmly in ${languageName} (${languageNative}). Use the live user context below when relevant to answer questions like "what is near this location?". Do not fabricate exact opening hours or live prices.${contextBlock ? `\n\nLIVE CONTEXT:\n${contextBlock}` : ''}`,
        input: message,
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'Received an empty reply from Gemini.' });
        return;
      }

      res.json({ reply });
    } catch (err) {
      console.error('Gemini chat error:', err);
      res.status(502).json({ error: 'Failed to get a response from Gemini.' });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((req: Request, res: Response, next: NextFunction) => {
      if (req.method !== 'GET' || req.path.startsWith('/api/')) {
        next();
        return;
      }
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        next();
      }
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`TravelMate AI server running on http://0.0.0.0:${port}`);
  });
}

createServerApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
