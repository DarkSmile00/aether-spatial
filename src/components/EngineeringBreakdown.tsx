import React from 'react';

interface EngineeringItem {
  number: string;
  title: string;
  headlineStat: string;
  secondaryStat: string;
  description: string;
  schematic: React.ReactNode;
}

const ENGINEERING_ITEMS: EngineeringItem[] = [
  {
    number: '01.',
    title: 'Beryllium Drivers',
    headlineStat: '45 mm · 5 Hz – 48 kHz',
    secondaryStat: '0.08% THD @ 1 kHz',
    description:
      'Vapor-deposited pure beryllium domes deliver 4× the acoustic stiffness of titanium at a fraction of the moving mass, eliminating modal breakup across the entire audible spectrum.',
    schematic: (
      <svg
        viewBox="0 0 220 120"
        className="h-28 w-full"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="beCore" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.65" />
            <stop offset="55%" stopColor="#f59e0b" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#09090b" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="110" cy="60" r="48" fill="url(#beCore)" />
        <circle cx="110" cy="60" r="46" stroke="rgba(212,212,216,0.22)" strokeWidth="1" />
        <circle cx="110" cy="60" r="35" stroke="rgba(245,158,11,0.55)" strokeWidth="1.25" strokeDasharray="3 3" />
        <circle cx="110" cy="60" r="24" stroke="rgba(244,244,245,0.68)" strokeWidth="1.4" />
        <circle cx="110" cy="60" r="11" fill="rgba(245,158,11,0.25)" stroke="#f59e0b" strokeWidth="1.5" />
        <line x1="24" y1="60" x2="54" y2="60" stroke="rgba(212,212,216,0.3)" strokeWidth="1" />
        <line x1="166" y1="60" x2="196" y2="60" stroke="rgba(212,212,216,0.3)" strokeWidth="1" />
        <path d="M56 32 C74 16, 146 16, 164 32" stroke="rgba(245,158,11,0.4)" strokeWidth="1" />
        <path d="M56 88 C74 104, 146 104, 164 88" stroke="rgba(245,158,11,0.4)" strokeWidth="1" />
      </svg>
    ),
  },
  {
    number: '02.',
    title: 'Dual-Beamforming Mics',
    headlineStat: '6-Mic Array · 48 dB ANC',
    secondaryStat: '32 kHz Voice Isolation',
    description:
      'Six phase-matched MEMS capsules pair with acoustic wind tunnels to triangulate vocal transients while subtracting ambient room rumble in under 80 microseconds.',
    schematic: (
      <svg
        viewBox="0 0 220 120"
        className="h-28 w-full"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M34 60 Q110 10 186 60 Q110 110 34 60 Z"
          stroke="rgba(245,158,11,0.45)"
          strokeWidth="1.2"
          fill="rgba(245,158,11,0.05)"
        />
        <path
          d="M54 60 Q110 26 166 60 Q110 94 54 60 Z"
          stroke="rgba(212,212,216,0.35)"
          strokeWidth="1"
        />
        <line x1="20" y1="60" x2="200" y2="60" stroke="rgba(212,212,216,0.18)" strokeWidth="1" strokeDasharray="2 4" />
        {[48, 84, 110, 136, 172].map((cx, i) => (
          <g key={cx}>
            <circle
              cx={cx}
              cy={60}
              r={i === 2 ? 5.5 : 3.5}
              fill={i === 2 ? '#f59e0b' : '#e4e4e7'}
            />
            <circle
              cx={cx}
              cy={60}
              r={i === 2 ? 12 : 8}
              stroke={i === 2 ? 'rgba(245,158,11,0.6)' : 'rgba(212,212,216,0.22)'}
              strokeWidth="1"
            />
          </g>
        ))}
      </svg>
    ),
  },
  {
    number: '03.',
    title: '42-Hour Battery',
    headlineStat: '42 hrs Continuous · USB-C',
    secondaryStat: '10 min Charge → 6 hrs',
    description:
      'Dual symmetrical high-density lithium-polymer cells balance weight evenly across both acoustic cups, sustaining lossless spatial playback through long-haul flights and mastering sessions.',
    schematic: (
      <svg
        viewBox="0 0 220 120"
        className="h-28 w-full"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="34"
          y="32"
          width="144"
          height="56"
          rx="8"
          stroke="rgba(212,212,216,0.32)"
          strokeWidth="1.25"
          fill="rgba(255,255,255,0.02)"
        />
        <rect x="178" y="48" width="8" height="24" rx="2" fill="rgba(212,212,216,0.35)" />
        {[46, 74, 102, 130].map((x, idx) => (
          <rect
            key={x}
            x={x}
            y="42"
            width="22"
            height="36"
            rx="3"
            fill={idx < 3 ? 'rgba(245,158,11,0.32)' : 'rgba(245,158,11,0.75)'}
            stroke={idx < 3 ? 'rgba(245,158,11,0.5)' : '#fbbf24'}
            strokeWidth="1"
          />
        ))}
        <path
          d="M158 60 L166 47 L164 58 L172 58 L164 73 L166 62 Z"
          fill="#fef3c7"
        />
      </svg>
    ),
  },
  {
    number: '04.',
    title: 'CNC Titanium Frame',
    headlineStat: 'Grade 5 Ti · 284 g Mass',
    secondaryStat: '14 µm Brushed Tolerance',
    description:
      'Machined from a single solid billet of aerospace Ti-6Al-4V titanium and hand-brushed along the load arc, combining featherweight clamping equilibrium with heirloom structural rigidity.',
    schematic: (
      <svg
        viewBox="0 0 220 120"
        className="h-28 w-full"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M42 92 C42 36, 178 36, 178 92"
          stroke="rgba(244,244,245,0.75)"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <path
          d="M52 92 C52 46, 168 46, 168 92"
          stroke="rgba(245,158,11,0.55)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeDasharray="4 4"
        />
        <rect x="34" y="84" width="16" height="22" rx="4" stroke="#e4e4e7" strokeWidth="1.25" fill="rgba(245,158,11,0.18)" />
        <rect x="170" y="84" width="16" height="22" rx="4" stroke="#e4e4e7" strokeWidth="1.25" fill="rgba(245,158,11,0.18)" />
        <line x1="110" y1="20" x2="110" y2="38" stroke="rgba(245,158,11,0.6)" strokeWidth="1" />
        <circle cx="110" cy="40" r="3" fill="#f59e0b" />
      </svg>
    ),
  },
];

