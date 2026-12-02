import React, { useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { ConfirmedReservation } from '../utils/reservation';

interface NavbarProps {
  onNavigate: (targetId: string) => void;
  onOpenReserve: () => void;
  reservation: ConfirmedReservation | null;
}

const NAV_LINKS = [
  { id: 'overview', label: 'Overview' },
  { id: 'acoustics', label: '3D Acoustics' },
  { id: 'finishes', label: 'Finishes' },
  { id: 'specs', label: 'Specs' },
];

export const Navbar: React.FC<NavbarProps> = ({
  onNavigate,
  onOpenReserve,
  reservation,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [magnetOffset, setMagnetOffset] = useState({ x: 0, y: 0 });
  const buttonRef = useRef<HTMLButtonElement | null>(null);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    onNavigate(id);
  };

  const handleMagneticMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== 'mouse' || !buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const relX = e.clientX - (rect.left + rect.width / 2);
    const relY = e.clientY - (rect.top + rect.height / 2);
    setMagnetOffset({
      x: Math.max(-7, Math.min(7, relX * 0.2)),
      y: Math.max(-5, Math.min(5, relY * 0.2)),
    });
  };

  const handleMagneticLeave = () => {
    setMagnetOffset({ x: 0, y: 0 });
  };

  const ctaLabel = reservation
    ? `Reserved (${reservation.quantity})`
    : 'Reserve — $349';

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/[0.08] bg-[#09090b]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 lg:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#overview"
          onClick={(e) => handleLinkClick(e, 'overview')}
          className="font-display text-lg font-extrabold tracking-[0.22em] text-white transition-colors hover:text-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/70 whitespace-nowrap shrink-0"
        >
          AETHER
        </a>

        {/* Zone 2: Clean single-line Anchor Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-400"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => handleLinkClick(e, link.id)}
              className="relative py-1 text-zinc-300 transition-colors duration-150 hover:text-white after:absolute after:bottom-0 after:left-0 after:h-[1px] after:w-0 after:bg-amber-500 after:transition-all after:duration-200 hover:after:w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/70 whitespace-nowrap shrink-0"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Magnetic Primary CTA + Mobile Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            ref={buttonRef}
            type="button"
            onClick={onOpenReserve}
            onPointerMove={handleMagneticMove}
            onPointerLeave={handleMagneticLeave}
            style={{
              transform: `translate3d(${magnetOffset.x}px, ${magnetOffset.y}px, 0)`,
            }}
            className="inline-flex min-h-[40px] items-center justify-center rounded-full bg-amber-500 px-5 py-2 text-xs sm:text-sm font-semibold text-zinc-950 transition-[background-color,transform,box-shadow] duration-150 ease-out hover:bg-amber-400 hover:shadow-[0_0_24px_rgba(245,158,11,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090b] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {ctaLabel}
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-zinc-300 transition-colors hover:border-white/20 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/70 md:hidden cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-white/[0.08] bg-[#09090b]/95 px-5 py-4 backdrop-blur-xl md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => handleLinkClick(e, link.id)}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-base font-medium text-zinc-200 transition-colors hover:bg-white/[0.06] hover:text-amber-400"
              >
                {link.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
};
