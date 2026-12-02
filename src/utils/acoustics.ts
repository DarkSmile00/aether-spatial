export type SpatialModeId = 'studio-flat' | 'cinema-360' | 'sub-bass-pulse';

export interface SpatialModeConfig {
  id: SpatialModeId;
  label: string;
  shortTag: string;
  summary: string;
  baseLatencyMs: number;
  fieldDegrees: number;
  ringCount: number;
  amplitude: number;
  waveSpeed: number;
  harmonicOrder: number;
  coreIntensity: number;
  primaryColor: string;
  secondaryColor: string;
  bandProfile: [number, number, number, number, number, number];
}

export interface ListenerPoint {
  x: number; // Normalized [-1, 1] left/right
  y: number; // Normalized [-1, 1] front(-1)/back(+1)
}

export interface FrequencyBand {
  label: string;
  hz: string;
  level: number; // 0 to 1
  gainDb: number; // -6 to +9
}

export interface SpatialTelemetry {
  modeId: SpatialModeId;
  modeLabel: string;
  latencyMs: number;
  fieldDegrees: number;
  driverSpec: string;
  azimuthDeg: number;
  focalDepthM: number;
  leftGainDb: number;
  rightGainDb: number;
  phaseCoherencePct: number;
  dispersionLabel: string;
  bands: FrequencyBand[];
}

export interface ProjectedPoint {
  x: number;
  y: number;
  scale: number;
  depth: number;
}

export const SPATIAL_MODES: Record<SpatialModeId, SpatialModeConfig> = {
  'studio-flat': {
    id: 'studio-flat',
    label: 'Studio Flat',
    shortTag: 'Reference Linear',
    summary:
      'Phase-accurate nearfield response engineered for mastering rooms. Neutral harmonic balance from 5 Hz to 48 kHz with zero artificial coloration.',
    baseLatencyMs: 4.2,
    fieldDegrees: 360,
    ringCount: 16,
    amplitude: 14,
    waveSpeed: 1.35,
    harmonicOrder: 3,
    coreIntensity: 0.82,
    primaryColor: '#d4d4d8',
    secondaryColor: '#f59e0b',
    bandProfile: [0.56, 0.58, 0.6, 0.61, 0.6, 0.59],
  },
  'cinema-360': {
    id: 'cinema-360',
    label: 'Cinema 360°',
    shortTag: 'Spherical Head-Tracking',
    summary:
      'Full-dome acoustic virtualizer using real-time HRTF head tracking to anchor dialogue, ambience, and overhead height channels in three-dimensional space.',
    baseLatencyMs: 4.2,
    fieldDegrees: 360,
    ringCount: 20,
    amplitude: 23,
    waveSpeed: 1.85,
    harmonicOrder: 5,
    coreIntensity: 1.0,
    primaryColor: '#f59e0b',
    secondaryColor: '#e4e4e7',
    bandProfile: [0.72, 0.68, 0.62, 0.78, 0.84, 0.88],
  },
  'sub-bass-pulse': {
    id: 'sub-bass-pulse',
    label: 'Sub-Bass Pulse',
    shortTag: 'Tactile Low-End Excursion',
    summary:
      'Unlocks full 45mm beryllium diaphragm excursion below 60 Hz for physical sub-harmonic impact while preserving crystalline midrange transient separation.',
    baseLatencyMs: 4.2,
    fieldDegrees: 360,
    ringCount: 14,
    amplitude: 34,
    waveSpeed: 1.15,
    harmonicOrder: 2,
    coreIntensity: 1.12,
    primaryColor: '#f59e0b',
    secondaryColor: '#fbbf24',
    bandProfile: [0.96, 0.91, 0.72, 0.58, 0.64, 0.66],
  },
};

export const SPATIAL_MODE_LIST: SpatialModeConfig[] = [
  SPATIAL_MODES['studio-flat'],
  SPATIAL_MODES['cinema-360'],
  SPATIAL_MODES['sub-bass-pulse'],
];

const BAND_META: Array<{ label: string; hz: string }> = [
  { label: 'Sub', hz: '20 Hz' },
  { label: 'Bass', hz: '80 Hz' },
  { label: 'Low-Mid', hz: '320 Hz' },
  { label: 'Mid', hz: '1.2 kHz' },
  { label: 'Presence', hz: '4.8 kHz' },
  { label: 'Air', hz: '18 kHz' },
];

export const MAX_LISTENER_RADIUS = 0.9;

export function clampListenerPoint(x: number, y: number): ListenerPoint {
  const safeX = Number.isFinite(x) ? x : 0;
  const safeY = Number.isFinite(y) ? y : 0;
  const dist = Math.hypot(safeX, safeY);
  if (dist <= MAX_LISTENER_RADIUS || dist === 0) {
    return {
      x: Math.round(safeX * 1000) / 1000,
      y: Math.round(safeY * 1000) / 1000,
    };
  }
  const scale = MAX_LISTENER_RADIUS / dist;
  return {
    x: Math.round(safeX * scale * 1000) / 1000,
    y: Math.round(safeY * scale * 1000) / 1000,
  };
}

