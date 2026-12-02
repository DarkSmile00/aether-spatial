import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { HARDWARE_FINISHES, HardwareFinishId } from '../utils/reservation';

interface SpecsAndFooterProps {
  selectedFinish: HardwareFinishId;
  onOpenReserve: () => void;
  onNavigate: (targetId: string) => void;
}

interface SpecCategory {
  title: string;
  rows: Array<{ label: string; value: string }>;
}

const SPEC_CATEGORIES: SpecCategory[] = [
  {
    title: 'Acoustic Architecture',
    rows: [
      { label: 'Transducer', value: '45mm Vapor-Deposited Pure Beryllium' },
      { label: 'Frequency Response', value: '5 Hz – 48,000 Hz (-3 dB)' },
      { label: 'Total Harmonic Distortion', value: '< 0.08% @ 1 kHz / 100 dB SPL' },
      { label: 'Acoustic Impedance', value: '32 Ω (Passive USB-C / 3.5mm)' },
      { label: 'Spatial Field Projection', value: '360° Dynamic HRTF + 6-Axis IMU' },
    ],
  },
  {
    title: 'DSP, Microphones & Connectivity',
    rows: [
      { label: 'Spatial Pipeline Latency', value: '4.2 ms Ultra-Low Wireless Link' },
      { label: 'Active Noise Cancellation', value: 'Hybrid Adaptive up to 48 dB' },
      { label: 'Microphone Array', value: '6× Dual-Beamforming MEMS Capsules' },
      { label: 'Wireless Codecs', value: 'Bluetooth 5.4 · LC3plus · LDAC · AptX Lossless' },
      { label: 'Wired Digital Audio', value: 'USB-C 32-bit / 384 kHz DAC Mode' },
    ],
  },
  {
    title: 'Battery & Thermal Power',
    rows: [
      { label: 'Continuous Playback (ANC On)', value: '42 Hours Lossless Spatial' },
      { label: 'Continuous Playback (ANC Off)', value: '56 Hours Studio Flat' },
      { label: 'Rapid USB-C PD Charge', value: '10 Minutes → 6 Hours Playback' },
      { label: 'Full Charge Cycle', value: '68 Minutes (0% to 100%)' },
      { label: 'Cell Topology', value: 'Dual-Cup Balanced Lithium-Polymer' },
    ],
  },
  {
    title: 'Chassis & Physical Dimensions',
    rows: [
      { label: 'Structural Frame', value: 'CNC Billet Grade 5 Titanium (Ti-6Al-4V)' },
      { label: 'Surface Tolerance', value: '14 µm Brushed · 2.4 µm DLC Coat' },
      { label: 'Ear Cushions', value: 'Magnetic Acoustic Memory Foam + Lambskin' },
      { label: 'Mass (Obsidian / Titanium)', value: '284 g / 289 g' },
      { label: 'Ingress Protection', value: 'IPX4 Acoustic Mesh Weather Seal' },
    ],
  },
];

export const SpecsAndFooter: React.FC<SpecsAndFooterProps> = ({
  selectedFinish,
  onOpenReserve,
  onNavigate,
}) => {
  const activeFinish = HARDWARE_FINISHES[selectedFinish];

  return (
    <>
      <section
        id="specs"
        className="relative border-b border-white/[0.07] bg-[#09090b] py-20 sm:py-28"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="gsap-reveal max-w-2xl">
            <p className="font-mono text-xs tracking-[0.14em] text-amber-400">
              04. Technical Specifications
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[2.75rem] lg:leading-[1.08] [text-wrap:balance]">
              Measured acoustic benchmarks
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
              Verified inside anechoic reference chambers across all three production finishes.
            </p>
          </div>

          {/* Clean Tabular Spec Sheet Grid */}
          <div className="gsap-reveal mt-12 grid gap-x-12 gap-y-12 lg:grid-cols-2">
            {SPEC_CATEGORIES.map((category) => (
              <div key={category.title}>
                <h3 className="border-b border-white/15 pb-3 font-display text-lg font-bold text-white">
                  {category.title}
                </h3>
                <dl className="divide-y divide-white/[0.07]">
                  {category.rows.map((row) => (
                    <div
                      key={row.label}
                      className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-12 sm:items-baseline sm:gap-4"
                    >
                      <dt className="text-xs sm:text-sm text-zinc-400 sm:col-span-5">
                        {row.label}
                      </dt>
                      <dd className="font-mono text-xs sm:text-[13px] font-medium text-zinc-100 tabular-nums sm:col-span-7 sm:text-right">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>

          {/* Bold Closing CTA Banner */}
          <div className="gsap-reveal titanium-glass relative mt-20 overflow-hidden rounded-2xl p-8 sm:p-12 lg:p-14">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_80%_at_88%_50%,rgba(245,158,11,0.16),transparent_70%)]"
            />
            <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <p className="font-mono text-xs text-amber-400">
                  Batch 01 Allocation · {activeFinish.name} Selected
                </p>
                <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
                  Reserve Aether Spatial for the first numbered production run
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-zinc-300 sm:text-base">
                  Priority fulfillment for early reservations with refundable deposit protection,
                  30-day studio audition, and complimentary global express shipping.
                </p>
              </div>

              <div className="flex flex-col items-start gap-2 sm:items-end shrink-0">
                <button
                  type="button"
                  onClick={onOpenReserve}
                  className="inline-flex min-h-[52px] items-center gap-2.5 rounded-full bg-amber-500 px-8 py-3.5 text-sm font-semibold text-zinc-950 transition-all duration-150 hover:bg-amber-400 hover:shadow-[0_0_28px_rgba(245,158,11,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090b] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Reserve — $349
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="font-mono text-xs text-zinc-400 tabular-nums">
                  {activeFinish.shippingBatch}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Minimalist Quiet Footer */}
      <footer className="bg-[#09090b] py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 sm:flex-row sm:items-center sm:px-8">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-4">
            <span className="font-display text-base font-extrabold tracking-[0.22em] text-white">
              AETHER
            </span>
            <span className="text-xs text-zinc-500">
              Sound Sculpted in Three Dimensions
            </span>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6 text-xs text-zinc-400">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'acoustics', label: '3D Acoustics' },
              { id: 'finishes', label: 'Finishes' },
              { id: 'specs', label: 'Specs' },
            ].map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.id);
                }}
                className="transition-colors hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <p className="font-mono text-xs text-zinc-500">
            © 2026 Aether Acoustics Inc.
          </p>
        </div>
      </footer>
    </>
  );
};
