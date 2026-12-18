import { useEffect, useRef } from 'react';

export type CrawlerMode = 'cruise' | 'overdrive' | 'stealth';
export type HudTheme = 'cyber' | 'matrix' | 'quantum';

interface ZoneCrawler {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  x: number;
  y: number;
  dir: 0 | 1 | 2 | 3; // 0: right, 1: down, 2: left, 3: up (clockwise around private corridor)
  speed: number;
  color: string;
  trail: Array<{ x: number; y: number }>;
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
  telemetryPulse?: number;
}

const GRID_STEP = 44;

const THEME_COLORS: Record<HudTheme, string[]> = {
  cyber: ['#22d3ee', '#10b981', '#a855f7', '#38bdf8'],
  matrix: ['#10b981', '#34d399', '#22d3ee', '#6ee7b7'],
  quantum: ['#c084fc', '#38bdf8', '#f472b6', '#22d3ee'],
};

export function CrawlerBackdrop({ mode, theme, telemetryPulse = 0 }: CrawlerBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const pendingRipplesRef = useRef<Ripple[]>([]);

  useEffect(() => {
    if (telemetryPulse <= 0) return;
    const palette = THEME_COLORS[theme];
    pendingRipplesRef.current.push({
      x: Math.round(window.innerWidth * 0.5),
      y: Math.round(window.innerHeight * 0.35),
      radius: 12,
      alpha: 0.45,
      color: palette[telemetryPulse % palette.length],
    });
  }, [telemetryPulse, theme]);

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
    let crawlers: ZoneCrawler[] = [];
    const palette = THEME_COLORS[theme];

    const buildDisjointZoneCrawlers = () => {
      const cols = Math.max(2, Math.floor(width / (GRID_STEP * 6)));
      const rows = Math.max(2, Math.floor(height / (GRID_STEP * 5)));
      const cellW = Math.floor(width / cols);
      const cellH = Math.floor(height / rows);
      const margin = GRID_STEP; // Guaranteed buffer so neighboring tracks never touch or cross
      const speedFactor = mode === 'overdrive' ? 2.0 : mode === 'stealth' ? 0.65 : 1.15;

      const list: ZoneCrawler[] = [];
      let idx = 0;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (mode === 'stealth' && (r + c) % 2 === 1) {
            idx += 1;
            continue;
          }
          const xMin = Math.round((c * cellW + margin * 0.5) / GRID_STEP) * GRID_STEP;
          const xMax = Math.round(((c + 1) * cellW - margin * 0.5) / GRID_STEP) * GRID_STEP;
          const yMin = Math.round((r * cellH + margin * 0.5) / GRID_STEP) * GRID_STEP;
          const yMax = Math.round(((r + 1) * cellH - margin * 0.5) / GRID_STEP) * GRID_STEP;

          if (xMax - xMin < GRID_STEP || yMax - yMin < GRID_STEP) {
            idx += 1;
            continue;
          }

          const startDir = (idx % 4) as 0 | 1 | 2 | 3;
          const startX = startDir === 0 || startDir === 1 ? xMin : xMax;
          const startY = startDir === 0 || startDir === 3 ? yMin : yMax;

          list.push({
            xMin,
            xMax,
            yMin,
            yMax,
            x: startX,
            y: startY,
            dir: startDir,
            speed: (1.4 + (idx % 3) * 0.35) * speedFactor,
            color: palette[idx % palette.length],
            trail: [],
            turns: [],
          });
          idx += 1;
        }
      }
      crawlers = list;
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildDisjointZoneCrawlers();
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current = { x: e.clientX, y: e.clientY, active: true };
    };

    const onPointerDown = (e: PointerEvent) => {
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 6,
        alpha: 0.45,
        color: palette[Math.floor(Math.random() * palette.length)],
      });
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });

    const advanceInPrivateZone = (c: ZoneCrawler) => {
      if (c.dir === 0) {
        c.x += c.speed;
        if (c.x >= c.xMax) {
          c.x = c.xMax;
          c.dir = 1;
          c.turns.push({ x: c.x, y: c.y, life: 1 });
        }
      } else if (c.dir === 1) {
        c.y += c.speed;
        if (c.y >= c.yMax) {
          c.y = c.yMax;
          c.dir = 2;
          c.turns.push({ x: c.x, y: c.y, life: 1 });
        }
      } else if (c.dir === 2) {
        c.x -= c.speed;
        if (c.x <= c.xMin) {
          c.x = c.xMin;
          c.dir = 3;
          c.turns.push({ x: c.x, y: c.y, life: 1 });
        }
      } else {
        c.y -= c.speed;
        if (c.y <= c.yMin) {
          c.y = c.yMin;
          c.dir = 0;
          c.turns.push({ x: c.x, y: c.y, life: 1 });
        }
      }
      if (c.turns.length > 4) c.turns.shift();
    };

    const tick = () => {
      ctx.clearRect(0, 0, width, height);

      while (pendingRipplesRef.current.length > 0) {
        const nextR = pendingRipplesRef.current.shift();
        if (nextR) ripples.push(nextR);
      }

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

      const maxTrail = mode === 'overdrive' ? 32 : 24;

      for (const c of crawlers) {
        c.trail.push({ x: c.x, y: c.y });
        if (c.trail.length > maxTrail) {
          c.trail.shift();
        }

        advanceInPrivateZone(c);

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
            const alpha =
              (i / c.trail.length) * (mode === 'stealth' ? 0.24 : 0.52);
            ctx.strokeStyle = c.color;
            ctx.globalAlpha = alpha;
            ctx.lineWidth = mode === 'overdrive' ? 2.0 : 1.6;
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();
          }
        }

        ctx.globalAlpha = mode === 'stealth' ? 0.55 : 0.95;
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
