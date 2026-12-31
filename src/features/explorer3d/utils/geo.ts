/**
 * Geographic projection, distance, and ambient Web Audio utilities
 * for TravelMate 3D Explorer.
 */

const EARTH_RADIUS_KM = 6371;
const METERS_PER_DEG_LAT = 111320;

export function haversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

export function formatDistance(km: number): string {
  if (!Number.isFinite(km) || km < 0) return '—';
  if (km < 1) {
    return `${Math.round(km * 1000)} m`;
  }
  return `${km.toFixed(km < 10 ? 2 : 1)} km`;
}

export function formatDurationMinutes(minutes?: number): string {
  if (!minutes || !Number.isFinite(minutes)) return '—';
  if (minutes < 60) return `${Math.max(1, Math.round(minutes))} min`;
  const hrs = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);
  return mins > 0 ? `${hrs} hr ${mins} min` : `${hrs} hr`;
}

/**
 * Projects a WGS84 lat/lng coordinate into local Three.js scene space (X = east, Z = -north).
 * Scale factor converts meters to scene units so typical city cores fit nicely in ~[-80, 80].
 */
export const SCENE_SCALE = 0.08; // 1 scene unit ≈ 12.5 meters

export function latLngToLocalXZ(
  lat: number,
  lng: number,
  originLat: number,
  originLng: number,
  scale: number = SCENE_SCALE
): [number, number] {
  const cosLat = Math.cos((originLat * Math.PI) / 180);
  const metersEast = (lng - originLng) * METERS_PER_DEG_LAT * cosLat;
  const metersNorth = (lat - originLat) * METERS_PER_DEG_LAT;
  return [metersEast * scale, -metersNorth * scale];
}

export function buildGoogleMapsDirectionsUrl(
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number,
  mode: 'walking' | 'driving' | 'cycling' = 'driving'
): string {
  const gmMode = mode === 'cycling' ? 'bicycling' : mode;
  return `https://www.google.com/maps/dir/?api=1&origin=${fromLat},${fromLng}&destination=${toLat},${toLng}&travelmode=${gmMode}`;
}

export function buildGoogleMapsStreetViewUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${lat},${lng}`;
}

export function buildGoogleMapsPlaceUrl(name: string, lat: number, lng: number): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${lat},${lng}`)}`;
}

/**
 * Minimal procedural ambient soundscape (gentle filtered breeze + warm tanpura-inspired drone)
 * generated entirely via Web Audio API with zero external audio files.
 * Always disabled by default and only started upon explicit user interaction.
 */
export class AmbientSoundscape {
  private ctx: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  private active = false;

  start(): boolean {
    if (this.active) return true;
    try {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return false;
      const ctx = new AudioCtx();
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      masterGain.gain.exponentialRampToValueAtTime(0.045, ctx.currentTime + 1.5);
      masterGain.connect(ctx.destination);

      // Gentle low harmonic drone
      const freqs = [110, 164.81, 220];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(f, ctx.currentTime);
        oscGain.gain.setValueAtTime(idx === 0 ? 0.35 : 0.14, ctx.currentTime);
        osc.connect(oscGain);
        oscGain.connect(masterGain);
        osc.start();
      });

      this.ctx = ctx;
      this.gainNode = masterGain;
      this.active = true;
      return true;
    } catch {
      return false;
    }
  }

  stop(): void {
    if (!this.active || !this.ctx || !this.gainNode) return;
    try {
      const now = this.ctx.currentTime;
      this.gainNode.gain.cancelScheduledValues(now);
      this.gainNode.gain.setValueAtTime(Math.max(0.0001, this.gainNode.gain.value), now);
      this.gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
      const ctxToClose = this.ctx;
      setTimeout(() => {
        ctxToClose.close().catch(() => {});
      }, 500);
    } catch {
      // Ignore cleanup errors
    }
    this.ctx = null;
    this.gainNode = null;
    this.active = false;
  }

  isRunning(): boolean {
    return this.active;
  }
}
