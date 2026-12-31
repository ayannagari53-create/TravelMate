# TravelMate AI

TravelMate AI is a luxury travel discovery and AI itinerary-planning interface built as a single React component. It combines curated Indian/global destinations, boutique hotel data, multilingual navigation, voice input, live weather, Gemini-powered trip generation, a travel concierge chatbot, saved-trip management, wishlist behavior, currency conversion, themes, and budget charts.

> **Current workspace status:** the workspace contains only `main.tsx`. It is not a complete runnable project because there is no `package.json`, Vite/React entry file, Tailwind configuration, or environment configuration. `main.tsx` is intended to be integrated into a React host application.

## Main Features

- **AI trip planner** with destination, origin, dates, travellers, budget, travel style, interests, transport, and accommodation preferences.
- **Gemini-generated structured itineraries** with day-wise morning/afternoon/evening plans, food recommendations, estimated daily costs, attractions, stays, transport advice, and travel tips.
- **Smart offline fallback itinerary** when Gemini is unavailable, rate-limited, or the API key is empty.
- **Travel concierge chatbot** that sends user queries to Gemini and falls back to a helpful local response.
- **Live weather** through Open-Meteo geocoding and forecast APIs.
- **Voice destination search/chat** using the browser Web Speech API, with locale support for the selected language.
- **English + 22 scheduled Indian languages** in the language selector.
- **RTL support** for Urdu.
- **Three visual themes:** Sanctuary, Midnight, and Ivory.
- **Six currency displays:** INR, USD, EUR, GBP, JPY, and AED, using fixed conversion rates.
- **Curated destination explorer** with India/international filtering and text search.
- **Boutique hotel explorer** with city filtering and maximum nightly budget filtering.
- **Wishlist drawer** for destinations and hotels.
- **Saved trip vault** with view, edit, share, and delete actions.
- **Budget planner** with Recharts pie and bar charts.
- **Clipboard sharing**, browser print/PDF flow, Google Maps route links, and toast notifications.
- **Demo sign-in/sign-up modal** that creates a local user object without authentication services.

## Technology

The component directly imports:

- React hooks: `useState`, `useEffect`, `useMemo`, and `useRef`
- `lucide-react` icons
- `recharts` charts
- Browser `fetch`, Web Speech API, Clipboard API, and `window.print`
- Google Generative Language API (Gemini)
- Open-Meteo geocoding/forecast APIs
- Unsplash-hosted destination/stay images
- Google Maps links

The UI uses Tailwind CSS utility classes, including arbitrary values such as `bg-[#09231E]`.

## Application Structure

All application logic is currently inside `main.tsx`:

- **Language configuration and translations** — English plus 22 scheduled Indian languages.
- **Currency configuration** — fixed INR-based conversion rates.
- **Theme configuration** — Tailwind class sets for Sanctuary, Midnight, and Ivory.
- **Curated data** — destination records and boutique hotel records.
- **Gemini helper** — POSTs structured prompts to Gemini with retry/backoff.
- **`App` component** — navigation, state, handlers, derived data, and all page rendering.
- **`BookmarkIcon` helper** — a small calendar icon used in saved-trip navigation.

The component uses client-side page switching through `activePage`; it does not use React Router.

## Pages / Views

The `activePage` state switches among:

- `home` — hero search, featured destinations, featured stays, feature overview, and footer.
- `destinations` — searchable/filterable destination explorer.
- `hotels` — city/budget-filterable boutique stay explorer.
- `planner` — detailed trip form, Gemini generation, itinerary output, weather, map route, save/share/print actions.
- `budget` — budget allocation controls and Recharts visualizations.
- `saved` — saved itinerary cards with view/edit/share/delete actions.

The wishlist and authentication flows are rendered as overlays/modals.

## State and Data Flow

The `App` component owns nearly all state:

- Navigation/theme/language/currency
- Dropdown, drawer, modal, chat, and toast visibility
- Demo user/profile state
- Wishlist items
- Hero quick-search form
- Detailed planner form
- Generated itinerary, live weather, and editing state
- Saved trips
- Destination/hotel filters
- Voice listening state
- Chat messages/loading state

