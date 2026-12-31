import React, { useState } from 'react';
import {
  Bookmark,
  Check,
  Clock,
  Compass,
  ExternalLink,
  Heart,
  MapPin,
  Navigation,
  Plus,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import type { DestinationProfile, LandmarkRecord, ThemeTokens } from '../types/index.ts';
import {
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsPlaceUrl,
  formatDistance,
  haversineDistanceKm,
} from '../utils/geo.ts';
import { fetchLandmarkIntelligence } from '../services/explorerApi.ts';

interface LandmarkDetailPanelProps {
  destination: DestinationProfile;
  landmark: LandmarkRecord;
  theme: ThemeTokens;
  isDark: boolean;
  isWishlisted: boolean;
  isInItineraryQueue: boolean;
  distanceReference: LandmarkRecord | null;
  languageName: string;
  languageNative: string;
  onClose: () => void;
  onSelectLandmark: (landmark: LandmarkRecord) => void;
  onToggleWishlist: (landmark: LandmarkRecord) => void;
  onToggleItineraryItem: (landmark: LandmarkRecord) => void;
  onSetRoutePoint: (role: 'from' | 'to', landmark: LandmarkRecord) => void;
  onAskConcierge: (prompt: string, landmark: LandmarkRecord) => void;
}

export default function LandmarkDetailPanel({
  destination,
  landmark,
  theme,
  isDark,
  isWishlisted,
  isInItineraryQueue,
  distanceReference,
  languageName,
  languageNative,
  onClose,
  onSelectLandmark,
  onToggleWishlist,
  onToggleItineraryItem,
  onSetRoutePoint,
  onAskConcierge,
}: LandmarkDetailPanelProps) {
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiReply, setAiReply] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const nearbyLandmarks = destination.landmarks
    .filter((l) => l.id !== landmark.id)
    .map((l) => ({
      landmark: l,
      distanceKm: haversineDistanceKm(landmark.latitude, landmark.longitude, l.latitude, l.longitude),
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, 3);

  const distFromRef =
    distanceReference && distanceReference.id !== landmark.id
      ? haversineDistanceKm(
          distanceReference.latitude,
          distanceReference.longitude,
          landmark.latitude,
          landmark.longitude
        )
      : null;

  const handleLoadAiBrief = async (customQuestion?: string) => {
    setAiLoading(true);
    setAiError(null);
    const res = await fetchLandmarkIntelligence({
      landmarkName: landmark.name,
      destinationName: destination.name,
      question: customQuestion,
      languageName,
      languageNative,
    });
    if (res.reply) {
      setAiReply(res.reply);
      if (customQuestion) setAiQuestion('');
    } else {
      setAiError(res.error || 'AI landmark insights are currently unavailable.');
    }
    setAiLoading(false);
  };

  const divider = isDark ? 'border-slate-700/70' : 'border-black/10';
  const subtleBtn = isDark
    ? 'border-slate-700 hover:bg-slate-800 text-slate-200'
    : 'border-black/10 hover:bg-black/[0.04] text-[#102A43]';

  const directionsUrl = distanceReference && distanceReference.id !== landmark.id
    ? buildGoogleMapsDirectionsUrl(
        distanceReference.latitude,
        distanceReference.longitude,
        landmark.latitude,
        landmark.longitude,
        'driving'
      )
    : buildGoogleMapsPlaceUrl(landmark.name, landmark.latitude, landmark.longitude);

  return (
    <div className={`h-full flex flex-col overflow-hidden ${theme.cardBg}`}>
      {/* Header image */}
      <div className="relative h-48 shrink-0">
        <img
          src={landmark.imageUrl}
          alt={landmark.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/30" />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close landmark details"
          className="absolute top-3 right-3 p-2 rounded-full bg-black/55 text-white hover:bg-black/80 transition"
        >
          <X className="w-4 h-4" />
        </button>
        <div className="absolute bottom-3 left-4 right-4 text-white">
          <div className="text-[11px] text-amber-300 font-medium">
            {landmark.category}
            {landmark.builtEra ? ` · ${landmark.builtEra}` : ''}
          </div>
          <h3 className="font-serif text-xl font-bold leading-snug">{landmark.name}</h3>
          <div className="text-[11px] text-white/75 flex items-center gap-1 mt-0.5">
            <MapPin className="w-3 h-3" />
            <span>
              {landmark.latitude.toFixed(4)}, {landmark.longitude.toFixed(4)}
            </span>
          </div>
        </div>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5 text-xs">
        {/* Quick actions */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onToggleItineraryItem(landmark)}
            className={`px-3 py-2 rounded-xl font-semibold flex items-center justify-center gap-1.5 transition ${
              isInItineraryQueue ? 'bg-emerald-600 text-white' : theme.accentBtn
            }`}
          >
            {isInItineraryQueue ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            {isInItineraryQueue ? 'Added to Trip' : 'Add to Itinerary'}
          </button>
          <button
            type="button"
            onClick={() => onToggleWishlist(landmark)}
            className={`px-3 py-2 rounded-xl font-semibold border flex items-center justify-center gap-1.5 transition ${
              isWishlisted ? 'border-rose-500/40 bg-rose-500/10 text-rose-500' : subtleBtn
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
            {isWishlisted ? 'Saved' : 'Save Landmark'}
          </button>
        </div>

        {/* Route & Directions actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onSetRoutePoint('from', landmark)}
            className={`px-2.5 py-1.5 rounded-lg border font-medium transition ${subtleBtn}`}
          >
            Set as Start
          </button>
          <button
            type="button"
            onClick={() => onSetRoutePoint('to', landmark)}
            className={`px-2.5 py-1.5 rounded-lg border font-medium transition ${subtleBtn}`}
          >
            Route Here
          </button>
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto inline-flex items-center gap-1 text-amber-500 font-semibold hover:underline"
          >
            <Navigation className="w-3.5 h-3.5" /> Directions
          </a>
        </div>

        {distFromRef !== null && distanceReference && (
          <div className={`text-[11px] pb-3 border-b ${divider} ${theme.subText}`}>
            Straight-line distance from <strong>{distanceReference.name}</strong>: {formatDistance(distFromRef)}
          </div>
        )}

        {/* Description & History */}
        <div className="space-y-3">
          <p className="text-[13px] leading-relaxed">{landmark.description}</p>
          <div>
            <h4 className="font-semibold uppercase tracking-wider text-[10px] text-amber-500 mb-1">
              Historical Context
            </h4>
            <p className={`leading-relaxed ${theme.subText}`}>{landmark.historicalInformation}</p>
          </div>
          <div>
            <h4 className="font-semibold uppercase tracking-wider text-[10px] text-amber-500 mb-1">
              Cultural Significance
            </h4>
            <p className={`leading-relaxed ${theme.subText}`}>{landmark.culturalSignificance}</p>
          </div>
          <div>
            <h4 className="font-semibold uppercase tracking-wider text-[10px] text-amber-500 mb-1">
              Architecture
            </h4>
            <p className={theme.subText}>{landmark.architectureStyle}</p>
          </div>
        </div>

        {/* Visitor facts */}
        <div className={`pt-4 border-t ${divider} space-y-2`}>
          <h4 className="font-semibold uppercase tracking-wider text-[10px] text-amber-500">
            Visitor Information
          </h4>
          {landmark.estimatedVisitDuration && (
            <div className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>Typical duration: {landmark.estimatedVisitDuration}</span>
            </div>
          )}
          <p className={`leading-relaxed ${theme.subText}`}>
            <strong>Hours:</strong>{' '}
            {landmark.openingHoursVerified && landmark.openingHours
              ? landmark.openingHours
              : 'Not statically verified — please confirm live hours with the official site before visiting.'}
          </p>
          {landmark.visitorInfo && (
            <p className={`leading-relaxed ${theme.subText}`}>{landmark.visitorInfo}</p>
          )}
          <a
            href={landmark.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] text-amber-500 hover:underline pt-1"
          >
            Source: {landmark.sourceLabel} <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        {/* TravelMate AI Landmark Guide */}
        <div className={`pt-4 border-t ${divider} space-y-3`}>
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-semibold uppercase tracking-wider text-[10px] text-amber-500 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> TravelMate AI Guide
            </h4>
            <button
              type="button"
              onClick={() =>
                onAskConcierge(
                  `What should I know about ${landmark.name} in ${destination.name} and what is worth exploring nearby?`,
                  landmark
                )
              }
              className="text-[11px] font-semibold text-amber-500 hover:underline"
            >
              Open in Concierge
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleLoadAiBrief()}
            disabled={aiLoading}
            className={`w-full px-3 py-2 rounded-xl border font-semibold flex items-center justify-center gap-1.5 transition disabled:opacity-60 ${subtleBtn}`}
          >
            <Compass className="w-3.5 h-3.5 text-amber-500" />
            {aiLoading ? 'Consulting TravelMate AI...' : 'Explain Architecture & History'}
          </button>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!aiQuestion.trim() || aiLoading) return;
              handleLoadAiBrief(aiQuestion.trim());
            }}
            className="flex items-center gap-1.5"
          >
            <input
              type="text"
              value={aiQuestion}
              onChange={(e) => setAiQuestion(e.target.value)}
              placeholder={`Ask about ${landmark.name}...`}
              className={`flex-1 px-3 py-2 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/40 ${
                isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-black/[0.03] border-black/10'
              }`}
            />
            <button
              type="submit"
              disabled={aiLoading}
              aria-label="Ask AI about landmark"
              className={`p-2 rounded-xl ${theme.accentBtn} disabled:opacity-60`}
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>

          {aiError && <p className="text-[11px] text-amber-500">{aiError}</p>}
          {aiReply && (
            <div className={`p-3 rounded-xl leading-relaxed whitespace-pre-line ${isDark ? 'bg-slate-800/80' : 'bg-black/[0.04]'}`}>
              {aiReply}
            </div>
          )}
        </div>

        {/* Nearby Landmarks */}
        {nearbyLandmarks.length > 0 && (
          <div className={`pt-4 border-t ${divider} space-y-2.5`}>
            <h4 className="font-semibold uppercase tracking-wider text-[10px] text-amber-500">
              Nearby in {destination.name}
            </h4>
            {nearbyLandmarks.map(({ landmark: near, distanceKm }) => (
              <button
                key={near.id}
                type="button"
                onClick={() => onSelectLandmark(near)}
                className={`w-full p-2.5 rounded-xl border flex items-center justify-between gap-2 text-left transition ${subtleBtn}`}
              >
                <div className="min-w-0">
                  <div className="font-semibold truncate">{near.name}</div>
                  <div className={`text-[11px] ${theme.subText}`}>{near.category}</div>
                </div>
                <div className="text-[11px] font-medium text-amber-500 shrink-0">
                  {formatDistance(distanceKm)}
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Saved attribution */}
        <div className={`pt-3 border-t ${divider} flex items-center gap-1.5 text-[10px] ${theme.subText}`}>
          <Bookmark className="w-3 h-3 shrink-0" />
          <span>Coordinates & heritage summaries curated from public references.</span>
        </div>
      </div>
    </div>
  );
}
