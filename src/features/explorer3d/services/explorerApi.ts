import type { OsmCityData, RouteResult, TravelMode } from '../types/index.ts';
import { haversineDistanceKm } from '../utils/geo.ts';

const osmClientCache = new Map<string, OsmCityData>();

export async function fetchOsmCityData(
  lat: number,
  lng: number,
  radiusMeters = 600
): Promise<OsmCityData> {
  const key = `${lat.toFixed(3)},${lng.toFixed(3)},${radiusMeters}`;
  const cached = osmClientCache.get(key);
  if (cached) return cached;

  try {
    const res = await fetch('/api/osm/city', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lat, lng, radiusMeters }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as OsmCityData;
    osmClientCache.set(key, data);
    return data;
  } catch {
    return {
      status: 'unavailable',
      fetchedAt: Date.now(),
      centerLat: lat,
      centerLng: lng,
      radiusMeters,
      buildings: [],
      roads: [],
      message:
        'Live OpenStreetMap 3D footprints could not be loaded. Displaying curated landmark models and 2D map data.',
    };
  }
}

export async function fetchRouteBetweenPoints(
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number,
  mode: TravelMode
): Promise<RouteResult> {
  const straightLineKm = haversineDistanceKm(fromLat, fromLng, toLat, toLng);
  try {
    const res = await fetch('/api/routes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fromLat, fromLng, toLat, toLng, mode }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as RouteResult;
  } catch {
    return {
      routingAvailable: false,
      mode,
      straightLineKm,
      geometry: [],
      source: 'Haversine (straight-line only)',
      message: 'Live routing is temporarily unavailable; displaying straight-line distance.',
    };
  }
}

export interface DestinationIntelligence {
  summary: string;
  localCulture: string;
  suggestedDuration: string;
  highlights: string[];
  travelTips: string[];
}

export async function fetchDestinationIntelligence(params: {
  destination: string;
  region?: string;
  languageName: string;
  languageNative: string;
}): Promise<{ intelligence?: DestinationIntelligence; error?: string }> {
  try {
    const res = await fetch('/api/gemini/destination', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.intelligence) {
      return { error: data?.error || 'AI destination brief is unavailable right now.' };
    }
    return { intelligence: data.intelligence };
  } catch {
    return { error: 'Network error while requesting destination intelligence.' };
  }
}

export async function fetchLandmarkIntelligence(params: {
  landmarkName: string;
  destinationName: string;
  question?: string;
  languageName: string;
  languageNative: string;
}): Promise<{ reply?: string; error?: string }> {
  try {
    const res = await fetch('/api/gemini/landmark', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.reply) {
      return { error: data?.error || 'AI landmark insights are unavailable right now.' };
    }
    return { reply: data.reply };
  } catch {
    return { error: 'Network error while requesting landmark insights.' };
  }
}
