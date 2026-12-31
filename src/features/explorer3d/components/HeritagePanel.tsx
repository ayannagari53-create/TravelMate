import React from 'react';
import { ExternalLink, Footprints, Landmark } from 'lucide-react';
import type { DestinationProfile, ThemeTokens, WalkingRoute } from '../types/index.ts';

interface HeritagePanelProps {
  destination: DestinationProfile;
  theme: ThemeTokens;
  isDark: boolean;
  activeWalkingRouteId: string | null;
  onSelectWalkingRoute: (route: WalkingRoute | null) => void;
}

export default function HeritagePanel({
  destination,
  theme,
  isDark,
  activeWalkingRouteId,
  onSelectWalkingRoute,
}: HeritagePanelProps) {
  const divider = isDark ? 'border-slate-700/70' : 'border-black/10';

  return (
    <div className="space-y-5 text-xs">
      {/* Architecture identity */}
      <div>
        <h4 className="text-[10px] font-bold uppercase tracking-wider text-amber-500 mb-1.5 flex items-center gap-1.5">
          <Landmark className="w-3.5 h-3.5" /> Architectural Identity
        </h4>
        <p className={`leading-relaxed ${theme.subText}`}>{destination.architecturalIdentity}</p>
      </div>

      {/* Historical Timeline */}
      <div className={`pt-4 border-t ${divider}`}>
        <h4 className="text-[10px] font-bold uppercase tracking-wider text-amber-500 mb-3">
          Historical Timeline
        </h4>
        <div className="space-y-3.5">
          {destination.timeline.map((event, idx) => (
            <div key={idx} className="flex gap-3">
              <div className="w-16 shrink-0 font-bold text-amber-500">{event.year}</div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold leading-snug">{event.title}</div>
                <p className={`leading-relaxed mt-0.5 ${theme.subText}`}>{event.summary}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Heritage Walking Routes */}
      {destination.walkingRoutes.length > 0 && (
        <div className={`pt-4 border-t ${divider}`}>
          <h4 className="text-[10px] font-bold uppercase tracking-wider text-amber-500 mb-2.5 flex items-center gap-1.5">
            <Footprints className="w-3.5 h-3.5" /> Heritage Walking Routes
          </h4>
          <div className="space-y-2.5">
            {destination.walkingRoutes.map((route) => {
              const active = activeWalkingRouteId === route.id;
              return (
                <button
                  key={route.id}
                  type="button"
                  onClick={() => onSelectWalkingRoute(active ? null : route)}
                  className={`w-full text-left p-3 rounded-xl border transition ${
                    active
                      ? 'border-emerald-500 bg-emerald-500/10'
                      : isDark
                      ? 'border-slate-700 hover:bg-slate-800'
                      : 'border-black/10 hover:bg-black/[0.03]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold">{route.name}</span>
                    <span className="text-[10px] text-amber-500 shrink-0">{route.estimatedTime}</span>
                  </div>
                  <p className={`mt-1 leading-relaxed ${theme.subText}`}>{route.summary}</p>
                  <div className="mt-1.5 text-[10px] font-semibold text-emerald-500">
                    {active ? 'Showing route on map · Click to clear' : 'Highlight route on map'}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Local Traditions */}
      <div className={`pt-4 border-t ${divider}`}>
        <h4 className="text-[10px] font-bold uppercase tracking-wider text-amber-500 mb-2">
          Living Traditions
        </h4>
        <div className={`leading-relaxed ${theme.subText}`}>
          {destination.traditions.join(' · ')}
        </div>
      </div>

      {/* Sources */}
      <div className={`pt-4 border-t ${divider}`}>
        <h4 className="text-[10px] font-bold uppercase tracking-wider text-amber-500 mb-2">
          Reference Sources
        </h4>
        <div className="space-y-1.5">
          {destination.sources.map((src) => (
            <a
              key={src.url}
              href={src.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-amber-500 hover:underline"
            >
              <ExternalLink className="w-3 h-3 shrink-0" />
              <span>{src.label}</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
