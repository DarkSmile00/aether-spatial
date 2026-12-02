import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ListenerPoint, SpatialModeId } from './utils/acoustics';
import { ConfirmedReservation, HardwareFinishId } from './utils/reservation';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AcousticSimulator } from './components/AcousticSimulator';
import { EngineeringBreakdown } from './components/EngineeringBreakdown';
import { FinishSwitcher } from './components/FinishSwitcher';
import { SpecsAndFooter } from './components/SpecsAndFooter';
import { ReservationModal } from './components/ReservationModal';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const scrollVelocityRef = useRef<number>(0);

  const [spatialMode, setSpatialMode] = useState<SpatialModeId>('cinema-360');
  const [listenerPoint, setListenerPoint] = useState<ListenerPoint>({ x: 0, y: 0 });
  const [selectedFinish, setSelectedFinish] = useState<HardwareFinishId>('obsidian-carbon');
  const [isReserveOpen, setIsReserveOpen] = useState(false);
  const [reservation, setReservation] = useState<ConfirmedReservation | null>(null);

  // Wire up Lenis Smooth Scroll synced cleanly with GSAP ScrollTrigger
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const lenis = new Lenis({
      duration: prefersReducedMotion ? 0.01 : 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: !prefersReducedMotion,
      touchMultiplier: 1.5,
    });

    lenisRef.current = lenis;

    lenis.on('scroll', (instance: Lenis) => {
      scrollVelocityRef.current = instance.velocity ?? 0;
      ScrollTrigger.update();
    });

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    // Monotonic GSAP ScrollTrigger reveals & parallax depth (never hide or flicker once revealed)
    const ctx = gsap.context(() => {
      if (prefersReducedMotion) return;

      // Subtle hero entrance
      gsap.from('.hero-reveal', {
        y: 22,
        opacity: 0,
        duration: 0.72,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      // Monotonic section reveals: stay visible permanently once revealed
      const revealEls = gsap.utils.toArray<HTMLElement>('.gsap-reveal');
      revealEls.forEach((el) => {
        gsap.fromTo(
          el,
          { y: 26, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.72,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 92%',
              once: true,
              fastScrollEnd: true,
            },
          }
        );
      });

      // Staggered Engineering Breakdown cards (monotonic, permanent visibility)
      const cards = gsap.utils.toArray<HTMLElement>('.engineering-card');
      if (cards.length > 0) {
        gsap.fromTo(
          cards,
          { y: 32, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.12,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: '[data-testid="engineering-grid"]',
              start: 'top 90%',
              once: true,
              fastScrollEnd: true,
            },
          }
        );
      }

      // Subtle parallax depth on Hero 3D wave container (compositor-only yPercent)
      gsap.to('.hero-parallax', {
        yPercent: -6,
        ease: 'none',
        scrollTrigger: {
          trigger: '#overview',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, rootRef);

    // Refresh triggers after web fonts / layout stabilize
    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 250);

    return () => {
      window.clearTimeout(refreshTimer);
      ctx.revert();
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Pause Lenis background scroll while modal is open
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (isReserveOpen) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [isReserveOpen]);

  const handleNavigate = useCallback((targetId: string) => {
    const targetEl = document.getElementById(targetId);
    if (!targetEl) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetEl, { offset: -64, duration: 1.1 });
    } else {
      targetEl.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleReserveFromFinish = useCallback((finishId: HardwareFinishId) => {
    setSelectedFinish(finishId);
    setIsReserveOpen(true);
  }, []);

  return (
    <div ref={rootRef} className="min-h-screen bg-[#09090b] text-zinc-100">
      <Navbar
        onNavigate={handleNavigate}
        onOpenReserve={() => setIsReserveOpen(true)}
        reservation={reservation}
      />

      <main>
        <HeroSection
          mode={spatialMode}
          listener={listenerPoint}
          scrollVelocityRef={scrollVelocityRef}
          onExploreAcoustics={() => handleNavigate('acoustics')}
          onOpenReserve={() => setIsReserveOpen(true)}
        />

        <AcousticSimulator
          mode={spatialMode}
          onModeChange={setSpatialMode}
          listener={listenerPoint}
          onListenerChange={setListenerPoint}
          scrollVelocityRef={scrollVelocityRef}
        />

        <EngineeringBreakdown />

        <FinishSwitcher
          selectedFinish={selectedFinish}
          onSelectFinish={setSelectedFinish}
          onReserveFinish={handleReserveFromFinish}
        />

        <SpecsAndFooter
          selectedFinish={selectedFinish}
          onOpenReserve={() => setIsReserveOpen(true)}
          onNavigate={handleNavigate}
        />
      </main>

      <ReservationModal
        isOpen={isReserveOpen}
        initialFinish={selectedFinish}
        existingReservation={reservation}
        onClose={() => setIsReserveOpen(false)}
        onCompleteReservation={(confirmed) => setReservation(confirmed)}
        onSelectFinish={setSelectedFinish}
      />
    </div>
  );
}
