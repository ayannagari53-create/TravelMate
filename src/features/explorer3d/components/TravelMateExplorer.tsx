import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bike,
  Box,
  Camera,
  Car,
  Check,
  Compass,
  ExternalLink,
  Eye,
  Footprints,
  Landmark,
  Layers,
  Map as MapIcon,
  MapPin,
  Navigation,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Route,
  Search,
  Sparkles,
  Tag,
  Utensils,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type {
  DestinationProfile,
  ExperienceRecord,
  ExplorerContextPayload,
  ExplorerViewMode,
  LandmarkRecord,
  OsmBuilding,
  OsmCityData,
  RouteResult,
  ThemeTokens,
  TravelMode,
  WalkingRoute,
} from '../types/index.ts';
import { EXPLORER_DESTINATIONS } from '../data/destinations.ts';
import {
  fetchDestinationIntelligence,
  fetchOsmCityData,
  fetchRouteBetweenPoints,
  type DestinationIntelligence,
} from '../services/explorerApi.ts';
import {
  AmbientSoundscape,
  buildGoogleMapsDirectionsUrl,
  formatDistance,
  formatDurationMinutes,
  haversineDistanceKm,
} from '../utils/geo.ts';
import Map2DView from './Map2DView.tsx';
import StreetImageryView from './StreetImageryView.tsx';
import LandmarkDetailPanel from './LandmarkDetailPanel.tsx';
import HeritagePanel from './HeritagePanel.tsx';
import Explorer3DCanvas from './Explorer3DCanvas.tsx';

class Explorer3DLoadBoundary extends React.Component<
  { children: React.ReactNode; onFallbackTo2D: () => void; onRetry: () => void },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; onFallbackTo2D: () => void; onRetry: () => void }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full flex flex-col items-center justify-center bg-[#09231E] text-white p-8 text-center">
          <Compass className="w-10 h-10 text-amber-400 mb-3" />
          <h3 className="font-serif text-2xl font-bold mb-2">Could not load 3D Explorer</h3>
          <p className="text-sm text-white/75 max-w-md mb-5">
            The interactive 3D module failed to load (this can happen briefly after a connection reset or update). Retry loading 3D or switch to the 2D OpenStreetMap view.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false });
                this.props.onRetry();
              }}
              className="px-5 py-2.5 rounded-xl bg-amber-400 text-[#09231E] font-bold text-sm hover:brightness-105"
            >
              Retry 3D View
            </button>
            <button
              type="button"
              onClick={this.props.onFallbackTo2D}
              className="px-5 py-2.5 rounded-xl border border-white/25 text-white font-semibold text-sm hover:bg-white/10"
            >
              Switch to 2D Map
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

type LeftTab = 'landmarks' | 'heritage' | 'experiences' | 'routes' | 'ai';

interface TravelMateExplorerProps {
  theme: ThemeTokens;
  initialDestinationId?: string;
  languageName: string;
  languageNative: string;
  wishlistIds: Set<string>;
  selectedItineraryItems: string[];
  onToggleWishlistItem: (item: {
    id: string;
    type: string;
    title: string;
    subtitle: string;
    priceInr: number;
    image: string;
  }) => void;
  onToggleItineraryItem: (name: string) => void;
  onSendToPlanner: (destinationName: string, selectedAttractions: string[]) => void;
  onContextChange: (ctx: ExplorerContextPayload) => void;
  onAskConcierge: (prompt: string) => void;
  showToast: (msg: string, type?: string) => void;
  formatMoney: (inr: number) => string;
}

