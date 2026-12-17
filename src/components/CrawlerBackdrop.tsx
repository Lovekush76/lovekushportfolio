import { useEffect, useRef } from 'react';

export type CrawlerMode = 'cruise' | 'overdrive' | 'stealth';
export type HudTheme = 'cyber' | 'matrix' | 'quantum';

interface CrawlerDot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  trail: Array<{ x: number; y: number }>;
  stepsLeft: number;
  turns: Array<{ x: number; y: number; life: number }>;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  color: string;
}

interface CrawlerBackdropProps {
  mode: CrawlerMode;
  theme: HudTheme;
}

const GRID_STEP = 44;

const THEME_COLORS: Record<HudTheme, string[]> = {
  cyber: ['#22d3ee', '#10b981', '#a855f7', '#38bdf8'],
  matrix: ['#10b981', '#34d399', '#22d3ee', '#6ee7b7'],
  quantum: ['#c084fc', '#38bdf8', '#f472b6', '#22d3ee'],
};

export function CrawlerBackdrop({ mode, theme }: CrawlerBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const ripples: Ripple[] = [];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const palette = THEME_COLORS[theme];

    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current = { x: e.clientX, y: e.clientY, active: true };
    };

    const onPointerDown = (e: PointerEvent) => {
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 6,
        alpha: 0.55,
        color: palette[Math.floor(Math.random() * palette.length)],
      });
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });

    const snap = (val: number) => Math.round(val / GRID_STEP) * GRID_STEP;
    const speedFactor = mode === 'overdrive' ? 2.15 : mode === 'stealth' ? 0.65 : 1.2;
    const baseCount = width < 768 ? 14 : 26;
    const crawlerCount =
      mode === 'overdrive' ? baseCount + 12 : mode === 'stealth' ? 8 : baseCount;

    const createCrawler = (idx: number): CrawlerDot => {
      const horizontal = idx % 2 === 0;
      const speed = (1.5 + (idx % 3) * 0.5) * speedFactor;
      return {
        x: snap(Math.random() * width),
        y: snap(Math.random() * height),
        vx: horizontal ? (Math.random() > 0.5 ? speed : -speed) : 0,
        vy: horizontal ? 0 : Math.random() > 0.5 ? speed : -speed,
        color: palette[idx % palette.length],
        trail: [],
        stepsLeft: 40 + Math.floor(Math.random() * 80),
        turns: [],
      };
    };

    const crawlers: CrawlerDot[] = Array.from({ length: crawlerCount }, (_, i) =>
      createCrawler(i)
    );

    const turnCrawler = (c: CrawlerDot) => {
      c.x = snap(c.x);
      c.y = snap(c.y);
      c.turns.push({ x: c.x, y: c.y, life: 1 });
      if (c.turns.length > 4) c.turns.shift();

      const speed = Math.hypot(c.vx, c.vy) || 2;
      if (c.vx !== 0) {
        c.vx = 0;
        c.vy = Math.random() > 0.5 ? speed : -speed;
      } else {
        c.vy = 0;
        c.vx = Math.random() > 0.5 ? speed : -speed;
      }
      c.stepsLeft = 35 + Math.floor(Math.random() * 85);
    };

    const tick = () => {
      ctx.clearRect(0, 0, width, height);

      if (pointerRef.current.active) {
        const grad = ctx.createRadialGradient(
          pointerRef.current.x,
          pointerRef.current.y,
          0,
          pointerRef.current.x,
          pointerRef.current.y,
          250
        );
        grad.addColorStop(0, `${palette[0]}1b`);
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.fillRect(
          pointerRef.current.x - 250,
          pointerRef.current.y - 250,
          500,
          500
        );
      }

      // Click radar ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.radius += 3.2;
        r.alpha -= 0.015;
        if (r.alpha <= 0) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = r.color;
        ctx.globalAlpha = r.alpha;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      for (const c of crawlers) {
        c.trail.push({ x: c.x, y: c.y });
        const maxTrail = mode === 'overdrive' ? 36 : 26;
        if (c.trail.length > maxTrail) {
          c.trail.shift();
        }

        c.x += c.vx;
        c.y += c.vy;
        c.stepsLeft -= 1;

        if (c.stepsLeft <= 0) {
          turnCrawler(c);
        }

        if (c.x < -GRID_STEP) c.x = snap(width);
        if (c.x > width + GRID_STEP) c.x = 0;
        if (c.y < -GRID_STEP) c.y = snap(height);
        if (c.y > height + GRID_STEP) c.y = 0;

        // Junction turn diamonds
        for (let t = c.turns.length - 1; t >= 0; t--) {
          const turn = c.turns[t];
          turn.life -= 0.025;
          if (turn.life <= 0) {
            c.turns.splice(t, 1);
            continue;
          }
          ctx.globalAlpha = turn.life * 0.55;
          ctx.strokeStyle = c.color;
          ctx.lineWidth = 1;
          ctx.strokeRect(turn.x - 3, turn.y - 3, 6, 6);
        }

        if (c.trail.length > 1) {
          for (let i = 1; i < c.trail.length; i++) {
            const p0 = c.trail[i - 1];
            const p1 = c.trail[i];
            if (Math.hypot(p1.x - p0.x, p1.y - p0.y) > GRID_STEP * 2) continue;
            const alpha =
              (i / c.trail.length) * (mode === 'stealth' ? 0.24 : 0.55);
            ctx.strokeStyle = c.color;
            ctx.globalAlpha = alpha;
            ctx.lineWidth = mode === 'overdrive' ? 2.1 : 1.6;
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();
          }
        }

        ctx.globalAlpha = mode === 'stealth' ? 0.5 : 0.95;
        ctx.fillStyle = c.color;
        ctx.shadowColor = c.color;
        ctx.shadowBlur = mode === 'overdrive' ? 14 : 10;
        ctx.beginPath();
        ctx.arc(c.x, c.y, mode === 'overdrive' ? 2.8 : 2.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      ctx.globalAlpha = 1;
      animationId = window.requestAnimationFrame(tick);
    };

    animationId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.cancelAnimationFrame(animationId);
    };
  }, [mode, theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-90"
    />
  );
}
