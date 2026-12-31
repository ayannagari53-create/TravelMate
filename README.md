# TravelMate AI

TravelMate AI is an intelligent travel discovery, interactive **3D destination exploration**, and AI itinerary-planning platform powered by a React 19 + Vite 6 + Tailwind CSS v4 frontend and an Express 5 (`server.ts`) backend.

It combines curated Indian and global destinations, boutique stays, a photo gallery, live weather, multilingual UI/voice input across English + 22 scheduled Indian languages (with Urdu RTL), server-side Gemini AI trip generation and concierge chat, and the integrated **TravelMate 3D Explorer**.

## Key Features

- **TravelMate 3D Explorer (`3D Explorer`)**:
  - **Three Viewing Modes**: Interactive **2D Map View** (Leaflet + OpenStreetMap), **3D City View** (Three.js + React Three Fiber + Drei with live OpenStreetMap Overpass building extrusions/roads where available and curated landmark monuments), and **Street Photos** (curated photography with honest external links to Google Street View 360° panoramas).
  - **Cinematic Exploration Mode**: Smooth automated camera flythroughs between highlights with Play/Pause, Reset, Exit, floating labels toggle, and optional procedural ambient soundscape (disabled by default).
  - **Interactive Landmark Discovery**: Clickable monuments in both 2D and 3D views opening a detail panel with coordinates, historical & architectural context, verified/unverified visitor info disclosure, nearby sites, Wishlist save, Add to Itinerary queue, Directions link, and live AI landmark Q&A.
  - **Smart Distance & Route Tools**: Select start/end points and travel mode (Walking, Driving, Cycling). Clearly separates straight-line (Haversine) distance from actual OSRM road distance and travel time.
  - **Heritage & History Explorer**: Architectural identity, historical timelines, interactive heritage walking routes overlaid on the 2D map, living traditions, and public reference links.
  - **India-First Coverage (14 Curated Destinations)**: Lucknow, Jaipur, Delhi, Agra, Varanasi, Mumbai, Bengaluru, Hyderabad, Goa, Mysuru, Kochi, and Udaipur, plus international cities Kyoto and Interlaken.
- **Local Experiences (`Experiences`)**: Searchable and filterable catalog of regional dishes, heritage cafés, artisan markets, shopping, and living culture across all curated destinations, with Save, Add to Itinerary queue, and jump-to-3D actions.
- **AI Trip Planner & Context-Aware Concierge**:
  - Server-side Gemini AI generates structured day-by-day itineraries tailored to budget, dates, pace, interests, queued 3D Explorer landmarks, and live weather, with an automatic smart offline fallback when unavailable.
  - Floating TravelMate AI Concierge receives active explorer destination/landmark context, saved places, and trip preferences.
- **Photo Gallery & Memories (`Gallery`)**: Curated snapshots plus user photo uploads (drag-and-drop with compression or URL), `localStorage` persistence, lightbox, likes, filters, and direct trip-planner handoff.
- **All Original TravelMate Features Preserved**: Home, Destinations (with **Explore in 3D** buttons), Hotels & Boutique Stays, Budget Planner with Recharts pie/bar charts, Saved Trips vault (edit/share/print/delete), Wishlist drawer, Voice Input (Web Speech API with Indian language fallbacks), 3 Themes (Sanctuary, Midnight, Ivory), 6 Currencies, and English + 22 scheduled Indian languages.

## Architecture

```text
/
├── server.ts                               # Express 5 API + Vite dev middleware + static SPA fallback
├── main.tsx                                # Main App shell, navigation, planner, hotels, concierge, themes
├── index.html                              # HTML entry point
├── metadata.json                           # App metadata, microphone permission & server-side Gemini flag
├── package.json                            # Full-stack scripts ("dev": "tsx server.ts", "start": "node server.ts")
├── src/
│   ├── main.tsx                            # React root mount
│   ├── index.css                           # Tailwind CSS v4 entry
│   ├── components/
│   │   └── PhotoGallery.tsx                # Traveller snapshots & user photo uploads
│   └── features/
│       ├── explorer3d/
│       │   ├── components/
│       │   │   ├── TravelMateExplorer.tsx  # 3-pane explorer workspace (lazy-loads 3D canvas)
│       │   │   ├── Explorer3DCanvas.tsx    # Three.js / R3F scene, OSM buildings, monuments, cinematic rig
│       │   │   ├── Map2DView.tsx           # Leaflet + OpenStreetMap 2D map, routes & walking trails
│       │   │   ├── StreetImageryView.tsx   # Curated destination photos + external Google Street View launcher
│       │   │   ├── LandmarkDetailPanel.tsx # Landmark info, actions, sources & live AI Q&A
│       │   │   └── HeritagePanel.tsx       # Timelines, architecture, walking routes & traditions
│       │   ├── data/
│       │   │   └── destinations.ts         # Curated WGS84 coordinates, landmarks, heritage & experiences
│       │   ├── services/
│       │   │   └── explorerApi.ts          # Client wrappers for Express proxy endpoints
│       │   ├── types/
│       │   │   └── index.ts                # Shared TypeScript interfaces
│       │   └── utils/
│       │       └── geo.ts                  # Haversine distance, coordinate projection, Maps URLs, Web Audio
│       └── experiences/
│           └── LocalExperiencesPage.tsx    # Filterable food, market, cafe & cultural experiences view
```

