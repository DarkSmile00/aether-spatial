import React from 'react';
import { RotateCcw } from 'lucide-react';
import {
  computeSpatialTelemetry,
  ListenerPoint,
  SPATIAL_MODE_LIST,
  SPATIAL_MODES,
  SpatialModeId,
} from '../utils/acoustics';
import { SoundwaveCanvas } from './SoundwaveCanvas';

interface AcousticSimulatorProps {
  mode: SpatialModeId;
  onModeChange: (mode: SpatialModeId) => void;
  listener: ListenerPoint;
  onListenerChange: (point: ListenerPoint) => void;
  scrollVelocityRef: React.MutableRefObject<number>;
}

export const AcousticSimulator: React.FC<AcousticSimulatorProps> = ({
  mode,
  onModeChange,
  listener,
  onListenerChange,
  scrollVelocityRef,
}) => {
  const telemetry = computeSpatialTelemetry(mode, listener);
  const activeModeConfig = SPATIAL_MODES[mode];
  const isCentered = Math.abs(listener.x) < 0.01 && Math.abs(listener.y) < 0.01;

  return (
    <section
      id="acoustics"
      className="relative border-b border-white/[0.07] bg-[#09090b] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Section Header + Spatial Mode Switcher */}
        <div className="gsap-reveal flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-xs tracking-[0.14em] text-amber-400">
              01. Acoustic Stage Simulator
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[2.75rem] lg:leading-[1.08] [text-wrap:balance]">
              Sculpt the field from any seat in the room
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
              Switch spatial DSP profiles and drag the virtual listener inside the 3D soundfield
              to observe real-time binaural balance, phase coherence, and frequency excursion.
            </p>
          </div>

          {/* 3 Clickable Spatial Mode Buttons */}
          <div
            role="group"
            aria-label="Spatial audio modes"
            className="inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-white/10 bg-[#111114] p-1.5"
          >
            {SPATIAL_MODE_LIST.map((item) => {
              const isActive = item.id === mode;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => onModeChange(item.id)}
                  className={`min-h-[40px] rounded-lg px-4 py-2 text-xs sm:text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-amber-500 text-zinc-950 font-semibold shadow-[0_0_18px_rgba(245,158,11,0.28)]'
                      : 'text-zinc-300 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Simulator Grid */}
        <div className="gsap-reveal mt-8 grid items-stretch gap-6 lg:grid-cols-12">
          {/* Interactive 3D Spatial Field Canvas */}
          <div className="titanium-glass relative flex flex-col justify-between overflow-hidden rounded-2xl p-4 sm:p-5 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-3.5">
              <div>
                <p className="font-mono text-xs text-zinc-400">
                  Interactive 3D Wavefront · {activeModeConfig.shortTag}
                </p>
                <p className="mt-0.5 text-xs text-zinc-500">
                  Drag the listener node or press arrow keys to reposition focal point
                </p>
              </div>
              <button
                type="button"
                onClick={() => onListenerChange({ x: 0, y: 0 })}
                disabled={isCentered}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 font-mono text-xs text-zinc-200 transition-colors hover:border-amber-500/40 hover:text-amber-300 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset Center
              </button>
            </div>

            {/* Canvas Stage */}
            <div className="relative my-2 h-[300px] sm:h-[360px] lg:h-[380px] w-full">
              {/* Spatial compass landmarks */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 font-mono text-[10px] tracking-widest text-zinc-500"
              >
                0° FRONT
              </span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 font-mono text-[10px] tracking-widest text-zinc-500"
              >
                ±180° REAR
              </span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 font-mono text-[10px] tracking-widest text-zinc-500"
              >
                -90° L
              </span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 font-mono text-[10px] tracking-widest text-zinc-500"
              >
                +90° R
              </span>

              <SoundwaveCanvas
                variant="simulator"
                mode={mode}
                listener={listener}
                onListenerChange={onListenerChange}
                scrollVelocityRef={scrollVelocityRef}
                className="h-full w-full"
              />
            </div>

            {/* Bottom Coordinates Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] pt-3 font-mono text-xs text-zinc-400 tabular-nums">
              <span>Stage Focus: {telemetry.dispersionLabel}</span>
              <span>
                Coords ({listener.x >= 0 ? '+' : ''}
                {listener.x.toFixed(2)}, {listener.y >= 0 ? '+' : ''}
                {listener.y.toFixed(2)})
              </span>
            </div>
          </div>

          {/* Right Live Telemetry Readouts Panel */}
          <div className="titanium-glass flex flex-col justify-between rounded-2xl p-6 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
                <h3 className="font-display text-lg font-bold text-white">
                  Acoustic Telemetry
                </h3>
                <span className="font-mono text-xs text-amber-400">
                  {telemetry.modeLabel}
                </span>
              </div>

              {/* Anchored Hardware Metrics */}
              <div className="mt-5 grid grid-cols-[0.85fr_0.85fr_1.45fr] gap-3 border-b border-white/[0.08] pb-5">
                <div>
                  <p className="text-[11px] text-zinc-400">Latency</p>
                  <p
                    data-testid="telemetry-latency"
                    className="mt-1 font-mono text-base sm:text-lg font-semibold text-white tabular-nums whitespace-nowrap"
                  >
                    {telemetry.latencyMs.toFixed(1)}ms
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-zinc-400">Field</p>
                  <p
                    data-testid="telemetry-field"
                    className="mt-1 font-mono text-base sm:text-lg font-semibold text-amber-400 tabular-nums whitespace-nowrap"
                  >
                    {telemetry.fieldDegrees}°
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-zinc-400">Driver</p>
                  <p
                    data-testid="telemetry-driver"
                    className="mt-1 font-mono text-sm sm:text-base font-semibold text-zinc-100 whitespace-nowrap"
                  >
                    45mm Beryllium
                  </p>
                </div>
              </div>

              {/* Live Listener Spatial Vector Metrics */}
              <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 border-b border-white/[0.08] pb-5 font-mono tabular-nums">
                <div>
                  <p className="font-sans text-xs text-zinc-400">Listener Azimuth</p>
                  <p
                    data-testid="telemetry-azimuth"
                    className="mt-1 text-base font-semibold text-white"
                  >
                    {telemetry.azimuthDeg > 0 ? `+${telemetry.azimuthDeg}°` : `${telemetry.azimuthDeg}°`}
                  </p>
                </div>
                <div>
                  <p className="font-sans text-xs text-zinc-400">Focal Depth</p>
                  <p
                    data-testid="telemetry-depth"
                    className="mt-1 text-base font-semibold text-white"
                  >
                    {telemetry.focalDepthM.toFixed(1)} m
                  </p>
                </div>
                <div>
                  <p className="font-sans text-xs text-zinc-400">Binaural L / R</p>
                  <p
                    data-testid="telemetry-binaural"
                    className="mt-1 text-sm font-medium text-zinc-200"
                  >
                    {telemetry.leftGainDb >= 0 ? `+${telemetry.leftGainDb.toFixed(1)}` : telemetry.leftGainDb.toFixed(1)} dB /{' '}
                    {telemetry.rightGainDb >= 0 ? `+${telemetry.rightGainDb.toFixed(1)}` : telemetry.rightGainDb.toFixed(1)} dB
                  </p>
                </div>
                <div>
                  <p className="font-sans text-xs text-zinc-400">Phase Coherence</p>
                  <p className="mt-1 text-base font-semibold text-amber-400">
                    {telemetry.phaseCoherencePct.toFixed(1)}%
                  </p>
                </div>
              </div>

              {/* Dynamic 6-Band Frequency Profile */}
              <div className="mt-5">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>Real-Time Harmonic Excursion</span>
                  <span className="font-mono text-[11px] text-zinc-500">5 Hz – 48 kHz</span>
                </div>

                <div className="mt-4 grid grid-cols-6 items-end gap-2.5 h-32 pt-2">
                  {telemetry.bands.map((band) => (
                    <div key={band.label} className="flex h-full flex-col items-center justify-end gap-2">
                      <span className="font-mono text-[10px] text-zinc-400 tabular-nums">
                        {band.gainDb >= 0 ? `+${band.gainDb.toFixed(0)}` : band.gainDb.toFixed(0)}
                      </span>
                      <div className="relative flex h-20 w-full items-end overflow-hidden rounded-sm bg-white/[0.05]">
                        <div
                          className="w-full rounded-sm bg-gradient-to-t from-amber-600 via-amber-400 to-zinc-100 transition-all duration-200 ease-out"
                          style={{ height: `${Math.round(band.level * 100)}%` }}
                        />
                      </div>
                      <span className="font-mono text-[10px] text-zinc-500 truncate max-w-full">
                        {band.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Active Mode Acoustic Note */}
            <p className="mt-6 border-t border-white/[0.08] pt-4 text-xs leading-relaxed text-zinc-400">
              {activeModeConfig.summary}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