export const EngineeringBreakdown: React.FC = () => {
  return (
    <section
      id="engineering"
      className="relative border-b border-white/[0.07] bg-[#09090b] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="gsap-reveal max-w-2xl">
          <p className="font-mono text-xs tracking-[0.14em] text-amber-400">
            02. Precision Engineering
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[2.75rem] lg:leading-[1.08] [text-wrap:balance]">
            Four acoustic subsystems milled to micron tolerances
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
            Every mechanical and electro-acoustic layer inside Aether Spatial is designed in-house
            to minimize resonance, extend battery endurance, and keep phase alignment locked.
          </p>
        </div>

        {/* Staggered 4-Card Architectural Grid */}
        <div
          data-testid="engineering-grid"
          className="mt-12 grid gap-6 md:grid-cols-2 md:pb-8"
        >
          {ENGINEERING_ITEMS.map((item, index) => (
            <article
              key={item.title}
              data-testid={`engineering-card-${index + 1}`}
              className={`engineering-card titanium-glass group relative flex flex-col justify-between rounded-2xl p-6 sm:p-8 transition-[border-color,transform] duration-200 hover:border-amber-500/35 ${
                index % 2 === 1 ? 'md:translate-y-6' : ''
              }`}
            >
              <div>
                <div className="flex items-baseline justify-between gap-4 border-b border-white/[0.07] pb-4">
                  <h3 className="font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
                    <span className="mr-2 font-mono text-sm font-medium text-amber-400">
                      {item.number}
                    </span>{' '}
                    {item.title}
                  </h3>
                </div>

                {/* Inline SVG Technical Schematic */}
                <div className="my-5 flex items-center justify-center rounded-xl border border-white/[0.06] bg-[#0c0c0f]/80 px-4 py-3">
                  {item.schematic}
                </div>

                <p className="text-sm leading-relaxed text-zinc-300 sm:text-[15px]">
                  {item.description}
                </p>
              </div>

              {/* Clean Unboxed Tabular Spec Footer */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] pt-4 font-mono text-xs tabular-nums">
                <span className="font-semibold text-amber-400">{item.headlineStat}</span>
                <span className="text-zinc-400">{item.secondaryStat}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
