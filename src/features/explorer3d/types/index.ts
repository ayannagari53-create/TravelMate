export type ExplorerViewMode = 'map2d' | 'city3d' | 'street';

export type LandmarkCategory =
  | 'Monument'
  | 'Palace'
  | 'Temple'
  | 'Fort'
  | 'Ghat'
  | 'Gateway'
  | 'Market'
  | 'Nature'
  | 'Museum'
  | 'District';

export type ExperienceCategory =
  | 'Food'
  | 'Cafe & Dining'
  | 'Market'
  | 'Shopping'
  | 'Culture'
  | 'Festival';

export type TravelMode = 'walking' | 'driving' | 'cycling';

export interface LandmarkRecord {
  id: string;
  destinationId: string;
  name: string;
  category: LandmarkCategory;
  latitude: number;
  longitude: number;
  imageUrl: string;
  description: string;
  historicalInformation: string;
  culturalSignificance: string;
  architectureStyle: string;
  builtEra?: string;
  openingHours?: string;
  openingHoursVerified?: boolean;
  visitorInfo?: string;
  estimatedVisitDuration?: string;
  heightMeters?: number;
  sourceLabel: string;
  sourceUrl: string;
}

export interface ExperienceRecord {
  id: string;
  destinationId: string;
  name: string;
  category: ExperienceCategory;
  latitude?: number;
  longitude?: number;
  description: string;
  bestTime?: string;
  priceHint?: string;
  area?: string;
  signatureItems?: string[];
  sourceLabel: string;
}

export interface TimelineEvent {
  year: string;
  title: string;
  summary: string;
}

export interface WalkingRoute {
  id: string;
  name: string;
  summary: string;
  estimatedTime: string;
  landmarkIds: string[];
}

export interface DestinationProfile {
  id: string;
  name: string;
  stateOrRegion: string;
  country: string;
  isInternational?: boolean;
  tagline: string;
  overview: string;
  latitude: number;
  longitude: number;
  defaultZoom: number;
  heroImage: string;
  bestSeason: string;
  avgBudgetInr: number;
  threeDCoverageNote: string;
  hasOsmCenterRadiusMeters: number;
  traditions: string[];
  architecturalIdentity: string;
  timeline: TimelineEvent[];
  walkingRoutes: WalkingRoute[];
  landmarks: LandmarkRecord[];
  experiences: ExperienceRecord[];
  sources: Array<{ label: string; url: string }>;
}

export interface OsmBuilding {
  id: string;
  name?: string;
  height: number;
  levels?: number;
  buildingType?: string;
  footprint: Array<[number, number]>; // [lat, lng]
}

export interface OsmRoad {
  id: string;
  name?: string;
  roadType: string;
  points: Array<[number, number]>; // [lat, lng]
}

export interface OsmCityData {
  status: 'osm-live' | 'unavailable';
  fetchedAt: number;
  centerLat: number;
  centerLng: number;
  radiusMeters: number;
  buildings: OsmBuilding[];
  roads: OsmRoad[];
  message?: string;
}

export interface RouteResult {
  routingAvailable: boolean;
  mode: TravelMode;
  straightLineKm: number;
  roadDistanceKm?: number;
  durationMinutes?: number;
  geometry: Array<[number, number]>; // [lat, lng]
  source: string;
  message?: string;
}

export interface ExplorerContextPayload {
  destinationId: string;
  destinationName: string;
  landmarkId?: string;
  landmarkName?: string;
  landmarkCoords?: { lat: number; lng: number };
}

export interface ThemeTokens {
  id: string;
  label: string;
  icon: string;
  navBg: string;
  pageBg: string;
  cardBg: string;
  subText: string;
  accentBtn: string;
  badgePill: string;
  activeTab: string;
  heroOverlay: string;
  searchBarBg: string;
  inputBg: string;
}
