import React, { useEffect, useRef, useState } from 'react';
import {
  clampListenerPoint,
  ListenerPoint,
  project3DPoint,
  sampleWaveElevation,
  SPATIAL_MODES,
  SpatialModeId,
} from '../utils/acoustics';

interface SoundwaveCanvasProps {
  variant: 'hero' | 'simulator';
  mode: SpatialModeId;
  listener: ListenerPoint;
  onListenerChange?: (point: ListenerPoint) => void;
  scrollVelocityRef: React.MutableRefObject<number>;
  className?: string;
}

export const SoundwaveCanvas: React.FC<SoundwaveCanvasProps> = ({
  variant,
  mode,
  listener,
  onListenerChange,
  scrollVelocityRef,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDraggingRef = useRef(false);
  const [isDragging, setIsDragging] = useState(false);

  // Store latest props in refs so the RAF loop never restarts on state changes
  const modeRef = useRef<SpatialModeId>(mode);
  const listenerRef = useRef<ListenerPoint>(listener);
  const tiltTargetRef = useRef({ rx: variant === 'hero' ? 0.62 : 0.72, ry: variant === 'hero' ? -0.18 : 0 });
  const tiltCurrentRef = useRef({ rx: variant === 'hero' ? 0.62 : 0.72, ry: variant === 'hero' ? -0.18 : 0 });
  const visibleRef = useRef(true);
  const smoothScrollRef = useRef(0);

  modeRef.current = mode;
  listenerRef.current = listener;

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const nextWidth = Math.max(1, Math.floor(rect.width));
      const nextHeight = Math.max(1, Math.floor(rect.height));
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      if (nextWidth === width && nextHeight === height && nextDpr === dpr) return;
      width = nextWidth;
      height = nextHeight;
      dpr = nextDpr;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const io = new IntersectionObserver(
      (entries) => {
        visibleRef.current = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: '120px' }
    );
    io.observe(container);

    // Subtle pointer tilt for the Hero stage across the viewport
    const handleWindowMove = (e: PointerEvent) => {
      if (variant !== 'hero') return;
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      tiltTargetRef.current = {
        rx: 0.62 + ny * 0.22,
        ry: -0.18 + nx * 0.34,
      };
    };

    if (variant === 'hero') {
      window.addEventListener('pointermove', handleWindowMove, { passive: true });
    }

    let rafId = 0;
    let timeoutId = 0;
    let disposed = false;
    const startTime = performance.now();

    const scheduleNext = (drawMs: number) => {
      if (disposed) return;
      if (prefersReducedMotion) return;
      // On real GPUs drawMs is ~1-4ms (full 60fps). On CPU software renderers, yield briefly so compositor stays responsive.
      if (drawMs > 18) {
        timeoutId = window.setTimeout(() => {
          if (!disposed) rafId = requestAnimationFrame(draw);
        }, 45);
      } else {
        rafId = requestAnimationFrame(draw);
      }
    };

    const draw = (now: number) => {
      if (disposed) return;
      const frameStart = performance.now();

      if (!visibleRef.current || width === 0 || height === 0) {
        timeoutId = window.setTimeout(() => {
          if (!disposed) rafId = requestAnimationFrame(draw);
        }, 120);
        return;
      }

      const elapsed = prefersReducedMotion ? 1.4 : (now - startTime) * 0.001;
      const currentMode = SPATIAL_MODES[modeRef.current];
      const currentListener = listenerRef.current;

      // Smoothly decay scroll velocity impulse
      const rawVel = Math.min(Math.abs(scrollVelocityRef.current) * 0.04, 2.2);
      smoothScrollRef.current += (rawVel - smoothScrollRef.current) * 0.12;
      const scrollImpulse = smoothScrollRef.current;

      // Smoothly ease camera tilt
      tiltCurrentRef.current.rx += (tiltTargetRef.current.rx - tiltCurrentRef.current.rx) * 0.075;
      tiltCurrentRef.current.ry += (tiltTargetRef.current.ry - tiltCurrentRef.current.ry) * 0.075;

      const rotX = tiltCurrentRef.current.rx;
      const rotY = tiltCurrentRef.current.ry + (variant === 'hero' ? Math.sin(elapsed * 0.22) * 0.08 : 0);

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * (variant === 'hero' ? 0.52 : 0.51);
      const minDim = Math.min(width, height);
      const maxRadius = minDim * (variant === 'hero' ? 0.44 : 0.41);
      const fov = minDim * 0.92;

      const coreScale = (1 + scrollImpulse * 0.22 + Math.sin(elapsed * 2.2) * 0.04) * currentMode.coreIntensity;

      // Subtle architectural azimuth spokes on the 3D ground plane
      const spokeCount = 12;
      ctx.lineWidth = 1;
      for (let s = 0; s < spokeCount; s += 1) {
        const angle = (s / spokeCount) * Math.PI * 2;
        const inner = project3DPoint(
          Math.cos(angle) * maxRadius * 0.14,
          0,
          Math.sin(angle) * maxRadius * 0.14,
          rotX,
          rotY,
          fov,
          cx,
          cy
        );
        const outer = project3DPoint(
          Math.cos(angle) * maxRadius * 1.02,
          0,
          Math.sin(angle) * maxRadius * 1.02,
          rotX,
          rotY,
          fov,
          cx,
          cy
        );
        ctx.strokeStyle = s % 3 === 0 ? 'rgba(212, 212, 216, 0.14)' : 'rgba(212, 212, 216, 0.05)';
        ctx.beginPath();
        ctx.moveTo(inner.x, inner.y);
        ctx.lineTo(outer.x, outer.y);
        ctx.stroke();
      }

      // Concentric 3D-projected frequency wave rings
      const ringCount = variant === 'hero' ? currentMode.ringCount : Math.min(currentMode.ringCount, 16);
      const segments = 64;

      for (let r = ringCount; r >= 1; r -= 1) {
        const ringRatio = r / ringCount;
        const radius = maxRadius * (0.12 + ringRatio * 0.88);
        const isAmberRing =
          modeRef.current === 'sub-bass-pulse'
            ? r % 2 === 0 || r <= 5
            : modeRef.current === 'cinema-360'
              ? r % 3 === 0 || r <= 4
              : r <= 3 || r % 4 === 0;

        ctx.beginPath();
        let firstPoint = true;

        for (let i = 0; i <= segments; i += 1) {
          const angle = (i / segments) * Math.PI * 2;
          const elevation = sampleWaveElevation(
            ringRatio,
            angle,
            elapsed,
            modeRef.current,
            currentListener,
            scrollImpulse
          );

          const x3 = Math.cos(angle) * radius;
          const z3 = Math.sin(angle) * radius;
          const y3 = -elevation * (minDim / 520);

          const p = project3DPoint(x3, y3, z3, rotX, rotY, fov, cx, cy);
          if (firstPoint) {
            ctx.moveTo(p.x, p.y);
            firstPoint = false;
          } else {
            ctx.lineTo(p.x, p.y);
          }
        }

        const alphaBase = (1 - ringRatio * 0.6) * (0.62 + scrollImpulse * 0.18);
        const alpha = Math.max(0.1, Math.min(0.95, alphaBase));

        if (isAmberRing) {
          ctx.strokeStyle = `rgba(245, 158, 11, ${alpha.toFixed(3)})`;
          ctx.lineWidth = r <= 4 ? 1.9 : 1.25;
        } else {
          ctx.strokeStyle = `rgba(212, 212, 216, ${(alpha * 0.66).toFixed(3)})`;
          ctx.lineWidth = 1.0;
        }

        ctx.stroke();
      }

      // Orbiting harmonic acoustic nodes along active wave crests
      const particleCount = variant === 'hero' ? 20 : 16;
      for (let k = 0; k < particleCount; k += 1) {
        const ringRatio = 0.25 + ((k * 0.17) % 0.7);
        const angle = (k / particleCount) * Math.PI * 2 + elapsed * (0.28 + (k % 3) * 0.08);
        const radius = maxRadius * (0.12 + ringRatio * 0.88);
        const elevation = sampleWaveElevation(
          ringRatio,
          angle,
          elapsed,
          modeRef.current,
          currentListener,
          scrollImpulse
        );
        const p = project3DPoint(
          Math.cos(angle) * radius,
          -elevation * (minDim / 520),
          Math.sin(angle) * radius,
          rotX,
          rotY,
          fov,
          cx,
          cy
        );
        const dotRadius = Math.max(1.2, 2.3 * p.scale);
        ctx.fillStyle = k % 2 === 0 ? 'rgba(251, 191, 36, 0.88)' : 'rgba(244, 244, 245, 0.68)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, dotRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Central glowing acoustic core (45mm Beryllium transducer sphere)
      const coreCenter = project3DPoint(0, 0, 0, rotX, rotY, fov, cx, cy);
      const coreRadius = Math.max(12, minDim * 0.042) * coreScale;

      const coreGrad = ctx.createRadialGradient(
        coreCenter.x - coreRadius * 0.25,
        coreCenter.y - coreRadius * 0.25,
        1,
        coreCenter.x,
        coreCenter.y,
        coreRadius * 2.2
      );
      coreGrad.addColorStop(0, '#fffbeb');
      coreGrad.addColorStop(0.25, '#f59e0b');
      coreGrad.addColorStop(0.58, 'rgba(245, 158, 11, 0.34)');
      coreGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');

      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(coreCenter.x, coreCenter.y, coreRadius * 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Crisp inner metallic beryllium core ring
      ctx.strokeStyle = 'rgba(255, 251, 235, 0.9)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(coreCenter.x, coreCenter.y, coreRadius * 0.42, 0, Math.PI * 2);
      ctx.stroke();

      // Simulator Interactive Virtual Listener Node
      if (variant === 'simulator') {
        const lx3 = currentListener.x * maxRadius * 0.96;
        const lz3 = currentListener.y * maxRadius * 0.96;
        const listenerProj = project3DPoint(lx3, -8, lz3, rotX, rotY, fov, cx, cy);

        // Acoustic beam vector from core to listener
        const beamGrad = ctx.createLinearGradient(
          coreCenter.x,
          coreCenter.y,
          listenerProj.x,
          listenerProj.y
        );
        beamGrad.addColorStop(0, 'rgba(245, 158, 11, 0.65)');
        beamGrad.addColorStop(1, 'rgba(255, 255, 255, 0.85)');
        ctx.strokeStyle = beamGrad;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(coreCenter.x, coreCenter.y);
        ctx.lineTo(listenerProj.x, listenerProj.y);
        ctx.stroke();
        ctx.setLineDash([]);

        // Expanding phase rings around virtual listener
        const pulse = (elapsed * 0.8) % 1;
        ctx.strokeStyle = `rgba(245, 158, 11, ${(1 - pulse) * 0.65})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(listenerProj.x, listenerProj.y, 12 + pulse * 26, 0, Math.PI * 2);
        ctx.stroke();

        // Listener handle outer collar
        ctx.fillStyle = 'rgba(9, 9, 11, 0.92)';
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(listenerProj.x, listenerProj.y, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Listener binaural ear indicator ticks (L / R)
        ctx.fillStyle = '#fafafa';
        ctx.beginPath();
        ctx.arc(listenerProj.x, listenerProj.y, 4.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(250, 250, 250, 0.85)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(listenerProj.x, listenerProj.y, 18, -0.45, 0.45);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(listenerProj.x, listenerProj.y, 18, Math.PI - 0.45, Math.PI + 0.45);
        ctx.stroke();

        // Crisp label above listener node
        ctx.font = '500 10px "JetBrains Mono", monospace';
        ctx.fillStyle = '#fef3c7';
        ctx.textAlign = 'center';
        ctx.fillText('LISTENER', listenerProj.x, listenerProj.y - 24);
      }

      ctx.restore();

      const drawMs = performance.now() - frameStart;
      scheduleNext(drawMs);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(timeoutId);
      ro.disconnect();
      io.disconnect();
      if (variant === 'hero') {
        window.removeEventListener('pointermove', handleWindowMove);
      }
    };
  }, [variant, scrollVelocityRef]);

  const onListenerChangeRef = useRef(onListenerChange);
  onListenerChangeRef.current = onListenerChange;

  // Convert pointer position on simulator canvas to normalized listener coords [-0.9, 0.9]
  const updateListenerFromPointer = (clientX: number, clientY: number) => {
    const callback = onListenerChangeRef.current;
    if (variant !== 'simulator' || !callback || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.51;
    const minDim = Math.min(rect.width, rect.height);
    const maxRadius = minDim * 0.41;

    // Account for foreshortening of the tilted X plane (cos(rotX))
    const cosTilt = Math.max(0.45, Math.cos(tiltCurrentRef.current.rx));
    const normX = (clientX - cx) / (maxRadius * 0.92);
    const normY = (clientY - cy) / (maxRadius * 0.92 * cosTilt);

    const clamped = clampListenerPoint(normX, normY);
    callback(clamped);

    // Subtly tilt the 3D field toward the listener focus
    tiltTargetRef.current = {
      rx: 0.72 + clamped.y * 0.14,
      ry: clamped.x * 0.24,
    };
  };

  useEffect(() => {
    if (variant !== 'simulator') return;

    const handleWindowPointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current) return;
      updateListenerFromPointer(e.clientX, e.clientY);
    };

    const handleWindowPointerUp = () => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;
      setIsDragging(false);
    };

    window.addEventListener('pointermove', handleWindowPointerMove);
    window.addEventListener('pointerup', handleWindowPointerUp);
    window.addEventListener('pointercancel', handleWindowPointerUp);

    return () => {
      window.removeEventListener('pointermove', handleWindowPointerMove);
      window.removeEventListener('pointerup', handleWindowPointerUp);
      window.removeEventListener('pointercancel', handleWindowPointerUp);
    };
  }, [variant]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (variant !== 'simulator') return;
    isDraggingRef.current = true;
    setIsDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Synthetic pointer events without active capture id fall back to window listeners
    }
    updateListenerFromPointer(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (variant !== 'simulator') return;
    if (isDraggingRef.current) {
      updateListenerFromPointer(e.clientX, e.clientY);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    tiltTargetRef.current = {
      rx: 0.72 + ny * 0.12,
      ry: nx * 0.18,
    };
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (variant !== 'simulator') return;
    isDraggingRef.current = false;
    setIsDragging(false);
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore if pointer was not captured
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (variant !== 'simulator' || !onListenerChange) return;
    const step = 0.12;
    let dx = 0;
    let dy = 0;
    if (e.key === 'ArrowLeft') dx = -step;
    else if (e.key === 'ArrowRight') dx = step;
    else if (e.key === 'ArrowUp') dy = -step;
    else if (e.key === 'ArrowDown') dy = step;
    else return;

    e.preventDefault();
    onListenerChange(clampListenerPoint(listener.x + dx, listener.y + dy));
  };

  return (
    <div
      ref={containerRef}
      data-testid={variant === 'hero' ? 'hero-soundwave-canvas' : 'simulator-soundwave-canvas'}
      data-mode={mode}
      data-listener-x={listener.x.toFixed(2)}
      data-listener-y={listener.y.toFixed(2)}
      role={variant === 'simulator' ? 'slider' : undefined}
      tabIndex={variant === 'simulator' ? 0 : undefined}
      aria-label={
        variant === 'simulator'
          ? 'Interactive 3D spatial soundwave field. Drag or use arrow keys to position the virtual listener.'
          : undefined
      }
      aria-valuetext={
        variant === 'simulator'
          ? `Listener position X ${listener.x.toFixed(2)}, Y ${listener.y.toFixed(2)}`
          : undefined
      }
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onKeyDown={handleKeyDown}
      className={`relative select-none touch-none ${
        variant === 'simulator'
          ? isDragging
            ? 'cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/70'
            : 'cursor-grab focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/70'
          : ''
      } ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full"
        style={{
          background:
            mode === 'studio-flat'
              ? 'radial-gradient(circle at 50% 52%, rgba(245, 158, 11, 0.18) 0%, rgba(212, 212, 216, 0.04) 42%, transparent 70%)'
              : 'radial-gradient(circle at 50% 52%, rgba(245, 158, 11, 0.26) 0%, rgba(245, 158, 11, 0.07) 40%, transparent 70%)',
        }}
      />
      <canvas ref={canvasRef} className="relative z-10 block h-full w-full" aria-hidden="true" />
    </div>
  );
};
