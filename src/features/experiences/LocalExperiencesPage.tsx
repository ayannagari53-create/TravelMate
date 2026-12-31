import React, { useMemo, useState } from 'react';
import {
  Check,
  Compass,
  Heart,
  MapPin,
  Plus,
  Search,
  Utensils,
} from 'lucide-react';
import { getAllExperiences, EXPLORER_DESTINATIONS } from '../explorer3d/data/destinations.ts';
import type { ThemeTokens } from '../explorer3d/types/index.ts';

interface LocalExperiencesPageProps {
  theme: ThemeTokens;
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
  onOpenInExplorer: (destinationId: string) => void;
}

const EXPERIENCE_CATEGORIES = ['All', 'Food', 'Cafe & Dining', 'Market', 'Shopping', 'Culture', 'Festival'];

export default function LocalExperiencesPage({
  theme,
  wishlistIds,
  selectedItineraryItems,
  onToggleWishlistItem,
  onToggleItineraryItem,
  onOpenInExplorer,
}: LocalExperiencesPageProps) {
  const isDark = theme.id === 'midnight';
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedCity, setSelectedCity] = useState('All');
  const [query, setQuery] = useState('');

  const allExperiences = useMemo(() => getAllExperiences(), []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allExperiences.filter((exp) => {
      const catOk = selectedCategory === 'All' || exp.category === selectedCategory;
      const cityOk = selectedCity === 'All' || exp.destinationId === selectedCity;
      const qOk =
        !q ||
        exp.name.toLowerCase().includes(q) ||
        exp.destinationName.toLowerCase().includes(q) ||
        exp.description.toLowerCase().includes(q) ||
        (exp.signatureItems || []).some((s) => s.toLowerCase().includes(q));
      return catOk && cityOk && qOk;
    });
  }, [allExperiences, selectedCategory, selectedCity, query]);

  const subtleBtn = isDark
    ? 'border-slate-700 hover:bg-slate-800 text-slate-200'
    : 'border-black/10 hover:bg-black/[0.04] text-[#102A43]';

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 mb-8 border-b border-current/10">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-500 mb-2">
            Taste, Craft & Living Culture
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold leading-tight">
            Local Experiences
          </h1>
          <p className={`text-sm sm:text-base mt-3 max-w-2xl ${theme.subText}`}>
            Handpicked regional dishes, heritage cafés, artisan bazaars, and living traditions across India and select global destinations.
          </p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${theme.subText}`} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search dish, market, or city..."
            className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 ${
              isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-200 text-[#102A43]'
            }`}
          />
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
        <div className="flex flex-wrap items-center gap-1.5">
          {EXPERIENCE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                selectedCategory === cat ? theme.activeTab + ' border-transparent' : subtleBtn
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <select
          aria-label="Filter experiences by city"
          value={selectedCity}
          onChange={(e) => setSelectedCity(e.target.value)}
          className={`px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-medium focus:outline-none ${
            isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-200 text-[#102A43]'
          }`}
        >
          <option value="All">All Destinations ({EXPLORER_DESTINATIONS.length})</option>
          {EXPLORER_DESTINATIONS.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}, {d.stateOrRegion}
            </option>
          ))}
        </select>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className={`rounded-3xl border p-12 text-center ${theme.cardBg}`}>
          <Utensils className="w-10 h-10 mx-auto text-amber-500 mb-3" />
          <h3 className="font-serif text-2xl font-bold mb-2">No Matching Experiences</h3>
          <p className={`text-sm mb-5 ${theme.subText}`}>
            Try clearing your search or choosing another city or category.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedCategory('All');
              setSelectedCity('All');
            }}
            className={`px-5 py-2.5 rounded-xl text-sm font-semibold border ${subtleBtn}`}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((exp) => {
            const queued = selectedItineraryItems.includes(exp.name);
            const saved = wishlistIds.has(exp.id);
            return (
              <article
                key={exp.id}
                className={`rounded-3xl border overflow-hidden flex flex-col transition hover:shadow-xl ${theme.cardBg}`}
              >
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={exp.heroImage}
                    alt={`${exp.name} in ${exp.destinationName}`}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                  <button
                    type="button"
                    aria-label={saved ? 'Remove from wishlist' : 'Save experience'}
                    onClick={() =>
                      onToggleWishlistItem({
                        id: exp.id,
                        type: 'experience',
                        title: exp.name,
                        subtitle: `${exp.destinationName} · ${exp.category}`,
                        priceInr: 2500,
                        image: exp.heroImage,
                      })
                    }
                    className="absolute top-3 right-3 p-2 rounded-full bg-black/50 text-white hover:bg-black/75 transition"
                  >
                    <Heart className={`w-4 h-4 ${saved ? 'fill-rose-400 text-rose-400' : ''}`} />
                  </button>
                  <div className="absolute bottom-3 left-4 right-4 text-white text-xs flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-amber-300" />
                    <span>{exp.destinationName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{exp.category}</span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <h3 className="font-serif text-xl font-bold leading-snug mb-1.5">{exp.name}</h3>
                    <p className={`text-xs leading-relaxed ${theme.subText}`}>{exp.description}</p>
                    {exp.signatureItems && exp.signatureItems.length > 0 && (
                      <div className="text-xs text-amber-500 mt-2.5 font-medium">
                        Highlights: {exp.signatureItems.join(' · ')}
                      </div>
                    )}
                    <div className={`text-[11px] mt-2 ${theme.subText}`}>
                      {exp.area ? `${exp.area} · ` : ''}
                      {exp.bestTime || exp.sourceLabel}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-3 border-t border-current/10">
                    <button
                      type="button"
                      onClick={() => onToggleItineraryItem(exp.name)}
                      className={`flex-1 px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                        queued ? 'bg-emerald-600 text-white' : theme.accentBtn
                      }`}
                    >
                      {queued ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                      {queued ? 'Added to Trip' : 'Add to Itinerary'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenInExplorer(exp.destinationId)}
                      className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1 transition ${subtleBtn}`}
                    >
                      <Compass className="w-3.5 h-3.5 text-amber-500" />
                      3D Map
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
