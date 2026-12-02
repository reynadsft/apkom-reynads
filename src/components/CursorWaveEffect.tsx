import React, { useEffect, useRef } from 'react';

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  lineWidth: number;
  color: string;
}

interface TrailPoint {
  x: number;
  y: number;
  age: number;
}

export const CursorWaveEffect: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const ripples: Ripple[] = [];
    const trail: TrailPoint[] = [];
    let lastSpawnX = -999;
    let lastSpawnY = -999;
    let lastTime = 0;
    let colorToggle = false;

    const handlePointerMove = (e: PointerEvent) => {
      const x = e.clientX;
      const y = e.clientY;
      const now = performance.now();

      trail.push({ x, y, age: 0 });
      if (trail.length > 26) {
        trail.shift();
      }

      const dx = x - lastSpawnX;
      const dy = y - lastSpawnY;
      const distSq = dx * dx + dy * dy;

      if (distSq > 320 && now - lastTime > 28) {
        lastSpawnX = x;
        lastSpawnY = y;
        lastTime = now;
        colorToggle = !colorToggle;

        ripples.push({
          x,
          y,
          radius: 6,
          maxRadius: 68,
          alpha: 0.34,
          lineWidth: 2,
          color: colorToggle ? '23, 75, 250' : '184, 245, 0',
        });

        if (ripples.length > 40) {
          ripples.shift();
        }
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      const x = e.clientX;
      const y = e.clientY;

      ripples.push(
        {
          x,
          y,
          radius: 8,
          maxRadius: 110,
          alpha: 0.45,
          lineWidth: 2.4,
          color: '23, 75, 250',
        },
        {
          x,
          y,
          radius: 2,
          maxRadius: 78,
          alpha: 0.4,
          lineWidth: 2,
          color: '184, 245, 0',
        }
      );
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Draw smooth wave wake along recent cursor trajectory
      for (let i = trail.length - 1; i >= 0; i--) {
        trail[i].age += 1;
        if (trail[i].age > 22) {
          trail.splice(i, 1);
        }
      }

      if (trail.length > 2) {
        for (let i = 1; i < trail.length; i++) {
          const prev = trail[i - 1];
          const curr = trail[i];
          const life = Math.max(0, 1 - curr.age / 22);
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.strokeStyle = `rgba(23, 75, 250, ${(life * 0.22).toFixed(3)})`;
          ctx.lineWidth = Math.max(1, life * 4.5);
          ctx.lineCap = 'round';
          ctx.stroke();
        }
      }

      // Draw expanding concentric wave ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.radius += (r.maxRadius - r.radius) * 0.08 + 0.9;
        const progress = r.radius / r.maxRadius;
        const currentAlpha = r.alpha * (1 - progress);

        if (progress >= 1 || currentAlpha <= 0.01) {
          ripples.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${r.color}, ${currentAlpha.toFixed(3)})`;
        ctx.lineWidth = Math.max(0.75, r.lineWidth * (1 - progress * 0.6));
        ctx.stroke();
      }

      animationFrameId = window.requestAnimationFrame(render);
    };

    animationFrameId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-40"
    />
  );
};
