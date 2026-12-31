import React from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Info,
  MapPin,
} from 'lucide-react';
import type { DestinationProfile, LandmarkRecord } from '../types/index.ts';
import { buildGoogleMapsStreetViewUrl } from '../utils/geo.ts';

interface StreetImageryViewProps {
  destination: DestinationProfile;
  selectedLandmark: LandmarkRecord | null;
  onSelectLandmark: (landmark: LandmarkRecord) => void;
}

/**
 * Honest Ground-Level & Street-Imagery view.
 * Uses verified landmark photography and direct Google Maps Street View links —
 * never claims synthetic 3D geometry is real street-level photography.
 */
export default function StreetImageryView({
  destination,
  selectedLandmark,
  onSelectLandmark,
}: StreetImageryViewProps) {
  const active = selectedLandmark || destination.landmarks[0];
  const activeIndex = destination.landmarks.findIndex((l) => l.id === active?.id);

  if (!active) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#09231E] text-white/80 p-8 text-center text-sm">
        No verified ground-level photography is available for this destination yet.
      </div>
    );
  }

  const step = (delta: number) => {
    if (destination.landmarks.length <= 1) return;
    const nextIdx = (activeIndex + delta + destination.landmarks.length) % destination.landmarks.length;
    onSelectLandmark(destination.landmarks[nextIdx]);
  };

  const streetViewUrl = buildGoogleMapsStreetViewUrl(active.latitude, active.longitude);

  return (
    <div className="relative w-full h-full bg-[#071815] overflow-hidden flex flex-col">
      {/* Main verified landmark photo */}
      <div className="relative flex-1 min-h-0">
        <img
          src={active.imageUrl}
          alt={`${active.name} ground-level photograph`}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/45" />

        {/* Honest source disclosure */}
        <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-black/60 backdrop-blur-md text-[11px] text-white/90">
            <Camera className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>Verified Destination Photography</span>
            <span aria-hidden="true">·</span>
            <span className="text-white/70">Not a synthetic 3D render</span>
          </div>

          <a
            href={streetViewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-400 text-[#09231E] text-xs font-bold shadow-lg hover:brightness-105 transition"
          >
            Open 360° Google Street View <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Navigation arrows */}
        {destination.landmarks.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous landmark photograph"
              className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/55 text-white hover:bg-black/80 transition"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next landmark photograph"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/55 text-white hover:bg-black/80 transition"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        {/* Bottom caption & street-view honesty notice */}
        <div className="absolute bottom-0 inset-x-0 p-5 sm:p-6 text-white">
          <div className="flex flex-wrap items-center gap-2 text-xs text-amber-300 mb-1">
            <MapPin className="w-3.5 h-3.5" />
            <span>{active.category}</span>
            <span aria-hidden="true">·</span>
            <span>{destination.name}, {destination.stateOrRegion}</span>
            <span aria-hidden="true">·</span>
            <span className="text-white/75">{active.latitude.toFixed(4)}, {active.longitude.toFixed(4)}</span>
          </div>
          <h3 className="font-serif text-2xl sm:text-3xl font-bold mb-1.5">{active.name}</h3>
          <p className="text-xs sm:text-sm text-white/85 max-w-2xl leading-relaxed mb-3">
            {active.description}
          </p>
          <p className="inline-flex items-start gap-1.5 text-[11px] text-white/75 max-w-xl">
            <Info className="w-3.5 h-3.5 mt-0.5 shrink-0 text-amber-300" />
            <span>
              Interactive embedded 360° street panoramas require a licensed Google Maps Street View or Mapillary API token. Use the button above to launch real street-level imagery where covered by Google Maps.
            </span>
          </p>
        </div>
      </div>

      {/* Thumbnail strip */}
      <div className="bg-[#061512] border-t border-white/10 px-3 py-2.5 flex items-center gap-2 overflow-x-auto">
        {destination.landmarks.map((lm) => {
          const isActive = lm.id === active.id;
          return (
            <button
              key={lm.id}
              type="button"
              onClick={() => onSelectLandmark(lm)}
              className={`group shrink-0 flex items-center gap-2.5 pr-3 rounded-xl border transition overflow-hidden ${
                isActive
                  ? 'border-amber-400 bg-white/10 text-white'
                  : 'border-white/10 bg-white/[0.03] text-white/75 hover:bg-white/[0.08]'
              }`}
            >
              <img
                src={lm.imageUrl}
                alt={lm.name}
                className="w-12 h-10 object-cover"
              />
              <div className="text-left">
                <div className="text-[11px] font-semibold leading-tight whitespace-nowrap">{lm.name}</div>
                <div className="text-[10px] opacity-70">{lm.category}</div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
