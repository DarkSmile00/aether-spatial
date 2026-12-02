import React from 'react';
import { ArrowDownRight } from 'lucide-react';
import { ListenerPoint, SpatialModeId } from '../utils/acoustics';
import { SoundwaveCanvas } from './SoundwaveCanvas';

interface HeroSectionProps {
  mode: SpatialModeId;
  listener: ListenerPoint;
  scrollVelocityRef: React.MutableRefObject<number>;
  onExploreAcoustics: () => void;
  onOpenReserve: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  mode,
  listener,
  scrollVelocityRef,
  onExploreAcoustics,
  onOpenReserve,
}) => {
  return (
    <section
      id="overview"
      className="relative overflow-hidden border-b border-white/[0.07] bg-[#09090b]"
    >
      {/* Subtle architectural ambient gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_72%_44%,rgba(245,158,11,0.09),transparent_70%),radial-gradient(ellipse_45%_45%_at_18%_25%,rgba(212,212,216,0.05),transparent_70%)]"
      />

      <div className="relative mx-auto flex min-h-[calc(100vh-4rem)] max-w-7xl flex-col justify-between px-5 pt-6 pb-6 sm:px-8 lg:pt-8 lg:pb-8">
        <div className="grid flex-1 items-center gap-8 lg:grid-cols-12 lg:gap-8">
          {/* Left Editorial Pitch */}
          <div className="hero-stagger-group relative z-10 flex flex-col justify-center lg:col-span-6">
            <p className="hero-reveal mb-4 font-mono text-xs tracking-[0.14em] text-zinc-400">
              Aether Spatial · Acoustic Architecture
            </p>

            <h1 className="hero-reveal font-display text-[clamp(2.35rem,4.9vw,4.45rem)] font-bold leading-[1.03] tracking-[-0.03em] text-white [text-wrap:balance]">
              Sound Sculpted in{' '}
              <span className="bg-gradient-to-r from-amber-300 via-amber-500 to-zinc-200 bg-clip-text text-transparent">
                Three Dimensions
              </span>
            </h1>

            <p className="hero-reveal mt-5 max-w-xl text-base leading-relaxed text-zinc-300 sm:text-[17px]">
              Engineered around vapor-deposited 45mm pure beryllium drivers and a CNC-milled
              Grade 5 titanium chassis. Aether Spatial projects phase-coherent acoustics across a
              full 360° spherical stage at 4.2ms latency.
            </p>

            <div className="hero-reveal mt-7 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onExploreAcoustics}
                className="inline-flex min-h-[46px] items-center gap-2.5 rounded-full bg-white px-7 py-3 text-sm font-semibold text-zinc-950 transition-all duration-150 hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090b] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Explore Acoustics
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onOpenReserve}
                className="inline-flex min-h-[46px] items-center rounded-full border border-white/15 bg-white/[0.03] px-6 py-3 text-sm font-medium text-zinc-100 transition-colors duration-150 hover:border-amber-500/50 hover:bg-amber-500/10 hover:text-amber-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Pre-Order Batch 01 — $349
              </button>
            </div>
          </div>

          {/* Right Live 3D Soundwave Canvas */}
          <div className="hero-parallax relative lg:col-span-6">
            <div className="relative mx-auto h-[340px] sm:h-[420px] lg:h-[460px] w-full max-w-[520px] lg:max-w-none">
              {/* Precision circular outer reticle */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-4 rounded-full border border-white/[0.06]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-12 rounded-full border border-dashed border-amber-500/15"
              />

              <SoundwaveCanvas
                variant="hero"
                mode={mode}
                listener={listener}
                scrollVelocityRef={scrollVelocityRef}
                className="h-full w-full"
              />

              {/* Subtle precision scale captions anchored at edges */}
              <div className="pointer-events-none absolute bottom-1 left-4 right-4 flex items-center justify-between font-mono text-[11px] text-zinc-500">
                <span>Move pointer to tilt field</span>
                <span>Scroll to modulate wave velocity</span>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width Unboxed Tabular Acoustic Metrics Strip */}
        <div className="hero-reveal mt-6 border-t border-white/[0.08] pt-5">
          <div className="grid grid-cols-2 gap-y-5 gap-x-6 sm:grid-cols-4">
            <div>
              <p className="font-mono text-2xl font-semibold tracking-tight text-white tabular-nums">
                4.2 ms
              </p>
              <p className="mt-1 text-xs text-zinc-400">Ultra-Low Spatial Latency</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold tracking-tight text-amber-400 tabular-nums">
                360°
              </p>
              <p className="mt-1 text-xs text-zinc-400">Spherical Acoustic Field</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold tracking-tight text-white tabular-nums">
                45 mm
              </p>
              <p className="mt-1 text-xs text-zinc-400">Pure Beryllium Driver</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold tracking-tight text-zinc-200 tabular-nums">
                42 hrs
              </p>
              <p className="mt-1 text-xs text-zinc-400">Continuous Lossless Playback</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