export function computeSpatialTelemetry(
  modeId: SpatialModeId,
  rawListener: ListenerPoint
): SpatialTelemetry {
  const mode = SPATIAL_MODES[modeId];
  const listener = clampListenerPoint(rawListener.x, rawListener.y);
  const radialDistance = Math.hypot(listener.x, listener.y);

  // Azimuth: 0° is straight ahead (top), +90° right, -90° left, ±180° behind
  const azimuthRad = Math.atan2(listener.x, -listener.y);
  const azimuthDeg =
    radialDistance < 0.02 ? 0 : Math.round((azimuthRad * 180) / Math.PI);

  // Focal depth in meters from the acoustic center
  const focalDepthM = Math.round((1.2 + radialDistance * 2.6) * 10) / 10;

  // Latency remains anchored to the 4.2ms engine spec at center, shifting only subtly at perimeter
  const latencyMs =
    radialDistance < 0.08
      ? mode.baseLatencyMs
      : Math.round((mode.baseLatencyMs + radialDistance * 0.3) * 10) / 10;

  // HRTF binaural L/R balance in dB (normalize -0 to 0)
  const panShift = listener.x * 4.8;
  const leftGainDb = Math.round(-panShift * 10) / 10 || 0;
  const rightGainDb = Math.round(panShift * 10) / 10 || 0;

  // Phase coherence stays high near sweet spot and gently adjusts toward edge
  const phaseBase =
    modeId === 'studio-flat' ? 99.8 : modeId === 'cinema-360' ? 99.2 : 98.7;
  const phaseCoherencePct =
    Math.round((phaseBase - radialDistance * 1.4) * 10) / 10;

  // Spatial dispersion descriptor
  const dispersionLabel =
    radialDistance < 0.25
      ? 'Sweet Spot Locked'
      : listener.y < -0.25
        ? 'Forward Nearfield'
        : listener.y > 0.25
          ? 'Rear Surround Envelope'
          : listener.x > 0
            ? 'Right Lateral Focus'
            : 'Left Lateral Focus';

  // Frequency response bands dynamically shift with mode + listener depth/azimuth
  const forwardProximity = Math.max(-1, Math.min(1, -listener.y));
  const bands: FrequencyBand[] = mode.bandProfile.map((base, idx) => {
    const isLow = idx <= 1;
    const isHigh = idx >= 4;
    const proximityDelta = isHigh
      ? forwardProximity * 0.1
      : isLow
        ? -forwardProximity * 0.08 + radialDistance * 0.05
        : (1 - radialDistance) * 0.06;
    const level = Math.max(0.18, Math.min(0.99, base + proximityDelta));
    const gainDb = Math.round((level - 0.6) * 18 * 10) / 10;
    return {
      label: BAND_META[idx].label,
      hz: BAND_META[idx].hz,
      level: Math.round(level * 100) / 100,
      gainDb,
    };
  });

  return {
    modeId,
    modeLabel: mode.label,
    latencyMs,
    fieldDegrees: mode.fieldDegrees,
    driverSpec: '45mm Beryllium',
    azimuthDeg,
    focalDepthM,
    leftGainDb,
    rightGainDb,
    phaseCoherencePct,
    dispersionLabel,
    bands,
  };
}

export function project3DPoint(
  x: number,
  y: number,
  z: number,
  rotX: number,
  rotY: number,
  fov: number,
  cx: number,
  cy: number
): ProjectedPoint {
  // Rotate around Y axis
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const x1 = x * cosY - z * sinY;
  const z1 = x * sinY + z * cosY;

  // Rotate around X axis
  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);
  const y2 = y * cosX - z1 * sinX;
  const z2 = y * sinX + z1 * cosX;

  const cameraDistance = fov + 360;
  const denom = Math.max(80, cameraDistance + z2);
  const scale = fov / denom;

  return {
    x: cx + x1 * scale,
    y: cy + y2 * scale,
    scale,
    depth: z2,
  };
}

export function sampleWaveElevation(
  ringRatio: number, // 0..1
  angle: number, // radians 0..2pi
  time: number,
  modeId: SpatialModeId,
  listener: ListenerPoint,
  scrollImpulse: number
): number {
  const mode = SPATIAL_MODES[modeId];
  const clampedScroll = Math.max(0, Math.min(2.5, scrollImpulse));

  // Position on normalized disc for directional listener coupling
  const px = Math.cos(angle) * ringRatio;
  const pz = Math.sin(angle) * ringRatio;
  const distToListener = Math.hypot(px - listener.x, pz - listener.y);

  // Concentric traveling acoustic wave
  const radialWave = Math.sin(
    ringRatio * 10.5 - time * mode.waveSpeed * 2.4
  );

  // Azimuthal harmonic standing wave
  const harmonicWave = Math.cos(
    angle * mode.harmonicOrder + time * mode.waveSpeed * 0.9
  );

  // Listener focal ripple radiating from the virtual listener point
  const listenerRipple =
    Math.cos(distToListener * 11 - time * mode.waveSpeed * 3.1) *
    Math.exp(-distToListener * 1.45);

  const envelope = Math.sin(ringRatio * Math.PI);
  const impulseBoost = 1 + clampedScroll * 0.65;

  const elevation =
    (radialWave * 0.55 + harmonicWave * 0.25 + listenerRipple * 0.68) *
    mode.amplitude *
    (0.35 + envelope * 0.85) *
    impulseBoost;

  return elevation;
}