Important behavior:

- Wishlist and saved trips are stored only in React memory.
- Theme, language, currency, wishlist, saved trips, and user profile reset when the page reloads.
- The demo auth form does not validate credentials or call a backend.
- AI itinerary generation sends a structured JSON schema prompt to Gemini.
- Gemini responses are parsed as JSON and attached to planner metadata.
- If Gemini fails or returns no text, a local structured fallback itinerary is generated.
- The chatbot uses Gemini for replies; if Gemini fails, it returns a local fallback response.
- Live weather is fetched for the destination when itinerary generation starts.
- Budget charts use the generated itinerary breakdown when available, otherwise the planner budget allocation.

## External Integrations

### Gemini / Google Generative Language API

`fetchGeminiWithRetry` currently contains:

```ts
const apiKey = "";
```

The AI calls therefore fail until an API key is supplied. In a demo host, you can replace it with a development key or Vite environment variable. For a real production application, do not expose a Gemini API key in browser code; route requests through a server-side API or function.

The Gemini model URL currently targets:

```text
gemini-3-flash-preview
```

If that model is unavailable for your API account or region, update the model name in `fetchGeminiWithRetry`.

### Open-Meteo

Live weather uses:

- `https://geocoding-api.open-meteo.com/v1/search`
- `https://api.open-meteo.com/v1/forecast`

No API key is required. Weather failures set weather state to `null` rather than fabricating data.

### Browser APIs

- Web Speech API for voice input
- Clipboard API for sharing itinerary summaries
- `window.print()` for PDF/print output
- `navigator`/`window` browser globals

Voice recognition availability and locale quality depend on the browser and operating system.

## Run / Integration Setup

Because the workspace has no package manifest, use `main.tsx` as an `App` component inside a React host.

Example Vite React TypeScript host setup:

```powershell
npm create vite@latest travelmate-host -- --template react-ts
cd travelmate-host
npm install
npm install lucide-react recharts
npm install -D tailwindcss@3 postcss autoprefixer
npx tailwindcss init -p
```

Then:

1. Copy `main.tsx` into the host as `src/App.tsx`.
2. Create or update `src/main.tsx` to render the default `App` export.
3. Configure Tailwind content in `tailwind.config.js`:

   ```js
   export default {
     content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
     theme: { extend: {} },
     plugins: [],
   };
   ```
4. Add the Tailwind directives to `src/index.css`:

   ```css
   @tailwind base;
   @tailwind components;
   @tailwind utilities;
   ```
5. Import `./index.css` from `src/main.tsx`.
6. Add a Gemini API key or server-side proxy as described above.
7. Run:

   ```powershell
   npm run dev
   ```

For a production build:

```powershell
npm run build
```

## Current Limitations

- No `package.json` or runnable entry point in the current workspace.
- No backend or database.
- Auth is a UI/demo flow only.
- Saved trips and wishlist are memory-only and reset on reload.
- Gemini API key handling is not production-safe.
- Gemini model availability depends on API account access.
- Currency conversion rates are fixed demo values, not live exchange rates.
- Destination/hotel data is curated static sample data.
- Hotel cards are discovery data; they do not perform real booking.
- Some UI labels remain English while the selected language changes only translated keys.
- The component is large and monolithic; further work should extract pages, data, hooks, and API helpers into modules.
- The current `fetchLiveWeather` catches errors silently and clears weather state.

## Suggested Next Steps

- Add a complete Vite/React package manifest and entry file.
- Move Gemini calls to a backend proxy.
- Add real authentication and database persistence.
- Persist wishlist/saved trips in local storage or a database.
- Use live exchange-rate APIs.
- Split `main.tsx` into page components and shared hooks/helpers.
- Add tests for itinerary parsing, fallback behavior, filters, and budget calculations.
- Add strict TypeScript types for itinerary responses and application state.
- Replace fixed demo dates with date-aware defaults.