export default function TravelMateExplorer({
  theme,
  initialDestinationId,
  languageName,
  languageNative,
  wishlistIds,
  selectedItineraryItems,
  onToggleWishlistItem,
  onToggleItineraryItem,
  onSendToPlanner,
  onContextChange,
  onAskConcierge,
  showToast,
  formatMoney,
}: TravelMateExplorerProps) {
  const isDark = theme.id === 'midnight';
  const divider = isDark ? 'border-slate-700/70' : 'border-black/10';
  const subtleBtn = isDark
    ? 'border-slate-700 hover:bg-slate-800 text-slate-200'
    : 'border-black/10 hover:bg-black/[0.04] text-[#102A43]';

  const [destinationId, setDestinationId] = useState<string>(
    initialDestinationId && EXPLORER_DESTINATIONS.some((d) => d.id === initialDestinationId)
      ? initialDestinationId
      : 'lucknow'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ExplorerViewMode>('city3d');
  const [leftTab, setLeftTab] = useState<LeftTab>('landmarks');
  const [mobilePanelOpen, setMobilePanelOpen] = useState(false);
  const [canvasRetryKey, setCanvasRetryKey] = useState(0);

  const destination = useMemo<DestinationProfile>(
    () => EXPLORER_DESTINATIONS.find((d) => d.id === destinationId) || EXPLORER_DESTINATIONS[0],
    [destinationId]
  );

  // Selected landmark & building
  const [selectedLandmark, setSelectedLandmark] = useState<LandmarkRecord | null>(
    destination.landmarks[0] || null
  );
  const [selectedBuilding, setSelectedBuilding] = useState<OsmBuilding | null>(null);
  const [showLabels, setShowLabels] = useState(true);

  // OSM 3D geometry
  const [osmData, setOsmData] = useState<OsmCityData | null>(null);
  const [osmLoading, setOsmLoading] = useState(false);

  // Route & Distance tool state
  const [routeFromId, setRouteFromId] = useState<string>(destination.landmarks[0]?.id || '');
  const [routeToId, setRouteToId] = useState<string>(destination.landmarks[1]?.id || '');
  const [travelMode, setTravelMode] = useState<TravelMode>('driving');
  const [routeResult, setRouteResult] = useState<RouteResult | null>(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [activeWalkingRoute, setActiveWalkingRoute] = useState<WalkingRoute | null>(null);

  // Cinematic Exploration Mode & optional ambient sound (OFF by default)
  const [cinematicActive, setCinematicActive] = useState(false);
  const [cinematicPaused, setCinematicPaused] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [ambientOn, setAmbientOn] = useState(false);
  const soundRef = useRef<AmbientSoundscape | null>(null);

  // Destination AI intelligence
  const [destIntel, setDestIntel] = useState<DestinationIntelligence | null>(null);
  const [destIntelLoading, setDestIntelLoading] = useState(false);
  const [destIntelError, setDestIntelError] = useState<string | null>(null);

  // Sync external destination trigger (e.g., "Explore in 3D" button from cards)
  useEffect(() => {
    if (
      initialDestinationId &&
      EXPLORER_DESTINATIONS.some((d) => d.id === initialDestinationId) &&
      initialDestinationId !== destinationId
    ) {
      setDestinationId(initialDestinationId);
    }
  }, [initialDestinationId]);

  // Reset per-destination selections cleanly
  useEffect(() => {
    setSelectedLandmark(destination.landmarks[0] || null);
    setSelectedBuilding(null);
    setRouteFromId(destination.landmarks[0]?.id || '');
    setRouteToId(destination.landmarks[1]?.id || '');
    setRouteResult(null);
    setActiveWalkingRoute(null);
    setDestIntel(null);
    setDestIntelError(null);
    setCinematicActive(false);
    setCinematicPaused(false);
  }, [destination.id]);

  // Broadcast live context to TravelMate AI Concierge
  useEffect(() => {
    onContextChange({
      destinationId: destination.id,
      destinationName: `${destination.name}, ${destination.stateOrRegion}`,
      landmarkId: selectedLandmark?.id,
      landmarkName: selectedLandmark?.name,
      landmarkCoords: selectedLandmark
        ? { lat: selectedLandmark.latitude, lng: selectedLandmark.longitude }
        : undefined,
    });
  }, [destination.id, destination.name, destination.stateOrRegion, selectedLandmark?.id]);

  // Fetch OpenStreetMap footprints when 3D view is active
  useEffect(() => {
    if (viewMode !== 'city3d') return;
    let cancelled = false;
    setOsmLoading(true);
    fetchOsmCityData(
      destination.latitude,
      destination.longitude,
      destination.hasOsmCenterRadiusMeters
    ).then((data) => {
      if (!cancelled) {
        setOsmData(data);
        setOsmLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [destination.id, viewMode]);

  // Cleanup ambient audio on unmount
  useEffect(() => {
    soundRef.current = new AmbientSoundscape();
    return () => {
      soundRef.current?.stop();
    };
  }, []);

  const safeSelectedLandmark = useMemo(
    () =>
      selectedLandmark && destination.landmarks.some((l) => l.id === selectedLandmark.id)
        ? selectedLandmark
        : null,
    [selectedLandmark, destination.landmarks]
  );

  const routeFrom = useMemo(
    () => destination.landmarks.find((l) => l.id === routeFromId) || null,
    [destination.landmarks, routeFromId]
  );
  const routeTo = useMemo(
    () => destination.landmarks.find((l) => l.id === routeToId) || null,
    [destination.landmarks, routeToId]
  );

  const handleCalculateRoute = async (from?: LandmarkRecord | null, to?: LandmarkRecord | null, mode?: TravelMode) => {
    const a = from || routeFrom;
    const b = to || routeTo;
    const activeMode = mode || travelMode;
    if (!a || !b || a.id === b.id) {
      showToast('Select two different landmarks to calculate a route.', 'info');
      return;
    }
    setActiveWalkingRoute(null);
    setRouteLoading(true);
    const result = await fetchRouteBetweenPoints(
      a.latitude,
      a.longitude,
      b.latitude,
      b.longitude,
      activeMode
    );
    setRouteResult(result);
    setRouteLoading(false);
    if (!result.routingAvailable) {
      showToast('Road routing unavailable — showing straight-line distance.', 'info');
    }
  };

  const handleToggleAmbient = () => {
    const engine = soundRef.current;
    if (!engine) return;
    if (ambientOn) {
      engine.stop();
      setAmbientOn(false);
    } else {
      const ok = engine.start();
      if (ok) {
        setAmbientOn(true);
        showToast('Subtle ambient drone enabled.', 'info');
      } else {
        showToast('Audio playback is unavailable in this browser.', 'error');
      }
    }
  };

  const handleLoadDestinationIntel = async () => {
    setDestIntelLoading(true);
    setDestIntelError(null);
    const res = await fetchDestinationIntelligence({
      destination: destination.name,
      region: `${destination.stateOrRegion}, ${destination.country}`,
      languageName,
      languageNative,
    });
    if (res.intelligence) {
      setDestIntel(res.intelligence);
    } else {
      setDestIntelError(res.error || 'AI destination brief is unavailable right now.');
    }
    setDestIntelLoading(false);
  };

  const filteredDestinations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return EXPLORER_DESTINATIONS;
    return EXPLORER_DESTINATIONS.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.stateOrRegion.toLowerCase().includes(q) ||
        d.country.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const handleToggleLandmarkWishlist = (lm: LandmarkRecord) => {
    onToggleWishlistItem({
      id: lm.id,
      type: 'landmark',
      title: lm.name,
      subtitle: `${destination.name} · ${lm.category}`,
      priceInr: destination.avgBudgetInr,
      image: lm.imageUrl,
    });
  };

  const handleToggleExperienceItinerary = (exp: ExperienceRecord) => {
    onToggleItineraryItem(exp.name);
  };

  const straightLinePreviewKm =
    routeFrom && routeTo && routeFrom.id !== routeTo.id
      ? haversineDistanceKm(
          routeFrom.latitude,
          routeFrom.longitude,
          routeTo.latitude,
          routeTo.longitude
        )
      : null;

  const destinationSelectedItems = useMemo(() => {
    const names = new Set([
      ...destination.landmarks.map((l) => l.name),
      ...destination.experiences.map((e) => e.name),
    ]);
    return selectedItineraryItems.filter((item) => names.has(item));
  }, [destination, selectedItineraryItems]);

  return (
    <main className="max-w-[1600px] mx-auto px-3 sm:px-5 py-4 sm:py-6">
      {/* Top Explorer Header Strip */}
      <div className={`flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 mb-4 border-b ${divider}`}>
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-500">
            TravelMate 3D Explorer
          </p>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 className="font-serif text-2xl sm:text-3xl font-bold leading-tight">
              {destination.name}
            </h1>
            <span className={`text-xs ${theme.subText}`}>
              {destination.stateOrRegion}, {destination.country} · Best {destination.bestSeason} · Avg {formatMoney(destination.avgBudgetInr)}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* View Mode Segmented Switch */}
          <div
            className={`inline-flex items-center p-1 rounded-xl border ${
              isDark ? 'bg-slate-900 border-slate-700' : 'bg-black/[0.04] border-black/10'
            }`}
            role="tablist"
            aria-label="Explorer view mode"
          >
            {[
              { id: 'map2d' as const, label: '2D Map', icon: MapIcon },
              { id: 'city3d' as const, label: '3D City', icon: Box },
              { id: 'street' as const, label: 'Street Photos', icon: Camera },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={viewMode === m.id}
                onClick={() => setViewMode(m.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition whitespace-nowrap ${
                  viewMode === m.id ? theme.activeTab : theme.subText
                }`}
              >
                <m.icon className="w-3.5 h-3.5" />
                <span>{m.label}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setMobilePanelOpen((v) => !v)}
            className={`lg:hidden px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 ${subtleBtn}`}
          >
            <Layers className="w-3.5 h-3.5" />
            {mobilePanelOpen ? 'Hide Guide' : 'Guide'}
          </button>

          <button
            type="button"
            onClick={() => onSendToPlanner(`${destination.name}, ${destination.stateOrRegion}`, destinationSelectedItems)}
            className={`px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 whitespace-nowrap ${theme.accentBtn}`}
          >
            <Compass className="w-3.5 h-3.5" />
            Plan Trip{destinationSelectedItems.length > 0 ? ` (${destinationSelectedItems.length})` : ''}
          </button>
        </div>
      </div>

      {/* Main 3-Pane Immersive Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch min-h-[640px]">
        {/* LEFT PANE: Destination Switcher + Exploration Tabs */}
        <aside
          className={`lg:col-span-3 rounded-3xl border overflow-hidden flex flex-col max-h-[680px] ${
            mobilePanelOpen ? 'flex' : 'hidden lg:flex'
          } ${theme.cardBg}`}
        >
          {/* Search & Destination Selector */}
          <div className={`p-3.5 border-b ${divider} space-y-2.5`}>
            <div className="relative">
              <Search className={`w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 ${theme.subText}`} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search cities (Lucknow, Jaipur, Goa...)"
                className={`w-full pl-8 pr-3 py-2 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/40 ${
                  isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-black/[0.03] border-black/10'
                }`}
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {filteredDestinations.map((d) => {
                const active = d.id === destination.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setDestinationId(d.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap border transition ${
                      active
                        ? 'bg-[#09231E] text-amber-300 border-amber-400/50'
                        : subtleBtn
                    }`}
                  >
                    {d.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Left Section Tabs */}
          <div className={`grid grid-cols-5 border-b text-[10px] font-semibold ${divider}`}>
            {[
              { id: 'landmarks' as const, label: 'Sites', icon: MapPin },
              { id: 'heritage' as const, label: 'History', icon: Landmark },
              { id: 'experiences' as const, label: 'Local', icon: Utensils },
              { id: 'routes' as const, label: 'Route', icon: Route },
              { id: 'ai' as const, label: 'AI', icon: Sparkles },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setLeftTab(tab.id)}
                className={`py-2.5 flex flex-col items-center gap-1 transition border-b-2 ${
                  leftTab === tab.id
                    ? 'border-amber-500 text-amber-500'
                    : `border-transparent ${theme.subText}`
                }`}
              >
                <tab.icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Scrollable Tab Content */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
            {leftTab === 'landmarks' && (
              <>
                <p className={`text-[11px] leading-relaxed ${theme.subText}`}>
                  {destination.threeDCoverageNote}
                </p>
                {destination.landmarks.map((lm) => {
                  const selected = selectedLandmark?.id === lm.id;
                  const queued = selectedItineraryItems.includes(lm.name);
                  return (
                    <div
                      key={lm.id}
                      onClick={() => setSelectedLandmark(lm)}
                      className={`p-3 rounded-2xl border cursor-pointer transition ${
                        selected
                          ? 'border-amber-500 bg-amber-500/10'
                          : isDark
                          ? 'border-slate-700 hover:bg-slate-800/70'
                          : 'border-black/10 hover:bg-black/[0.03]'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <img
                          src={lm.imageUrl}
                          alt={lm.name}
                          className="w-14 h-14 rounded-xl object-cover shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className={`text-[10px] ${theme.subText}`}>
                            {lm.category}{lm.builtEra ? ` · ${lm.builtEra}` : ''}
                          </div>
                          <h4 className="font-semibold text-xs leading-snug truncate">{lm.name}</h4>
                          <p className={`text-[11px] line-clamp-2 mt-0.5 ${theme.subText}`}>
                            {lm.description}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-2 mt-2.5 pt-2 border-t border-current/10 text-[11px]">
                        <span className={theme.subText}>
                          {lm.estimatedVisitDuration || 'Explore details'}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleItineraryItem(lm.name);
                          }}
                          className={`font-semibold inline-flex items-center gap-1 ${
                            queued ? 'text-emerald-500' : 'text-amber-500 hover:underline'
                          }`}
                        >
                          {queued ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                          {queued ? 'In Trip' : 'Add'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </>
            )}

            {leftTab === 'heritage' && (
              <HeritagePanel
                destination={destination}
                theme={theme}
                isDark={isDark}
                activeWalkingRouteId={activeWalkingRoute?.id || null}
                onSelectWalkingRoute={(route) => {
                  setActiveWalkingRoute(route);
                  if (route) {
                    setViewMode('map2d');
                    showToast(`Highlighting ${route.name} on 2D Map.`, 'info');
                  }
                }}
              />
            )}

            {leftTab === 'experiences' && (
              <div className="space-y-3 text-xs">
                <p className={`text-[11px] leading-relaxed ${theme.subText}`}>
                  Curated culinary, market, and cultural experiences in {destination.name}.
                </p>
                {destination.experiences.map((exp) => {
                  const queued = selectedItineraryItems.includes(exp.name);
                  return (
                    <div
                      key={exp.id}
                      className={`p-3.5 rounded-2xl border ${
                        isDark ? 'border-slate-700 bg-slate-800/40' : 'border-black/10 bg-black/[0.02]'
                      }`}
                    >
                      <div className={`text-[10px] ${theme.subText}`}>
                        {exp.category}{exp.area ? ` · ${exp.area}` : ''}
                      </div>
                      <h4 className="font-semibold text-sm mt-0.5">{exp.name}</h4>
                      <p className={`text-[11px] leading-relaxed mt-1 ${theme.subText}`}>
                        {exp.description}
                      </p>
                      {exp.signatureItems && exp.signatureItems.length > 0 && (
                        <div className="text-[11px] mt-2 text-amber-500">
                          Try: {exp.signatureItems.join(' · ')}
                        </div>
                      )}
                      <div className="flex items-center justify-between mt-3 pt-2 border-t border-current/10 text-[11px]">
                        <span className={theme.subText}>{exp.bestTime || exp.sourceLabel}</span>
                        <button
                          type="button"
                          onClick={() => handleToggleExperienceItinerary(exp)}
                          className={`font-semibold inline-flex items-center gap-1 ${
                            queued ? 'text-emerald-500' : 'text-amber-500 hover:underline'
                          }`}
                        >
                          {queued ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                          {queued ? 'In Trip' : 'Add to Trip'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {leftTab === 'routes' && (
              <div className="space-y-3.5 text-xs">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-amber-500 mb-1">
                    From
                  </label>
                  <select
                    value={routeFromId}
                    onChange={(e) => setRouteFromId(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border text-xs ${
                      isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-black/[0.03] border-black/10'
                    }`}
                  >
                    {destination.landmarks.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-amber-500 mb-1">
                    To
                  </label>
                  <select
                    value={routeToId}
                    onChange={(e) => setRouteToId(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border text-xs ${
                      isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-black/[0.03] border-black/10'
                    }`}
                  >
                    {destination.landmarks.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-amber-500 mb-1.5">
                    Travel Mode
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: 'walking' as const, label: 'Walk', icon: Footprints },
                      { id: 'cycling' as const, label: 'Bike', icon: Bike },
                      { id: 'driving' as const, label: 'Drive', icon: Car },
                    ].map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setTravelMode(m.id);
                          if (routeResult) handleCalculateRoute(routeFrom, routeTo, m.id);
                        }}
                        className={`py-2 rounded-xl border text-[11px] font-semibold flex flex-col items-center gap-1 transition ${
                          travelMode === m.id ? theme.activeTab + ' border-transparent' : subtleBtn
                        }`}
                      >
                        <m.icon className="w-3.5 h-3.5" />
                        <span>{m.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleCalculateRoute()}
                  disabled={routeLoading}
                  className={`w-full py-2.5 rounded-xl font-bold flex items-center justify-center gap-1.5 ${theme.accentBtn} disabled:opacity-60`}
                >
                  <Navigation className="w-3.5 h-3.5" />
                  {routeLoading ? 'Calculating...' : 'Calculate Distance & Route'}
                </button>

                {straightLinePreviewKm !== null && (
                  <div className={`p-3.5 rounded-2xl border space-y-2 ${isDark ? 'border-slate-700 bg-slate-800/50' : 'border-black/10 bg-black/[0.02]'}`}>
                    <div className="flex items-center justify-between">
                      <span className={theme.subText}>Straight-line distance</span>
                      <span className="font-bold">{formatDistance(straightLinePreviewKm)}</span>
                    </div>
                    {routeResult?.routingAvailable && routeResult.roadDistanceKm !== undefined && (
                      <>
                        <div className="flex items-center justify-between">
                          <span className={theme.subText}>Road distance ({routeResult.mode})</span>
                          <span className="font-bold text-amber-500">
                            {formatDistance(routeResult.roadDistanceKm)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className={theme.subText}>Estimated travel time</span>
                          <span className="font-bold text-emerald-500">
                            {formatDurationMinutes(routeResult.durationMinutes)}
                          </span>
                        </div>
                      </>
                    )}
                    {routeResult && !routeResult.routingAvailable && (
                      <p className={`text-[11px] leading-relaxed ${theme.subText}`}>
                        {routeResult.message}
                      </p>
                    )}
                    <div className={`text-[10px] pt-2 border-t ${divider} ${theme.subText}`}>
                      Source: {routeResult?.source || 'Haversine (straight-line estimate)'}
                    </div>
                    {routeFrom && routeTo && (
                      <a
                        href={buildGoogleMapsDirectionsUrl(
                          routeFrom.latitude,
                          routeFrom.longitude,
                          routeTo.latitude,
                          routeTo.longitude,
                          travelMode
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-500 hover:underline pt-1"
                      >
                        Open Route in Google Maps <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            )}

            {leftTab === 'ai' && (
              <div className="space-y-3 text-xs">
                <p className={`leading-relaxed ${theme.subText}`}>
                  Ask TravelMate AI for cultural insights, recommended durations, and practical travel guidance for <strong>{destination.name}</strong> in {languageNative}.
                </p>
                <button
                  type="button"
                  onClick={handleLoadDestinationIntel}
                  disabled={destIntelLoading}
                  className={`w-full py-2.5 rounded-xl font-bold flex items-center justify-center gap-1.5 ${theme.accentBtn} disabled:opacity-60`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {destIntelLoading ? 'Generating Brief...' : `Load ${destination.name} AI Brief`}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onAskConcierge(
                      `I am exploring ${destination.name}${selectedLandmark ? ` near ${selectedLandmark.name}` : ''}. What hidden gems and local food spots should I explore nearby?`
                    )
                  }
                  className={`w-full py-2 rounded-xl border font-semibold ${subtleBtn}`}
                >
                  Ask TravelMate Concierge
                </button>
                {destIntelError && <p className="text-[11px] text-amber-500">{destIntelError}</p>}
                {destIntel && (
                  <div className={`p-3.5 rounded-2xl border space-y-2.5 ${isDark ? 'border-slate-700 bg-slate-800/50' : 'border-black/10 bg-black/[0.02]'}`}>
                    <p className="leading-relaxed">{destIntel.summary}</p>
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-amber-500 mb-0.5">
                        Local Culture
                      </div>
                      <p className={`leading-relaxed ${theme.subText}`}>{destIntel.localCulture}</p>
                    </div>
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-amber-500 mb-0.5">
                        Suggested Stay
                      </div>
                      <p>{destIntel.suggestedDuration}</p>
                    </div>
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-amber-500 mb-1">
                        Highlights
                      </div>
                      <ul className={`list-disc pl-4 space-y-0.5 ${theme.subText}`}>
                        {destIntel.highlights.map((h, i) => (
                          <li key={i}>{h}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-amber-500 mb-1">
                        Travel Tips
                      </div>
                      <ul className={`list-disc pl-4 space-y-0.5 ${theme.subText}`}>
                        {destIntel.travelTips.map((tip, i) => (
                          <li key={i}>{tip}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </aside>

        {/* CENTER PANE: Interactive 2D / 3D / Street Viewport */}
        <section
          className={`relative rounded-3xl border overflow-hidden min-h-[480px] lg:min-h-[680px] ${
            selectedLandmark ? 'lg:col-span-6' : 'lg:col-span-9'
          } ${isDark ? 'border-slate-700' : 'border-black/15'}`}
        >
          {viewMode === 'map2d' && (
            <Map2DView
              destination={destination}
              selectedLandmark={safeSelectedLandmark}
              onSelectLandmark={setSelectedLandmark}
              routeFrom={routeFrom}
              routeTo={routeTo}
              routeResult={routeResult}
              walkingRouteIds={activeWalkingRoute?.landmarkIds}
              isDark={isDark}
            />
          )}

          {viewMode === 'city3d' && (
            <Explorer3DLoadBoundary
              key={canvasRetryKey}
              onFallbackTo2D={() => setViewMode('map2d')}
              onRetry={() => setCanvasRetryKey((k) => k + 1)}
            >
              <Explorer3DCanvas
                destination={destination}
                osmData={osmData}
                osmLoading={osmLoading}
                selectedLandmark={safeSelectedLandmark}
                onSelectLandmark={setSelectedLandmark}
                selectedBuilding={selectedBuilding}
                onSelectBuilding={setSelectedBuilding}
                routeFrom={routeFrom}
                routeTo={routeTo}
                routeResult={routeResult}
                cinematicActive={cinematicActive}
                cinematicPaused={cinematicPaused}
                resetSignal={resetSignal}
                showLabels={showLabels}
                isDark={isDark}
                onFallbackTo2D={() => setViewMode('map2d')}
              />
            </Explorer3DLoadBoundary>
          )}

          {viewMode === 'street' && (
            <StreetImageryView
              destination={destination}
              selectedLandmark={safeSelectedLandmark}
              onSelectLandmark={setSelectedLandmark}
            />
          )}

          {/* Bottom Floating Map & Cinematic Control Deck (3D View only) */}
          {viewMode === 'city3d' && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-2.5 py-2 rounded-2xl bg-[#09231E]/90 backdrop-blur-xl border border-amber-400/25 text-white shadow-2xl max-w-[96%] overflow-x-auto">
              <button
                type="button"
                onClick={() => {
                  if (!cinematicActive) {
                    setCinematicActive(true);
                    setCinematicPaused(false);
                  } else {
                    setCinematicPaused((p) => !p);
                  }
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition ${
                  cinematicActive && !cinematicPaused
                    ? 'bg-amber-400 text-[#09231E]'
                    : 'hover:bg-white/10'
                }`}
              >
                {cinematicActive && !cinematicPaused ? (
                  <Pause className="w-3.5 h-3.5" />
                ) : (
                  <Play className="w-3.5 h-3.5" />
                )}
                <span>{cinematicActive ? (cinematicPaused ? 'Resume Tour' : 'Pause Tour') : 'Cinematic Tour'}</span>
              </button>

              {cinematicActive && (
                <button
                  type="button"
                  onClick={() => {
                    setCinematicActive(false);
                    setCinematicPaused(false);
                  }}
                  className="px-2.5 py-1.5 rounded-xl text-xs hover:bg-white/10 flex items-center gap-1 whitespace-nowrap"
                >
                  <X className="w-3.5 h-3.5" /> Exit
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setCinematicActive(false);
                  setResetSignal((n) => n + 1);
                }}
                className="px-2.5 py-1.5 rounded-xl text-xs hover:bg-white/10 flex items-center gap-1 whitespace-nowrap"
                title="Reset Camera"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>

              <button
                type="button"
                onClick={() => setShowLabels((v) => !v)}
                className={`px-2.5 py-1.5 rounded-xl text-xs flex items-center gap-1 whitespace-nowrap transition ${
                  showLabels ? 'bg-white/15 text-amber-300' : 'hover:bg-white/10 opacity-75'
                }`}
                title="Toggle Landmark Labels"
              >
                {showLabels ? <Eye className="w-3.5 h-3.5" /> : <Tag className="w-3.5 h-3.5" />}
                Labels
              </button>

              <button
                type="button"
                onClick={handleToggleAmbient}
                className={`px-2.5 py-1.5 rounded-xl text-xs flex items-center gap-1 whitespace-nowrap transition ${
                  ambientOn ? 'bg-emerald-500/25 text-emerald-300' : 'hover:bg-white/10 opacity-80'
                }`}
                title={ambientOn ? 'Mute Ambient Sound' : 'Enable Optional Ambient Sound'}
              >
                {ambientOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                <span>{ambientOn ? 'Sound On' : 'Sound Off'}</span>
              </button>
            </div>
          )}
        </section>

        {/* RIGHT PANE: Selected Landmark Detail Panel */}
        {safeSelectedLandmark && (
          <aside className={`lg:col-span-3 rounded-3xl border overflow-hidden max-h-[680px] ${isDark ? 'border-slate-700' : 'border-black/10'}`}>
            <LandmarkDetailPanel
              key={safeSelectedLandmark.id}
              destination={destination}
              landmark={safeSelectedLandmark}
              theme={theme}
              isDark={isDark}
              isWishlisted={wishlistIds.has(safeSelectedLandmark.id)}
              isInItineraryQueue={selectedItineraryItems.includes(safeSelectedLandmark.name)}
              distanceReference={routeFrom}
              languageName={languageName}
              languageNative={languageNative}
              onClose={() => setSelectedLandmark(null)}
              onSelectLandmark={setSelectedLandmark}
              onToggleWishlist={handleToggleLandmarkWishlist}
              onToggleItineraryItem={(lm) => onToggleItineraryItem(lm.name)}
              onSetRoutePoint={(role, lm) => {
                if (role === 'from') {
                  setRouteFromId(lm.id);
                  showToast(`Start set to ${lm.name}.`, 'info');
                } else {
                  setRouteToId(lm.id);
                  handleCalculateRoute(routeFrom, lm, travelMode);
                }
                setLeftTab('routes');
              }}
              onAskConcierge={(prompt) => onAskConcierge(prompt)}
            />
          </aside>
        )}
      </div>

      {/* Selected Landmarks Bar — Direct Handoff to AI Trip Planner */}
      {selectedItineraryItems.length > 0 && (
        <div
          className={`mt-4 rounded-2xl border px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${theme.cardBg}`}
        >
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-500">
              Trip Queue ({selectedItineraryItems.length} selected)
            </div>
            <div className={`text-xs truncate ${theme.subText}`}>
              {selectedItineraryItems.join(' · ')}
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              onSendToPlanner(`${destination.name}, ${destination.stateOrRegion}`, selectedItineraryItems)
            }
            className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 flex items-center gap-1.5 ${theme.accentBtn}`}
          >
            <Sparkles className="w-3.5 h-3.5" /> Generate AI Itinerary with Selected
          </button>
        </div>
      )}
    </main>
  );
}
