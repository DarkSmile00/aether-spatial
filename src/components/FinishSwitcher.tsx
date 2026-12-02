import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  HARDWARE_FINISH_LIST,
  HARDWARE_FINISHES,
  HardwareFinishId,
} from '../utils/reservation';

interface FinishSwitcherProps {
  selectedFinish: HardwareFinishId;
  onSelectFinish: (finishId: HardwareFinishId) => void;
  onReserveFinish: (finishId: HardwareFinishId) => void;
}

export const FinishSwitcher: React.FC<FinishSwitcherProps> = ({
  selectedFinish,
  onSelectFinish,
  onReserveFinish,
}) => {
  const finish = HARDWARE_FINISHES[selectedFinish];
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    setTilt({ rx: -ny * 5, ry: nx * 7 });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  return (
    <section
      id="finishes"
      className="relative border-b border-white/[0.07] bg-[#09090b] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="gsap-reveal flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-xs tracking-[0.14em] text-amber-400">
              03. Surface & Metallurgy
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[2.75rem] lg:leading-[1.08] [text-wrap:balance]">
              Three bespoke architectural finishes
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
              Select a finish to inspect chassis coatings, acoustic mesh metallurgy, and studio
              surface light response.
            </p>
          </div>

          {/* Interactive Finish Switcher Controls */}
          <div
            role="radiogroup"
            aria-label="Hardware finishes"
            className="inline-flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-[#111114] p-1.5"
          >
            {HARDWARE_FINISH_LIST.map((item) => {
              const isSelected = item.id === selectedFinish;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => onSelectFinish(item.id)}
                  className={`inline-flex min-h-[42px] items-center gap-2.5 rounded-lg px-4 py-2 text-xs sm:text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-white/[0.11] text-white border border-white/20'
                      : 'border border-transparent text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-3.5 w-3.5 rounded-full border border-white/25 shrink-0"
                    style={{ background: item.swatchGradient }}
                  />
                  {item.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Hardware Visual Showcase + Finish Notes */}
        <div className="gsap-reveal mt-10 grid items-stretch gap-6 lg:grid-cols-12">
          {/* Studio Hardware Visual Showcase (Pure Inline SVG + CSS Lighting) */}
          <div
            data-testid="hardware-showcase"
            data-finish={finish.id}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            className="hardware-parallax titanium-glass relative flex min-h-[380px] sm:min-h-[460px] flex-col items-center justify-center overflow-hidden rounded-2xl p-6 sm:p-10 lg:col-span-7"
          >
            {/* Dynamic Studio Accent Glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-all duration-500"
              style={{
                background: `radial-gradient(circle at 50% 48%, ${finish.glowRgba} 0%, rgba(9, 9, 11, 0) 68%)`,
              }}
            />

            {/* Precision Architectural Grid Backdrop */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-25"
              style={{
                backgroundImage:
                  'linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)',
                backgroundSize: '36px 36px',
              }}
            />

            {/* Top-left Finish Code Metadata */}
            <div className="relative z-10 flex w-full items-center justify-between font-mono text-xs text-zinc-400">
              <span>{finish.code}</span>
              <span className="tabular-nums">{finish.weightGrams} g</span>
            </div>

            {/* Sculpted Spatial Headphone Vector Studio Render */}
            <div
              className="relative z-10 my-4 flex w-full max-w-[440px] items-center justify-center transition-transform duration-200 ease-out"
              style={{
                transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              }}
            >
              <svg
                viewBox="0 0 460 400"
                className="h-auto w-full drop-shadow-[0_28px_42px_rgba(0,0,0,0.75)]"
                role="img"
                aria-label={`Aether Spatial headphones rendered in ${finish.name} finish`}
              >
                <defs>
                  <linearGradient id={`band-${finish.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor={finish.bandMetalStart} />
                    <stop offset="48%" stopColor={finish.bandMetalMid} />
                    <stop offset="100%" stopColor={finish.bandMetalEnd} />
                  </linearGradient>
                  <linearGradient id={`cup-${finish.id}`} x1="15%" y1="0%" x2="85%" y2="100%">
                    <stop offset="0%" stopColor={finish.shellPrimary} />
                    <stop offset="60%" stopColor={finish.shellSecondary} />
                    <stop offset="100%" stopColor="#070709" />
                  </linearGradient>
                  <radialGradient id={`coreGlow-${finish.id}`} cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor={finish.ringHighlight} stopOpacity="0.95" />
                    <stop offset="55%" stopColor={finish.ringHighlight} stopOpacity="0.22" />
                    <stop offset="100%" stopColor={finish.ringHighlight} stopOpacity="0" />
                  </radialGradient>
                  <linearGradient id="pedestalShadow" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="rgba(255,255,255,0)" />
                    <stop offset="50%" stopColor={finish.accentHex} stopOpacity="0.35" />
                    <stop offset="100%" stopColor="rgba(255,255,255,0)" />
                  </linearGradient>
                </defs>

                {/* Acoustic Horizon Pedestal Reflection */}
                <ellipse cx="230" cy="364" rx="156" ry="14" fill="rgba(0,0,0,0.65)" />
                <line x1="88" y1="364" x2="372" y2="364" stroke="url(#pedestalShadow)" strokeWidth="1.2" />

                {/* Subtle Acoustic Projection Halo Behind Hardware */}
                <circle
                  cx="230"
                  cy="210"
                  r="142"
                  fill="none"
                  stroke={finish.accentHex}
                  strokeOpacity="0.16"
                  strokeWidth="1"
                  strokeDasharray="4 6"
                />
                <circle
                  cx="230"
                  cy="210"
                  r="168"
                  fill="none"
                  stroke="rgba(255,255,255,0.06)"
                  strokeWidth="1"
                />

                {/* CNC Grade 5 Titanium Outer Headband Arc */}
                <path
                  d="M92 222 C92 78, 368 78, 368 222"
                  fill="none"
                  stroke={`url(#band-${finish.id})`}
                  strokeWidth="22"
                  strokeLinecap="round"
                />
                {/* Specular Top Edge Highlight on Headband */}
                <path
                  d="M104 205 C112 94, 348 94, 356 205"
                  fill="none"
                  stroke="rgba(255,255,255,0.34)"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                {/* Inner Breathable Headband Cushion */}
                <path
                  d="M126 154 C162 112, 298 112, 334 154"
                  fill="none"
                  stroke={finish.cushionColor}
                  strokeWidth="12"
                  strokeLinecap="round"
                />

                {/* Articulated CNC Yoke Stems (Left & Right) */}
                <rect
                  x="83"
                  y="196"
                  width="18"
                  height="52"
                  rx="6"
                  fill={`url(#band-${finish.id})`}
                  stroke="rgba(255,255,255,0.18)"
                  strokeWidth="1"
                />
                <rect
                  x="359"
                  y="196"
                  width="18"
                  height="52"
                  rx="6"
                  fill={`url(#band-${finish.id})`}
                  stroke="rgba(255,255,255,0.18)"
                  strokeWidth="1"
                />

                {/* Left Ear Cushion (Memory Foam Acoustic Seal) */}
                <rect
                  x="114"
                  y="214"
                  width="46"
                  height="126"
                  rx="23"
                  fill={finish.cushionColor}
                  stroke="rgba(255,255,255,0.09)"
                  strokeWidth="1.2"
                />
                {/* Left Sculpted Earcup Shell */}
                <rect
                  x="64"
                  y="220"
                  width="64"
                  height="114"
                  rx="30"
                  fill={`url(#cup-${finish.id})`}
                  stroke="rgba(255,255,255,0.22)"
                  strokeWidth="1.4"
                />
                {/* Left Beryllium Acoustic Aperture & Accent Ring */}
                <ellipse
                  cx="92"
                  cy="277"
                  rx="18"
                  ry="36"
                  fill="none"
                  stroke={finish.ringHighlight}
                  strokeWidth="1.8"
                  strokeOpacity="0.9"
                />
                <ellipse
                  cx="92"
                  cy="277"
                  rx="11"
                  ry="23"
                  fill={`url(#coreGlow-${finish.id})`}
                />
                {/* Micro-etched Grille Lines (Left) */}
                {[261, 269, 277, 285, 293].map((y) => (
                  <line
                    key={`lg-${y}`}
                    x1="84"
                    y1={y}
                    x2="100"
                    y2={y}
                    stroke="rgba(255,255,255,0.28)"
                    strokeWidth="1"
                  />
                ))}

                {/* Right Ear Cushion (Memory Foam Acoustic Seal) */}
                <rect
                  x="300"
                  y="214"
                  width="46"
                  height="126"
                  rx="23"
                  fill={finish.cushionColor}
                  stroke="rgba(255,255,255,0.09)"
                  strokeWidth="1.2"
                />
                {/* Right Sculpted Earcup Shell */}
                <rect
                  x="332"
                  y="220"
                  width="64"
                  height="114"
                  rx="30"
                  fill={`url(#cup-${finish.id})`}
                  stroke="rgba(255,255,255,0.22)"
                  strokeWidth="1.4"
                />
                {/* Right Beryllium Acoustic Aperture & Accent Ring */}
                <ellipse
                  cx="368"
                  cy="277"
                  rx="18"
                  ry="36"
                  fill="none"
                  stroke={finish.ringHighlight}
                  strokeWidth="1.8"
                  strokeOpacity="0.9"
                />
                <ellipse
                  cx="368"
                  cy="277"
                  rx="11"
                  ry="23"
                  fill={`url(#coreGlow-${finish.id})`}
                />
                {/* Micro-etched Grille Lines (Right) */}
                {[261, 269, 277, 285, 293].map((y) => (
                  <line
                    key={`rg-${y}`}
                    x1="360"
                    y1={y}
                    x2="376"
                    y2={y}
                    stroke="rgba(255,255,255,0.28)"
                    strokeWidth="1"
                  />
                ))}

                {/* Knurled Spatial Crown Dial on Right Cup */}
                <rect
                  x="394"
                  y="246"
                  width="11"
                  height="26"
                  rx="3.5"
                  fill={`url(#band-${finish.id})`}
                  stroke={finish.ringHighlight}
                  strokeWidth="1"
                />
                {[251, 255, 259, 263, 267].map((y) => (
                  <line
                    key={`dial-${y}`}
                    x1="395"
                    y1={y}
                    x2="404"
                    y2={y}
                    stroke="rgba(9,9,11,0.55)"
                    strokeWidth="1"
                  />
                ))}

                {/* Spatial Soundwave Projection Arcs Between Cups */}
                <path
                  d="M174 252 Q230 228 286 252"
                  fill="none"
                  stroke={finish.ringHighlight}
                  strokeOpacity="0.52"
                  strokeWidth="1.4"
                />
                <path
                  d="M168 277 Q230 250 292 277"
                  fill="none"
                  stroke={finish.ringHighlight}
                  strokeOpacity="0.72"
                  strokeWidth="1.6"
                />
                <path
                  d="M174 302 Q230 278 286 302"
                  fill="none"
                  stroke={finish.ringHighlight}
                  strokeOpacity="0.42"
                  strokeWidth="1.3"
                />
              </svg>
            </div>

            {/* Bottom Finish Caption */}
            <div className="relative z-10 flex w-full items-center justify-between border-t border-white/[0.07] pt-3 font-mono text-xs text-zinc-400">
              <span>{finish.name} Edition</span>
              <span>{finish.shippingBatch}</span>
            </div>
          </div>

          {/* Right Finish Details & Direct Reserve Panel */}
          <div className="titanium-glass flex flex-col justify-between rounded-2xl p-6 sm:p-8 lg:col-span-5">
            <div>
              <p className="font-mono text-xs text-zinc-400">{finish.code}</p>
              <h3
                data-testid="active-finish-title"
                className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl"
              >
                {finish.name}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                {finish.tagline}
              </p>

              <dl className="mt-7 space-y-5 border-t border-white/[0.08] pt-6 text-sm">
                <div>
                  <dt className="font-mono text-[11px] text-zinc-500">Surface Treatment</dt>
                  <dd className="mt-1 text-zinc-200">{finish.surfaceTreatment}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] text-zinc-500">Chassis Architecture</dt>
                  <dd className="mt-1 text-zinc-200">{finish.chassisMaterial}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] text-zinc-500">Acoustic Grille</dt>
                  <dd className="mt-1 text-zinc-200">{finish.acousticGrille}</dd>
                </div>
                <div className="flex items-center justify-between border-t border-white/[0.08] pt-5">
                  <div>
                    <dt className="font-mono text-[11px] text-zinc-500">Total Mass</dt>
                    <dd className="mt-1 font-mono text-base font-semibold text-white tabular-nums">
                      {finish.weightGrams} g
                    </dd>
                  </div>
                  <div className="text-right">
                    <dt className="font-mono text-[11px] text-zinc-500">Launch Price</dt>
                    <dd className="mt-1 font-mono text-base font-semibold text-amber-400 tabular-nums">
                      ${finish.priceUsd} USD
                    </dd>
                  </div>
                </div>
              </dl>
            </div>

            <div className="mt-8">
              <button
                type="button"
                onClick={() => onReserveFinish(finish.id)}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-amber-500 px-6 py-3 text-sm font-semibold text-zinc-950 transition-all duration-150 hover:bg-amber-400 hover:shadow-[0_0_24px_rgba(245,158,11,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090b] cursor-pointer"
              >
                Reserve {finish.name} — ${finish.priceUsd}
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <p className="mt-3 text-center text-xs text-zinc-500">
                Includes woven USB-C lossless cable, milled travel case, and 3-year acoustic warranty.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