## Server API Routes (`server.ts`)

All external AI and geo-proxy requests run server-side through Express:

| Endpoint | Method | Purpose |
| :--- | :--- | :--- |
| `/api/osm/city` | `POST` | Proxies OpenStreetMap Overpass API for building footprints/heights and roads (radius 250–800m, 30-min in-memory cache). Returns `osm-live` or honest `unavailable` status. |
| `/api/routes` | `POST` | Proxies OSRM routing (`walking`, `driving`, `cycling`). Always returns `straightLineKm` and adds `roadDistanceKm`/`durationMinutes`/`geometry` when routing succeeds. |
| `/api/gemini/itinerary` | `POST` | Server-side Gemini structured itinerary generator (accepts `selectedAttractions` and `weatherSummary`). |
| `/api/gemini/chat` | `POST` | Server-side Gemini concierge chat (accepts active destination/landmark context, saved places, and preferences). |
| `/api/gemini/destination` | `POST` | Server-side Gemini structured destination intelligence (overview, culture, etiquette, best times, tips). |
| `/api/gemini/landmark` | `POST` | Server-side Gemini landmark guide & custom Q&A. |

## Data Sources & Honest Limitations

- **OpenStreetMap Overpass API** (no key required): Provides real building footprints/heights and roads around destination coordinates when Overpass responds quickly. Coverage varies by neighborhood; when unavailable, the 3D scene clearly indicates that live OSM geometry could not be loaded rather than fabricating fake city blocks.
- **OSRM Public Router** (no key required): Provides road/walking/cycling routing and duration estimates. When unavailable, the UI clearly falls back to dashed straight-line (Haversine) distance and links out to Google Maps Directions.
- **Open-Meteo** (no key required): Real-time geocoding and weather forecasts.
- **Street-Level Imagery**: TravelMate AI does not fabricate synthetic 3D streets as real photography. The Street Photos mode displays curated verified destination photos and provides direct links to open Google Street View 360° panoramas externally.
- **Curated Heritage Metadata & Opening Hours**: Coordinates, architectural styles, historical summaries, and reference links are curated from public heritage sources. Live opening hours, ticket prices, and temporary closures are marked unverified when not confirmed and should be checked via official tourism portals before visiting.
- **Persistence**: Trip queue (`travelmate_trip_queue_v1`), user gallery memories, and photo likes persist in browser `localStorage`. Wishlist, saved trips, and demo sign-in remain in React state for lightweight local usage.

### Optional Database Schema (PostgreSQL / Supabase Reference)

The app runs directly without a database migration. If you later connect a persistent PostgreSQL/Supabase backend, the core entities map cleanly to:

- `destinations (id, name, region, country, lat, lng, summary, architectural_style)`
- `landmarks (id, destination_id, name, lat, lng, category, description, historical_info, visit_duration_mins, source_url)`
- `saved_places (id, user_id, item_id, item_type, title, subtitle, created_at)`
- `saved_itineraries (id, user_id, title, destination_name, payload_json, created_at, updated_at)`
- `travel_experiences (id, destination_id, name, category, description, signature_items)`

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and optionally set your server-side Gemini key:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```
   Without `GEMINI_API_KEY`, the AI Trip Planner and Concierge automatically use built-in smart offline fallback responses. OpenStreetMap, OSRM, and Open-Meteo require no keys.
3. Run the development server (port `3000`):
   ```bash
   npm run dev
   ```
4. Type-check and build for production:
   ```bash
   npm run lint
   npm run build
   npm start
   ```

## Verification Notes

- Verified TypeScript checking (`tsc --noEmit` via `npm run lint`) and production Vite bundling (`npm run build`).
- Express 5 server hosts all `/api/*` endpoints alongside Vite dev middleware on port `3000`.
- `Explorer3DCanvas` is lazy-loaded via `React.lazy` + `Suspense`, includes a WebGL software-renderer/fallback guard and React ErrorBoundary, and cleans up Web Audio ambient soundscapes on unmount.
- To verify manually in a browser: open **3D Explorer**, switch between **2D Map**, **3D City**, and **Street Photos**, test **Cinematic Tour** / **Reset** / **Labels**, click a monument to add it to the trip queue, calculate a route between two landmarks, then open **AI Trip Planner** to confirm queued landmarks appear and are passed into itinerary generation.
