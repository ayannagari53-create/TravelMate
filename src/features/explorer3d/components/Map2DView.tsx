import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { DestinationProfile, LandmarkRecord, RouteResult } from '../types/index.ts';

interface Map2DViewProps {
  destination: DestinationProfile;
  selectedLandmark: LandmarkRecord | null;
  onSelectLandmark: (landmark: LandmarkRecord) => void;
  routeFrom: LandmarkRecord | null;
  routeTo: LandmarkRecord | null;
  routeResult: RouteResult | null;
  walkingRouteIds?: string[];
  isDark: boolean;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export default function Map2DView({
  destination,
  selectedLandmark,
  onSelectLandmark,
  routeFrom,
  routeTo,
  routeResult,
  walkingRouteIds,
  isDark,
}: Map2DViewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const routeLayerRef = useRef<L.LayerGroup | null>(null);
  const lastDestIdRef = useRef<string | null>(null);
  const lastTileDarkRef = useRef<boolean>(isDark);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [destination.latitude, destination.longitude],
      zoom: destination.defaultZoom,
      zoomControl: false,
      attributionControl: true,
    });

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    const tileUrl = isDark
      ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
      : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

    const tileLayer = L.tileLayer(tileUrl, {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);
    (map as unknown as { _tmTileLayer?: L.TileLayer })._tmTileLayer = tileLayer;

    markersLayerRef.current = L.layerGroup().addTo(map);
    routeLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    lastDestIdRef.current = destination.id;

    // Ensure proper sizing inside flex/animated panels
    const timer = window.setTimeout(() => map.invalidateSize(), 150);

    return () => {
      window.clearTimeout(timer);
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
      routeLayerRef.current = null;
    };
  }, []);

  // Switch basemap tiles cleanly when theme switches between dark and light
  useEffect(() => {
    const map = mapRef.current;
    if (!map || lastTileDarkRef.current === isDark) return;
    lastTileDarkRef.current = isDark;
    const holder = map as unknown as { _tmTileLayer?: L.TileLayer };
    if (holder._tmTileLayer) {
      map.removeLayer(holder._tmTileLayer);
    }
    const tileUrl = isDark
      ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
      : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    holder._tmTileLayer = L.tileLayer(tileUrl, {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);
  }, [isDark]);

  // Smoothly pan when destination changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (lastDestIdRef.current !== destination.id) {
      map.flyTo([destination.latitude, destination.longitude], destination.defaultZoom, {
        duration: 1.0,
      });
      lastDestIdRef.current = destination.id;
    }
  }, [destination]);

  // Focus selected landmark (only when it belongs to the active destination)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedLandmark) return;
    if (!destination.landmarks.some((l) => l.id === selectedLandmark.id)) return;
    map.flyTo([selectedLandmark.latitude, selectedLandmark.longitude], Math.max(map.getZoom(), 15), {
      duration: 0.7,
    });
  }, [selectedLandmark?.id, destination.landmarks]);

  // Render landmark markers
  useEffect(() => {
    const layer = markersLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    destination.landmarks.forEach((lm) => {
      const isSelected = selectedLandmark?.id === lm.id;
      const isRouteEnd = routeFrom?.id === lm.id || routeTo?.id === lm.id;

      const size = isSelected ? 34 : 26;
      const bg = isSelected ? '#F59E0B' : isRouteEnd ? '#10B981' : '#09231E';
      const ring = isSelected ? '0 0 0 5px rgba(245,158,11,0.32)' : '0 4px 12px rgba(0,0,0,0.35)';
      const border = isSelected ? '#09231E' : '#FBBF24';
      const textColor = isSelected ? '#09231E' : '#FEF3C7';

      const safeName = escapeHtml(lm.name);
      const safeCategory = escapeHtml(lm.category);
      const safeInitial = escapeHtml(lm.name.charAt(0));

      const icon = L.divIcon({
        className: 'travelmate-map-marker',
        html: `<div style="
          width:${size}px;
          height:${size}px;
          border-radius:9999px;
          background:${bg};
          border:2px solid ${border};
          color:${textColor};
          display:flex;
          align-items:center;
          justify-content:center;
          font-size:${isSelected ? 12 : 10}px;
          font-weight:700;
          box-shadow:${ring};
          cursor:pointer;
          transition:transform 0.2s ease;
        ">${safeInitial}</div>`,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
      });

      const marker = L.marker([lm.latitude, lm.longitude], { icon });
      marker.bindTooltip(
        `<div style="font-family:system-ui,sans-serif;font-size:11px;font-weight:600;padding:2px 4px;">${safeName}<div style="font-size:10px;opacity:0.7;font-weight:400;">${safeCategory}</div></div>`,
        { direction: 'top', offset: [0, -size / 2] }
      );
      marker.on('click', () => onSelectLandmark(lm));
      marker.addTo(layer);
    });
  }, [destination.landmarks, selectedLandmark?.id, routeFrom?.id, routeTo?.id, onSelectLandmark]);

  // Render active road route, straight-line fallback, or heritage walking loop
  useEffect(() => {
    const layer = routeLayerRef.current;
    const map = mapRef.current;
    if (!layer || !map) return;
    layer.clearLayers();

    if (routeFrom && routeTo && routeFrom.id !== routeTo.id) {
      if (routeResult?.routingAvailable && routeResult.geometry.length > 1) {
        const line = L.polyline(routeResult.geometry, {
          color: '#F59E0B',
          weight: 5,
          opacity: 0.92,
        }).addTo(layer);
        map.fitBounds(line.getBounds(), { padding: [70, 70], maxZoom: 16 });
      } else {
        const pts: Array<[number, number]> = [
          [routeFrom.latitude, routeFrom.longitude],
          [routeTo.latitude, routeTo.longitude],
        ];
        const line = L.polyline(pts, {
          color: '#F59E0B',
          weight: 3,
          dashArray: '8 8',
          opacity: 0.85,
        }).addTo(layer);
        map.fitBounds(line.getBounds(), { padding: [80, 80], maxZoom: 15 });
      }
    } else if (walkingRouteIds && walkingRouteIds.length >= 2) {
      const pts: Array<[number, number]> = walkingRouteIds
        .map((id) => destination.landmarks.find((l) => l.id === id))
        .filter((l): l is LandmarkRecord => Boolean(l))
        .map((l) => [l.latitude, l.longitude]);
      if (pts.length >= 2) {
        const line = L.polyline(pts, {
          color: '#10B981',
          weight: 3.5,
          dashArray: '6 6',
          opacity: 0.9,
        }).addTo(layer);
        map.fitBounds(line.getBounds(), { padding: [70, 70], maxZoom: 16 });
      }
    }
  }, [routeFrom, routeTo, routeResult, walkingRouteIds, destination.landmarks]);

  return (
    <div className="relative w-full h-full">
      <div ref={containerRef} className="w-full h-full z-0" />
      <div className="pointer-events-none absolute top-3 left-3 z-[400] px-3 py-1.5 rounded-lg bg-black/55 backdrop-blur-md text-[11px] text-white/90">
        2D OpenStreetMap · {destination.name} ({destination.latitude.toFixed(4)}, {destination.longitude.toFixed(4)})
      </div>
    </div>
  );
}
