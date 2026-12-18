import { useEffect, useRef } from 'react';

export type CrawlerMode = 'cruise' | 'overdrive' | 'stealth';
export type HudTheme = 'cyber' | 'matrix' | 'quantum';

interface DotCrawler {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  trail: Array<{ x: number; y: number }>;
  stepsLeft: number;
  cooldown: number;
  boost: number;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

interface CrawlerBackdropProps {
  mode: CrawlerMode;
  theme: HudTheme;
  telemetryPulse?: number;
}

const GRID_STEP = 44;

const THEME_BASE_PALETTES: Record<HudTheme, string[][]> = {
  cyber: [
    ['#22d3ee', '#10b981', '#a855f7', '#38bdf8'],
    ['#f472b6', '#22d3ee', '#a855f7', '#38bdf8'],
    ['#10b981', '#34d399', '#22d3ee', '#fbbf24'],
    ['#38bdf8', '#818cf8', '#22d3ee', '#2dd4bf'],
  ],
  matrix: [
    ['#10b981', '#34d399', '#22d3ee', '#6ee7b7'],
    ['#22d3ee', '#10b981', '#a7f3d0', '#38bdf8'],
    ['#fbbf24', '#10b981', '#34d399', '#6ee7b7'],
    ['#34d399', '#2dd4bf', '#10b981', '#22d3ee'],
  ],
  quantum: [
    ['#c084fc', '#38bdf8', '#f472b6', '#22d3ee'],
    ['#22d3ee', '#c084fc', '#fb7185', '#818cf8'],
    ['#10b981', '#c084fc', '#38bdf8', '#f472b6'],
    ['#f472b6', '#f59e0b', '#c084fc', '#38bdf8'],
  ],
};

export function CrawlerBackdrop({
  mode,
  theme,
  telemetryPulse = 0,
}: CrawlerBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const pendingWavesRef = useRef<Shockwave[]>([]);

  useEffect(() => {
    if (telemetryPulse <= 0) return;
    const palette = THEME_BASE_PALETTES[theme][0];
    pendingWavesRef.current.push({
      x: Math.round(window.innerWidth * 0.5),
      y: Math.round(window.innerHeight * 0.35),
      radius: 14,
      maxRadius: 210,
      alpha: 0.5,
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
    let bgPhase = 0;
    let bgFlash = 0;
    let waveTick = 0;

    const shockwaves: Shockwave[] = [];
    const sparks: Spark[] = [];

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

    const snap = (val: number) => Math.round(val / GRID_STEP) * GRID_STEP;
    const palettes = THEME_BASE_PALETTES[theme];
    const speedFactor = mode === 'overdrive' ? 2.1 : mode === 'stealth' ? 0.7 : 1.25;
    const dotCount =
      width < 768
        ? mode === 'overdrive'
          ? 34
          : mode === 'stealth'
            ? 16
            : 24
        : mode === 'overdrive'
          ? 64
          : mode === 'stealth'
            ? 24
            : 46;

    const createDot = (idx: number): DotCrawler => {
      const horizontal = idx % 2 === 0;
      const speed = (1.5 + (idx % 4) * 0.4) * speedFactor;
      const palette = palettes[0];
      return {
        x: snap(Math.random() * width),
        y: snap(Math.random() * height),
        vx: horizontal ? (Math.random() > 0.5 ? speed : -speed) : 0,
        vy: horizontal ? 0 : Math.random() > 0.5 ? speed : -speed,
        color: palette[idx % palette.length],
        trail: [],
        stepsLeft: 28 + Math.floor(Math.random() * 65),
        cooldown: 20,
        boost: 0,
      };
    };

    let dots: DotCrawler[] = [];

    const initDots = () => {
      dots = Array.from({ length: dotCount }, (_, i) => createDot(i));
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current = { x: e.clientX, y: e.clientY, active: true };
    };

    const onPointerDown = (e: PointerEvent) => {
      const palette = palettes[bgPhase % palettes.length];
      shockwaves.push({
        x: e.clientX,
        y: e.clientY,
        radius: 8,
        maxRadius: 160,
        alpha: 0.55,
        color: palette[Math.floor(Math.random() * palette.length)],
      });
    };

    resize();
    initDots();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });

    const turnDot = (d: DotCrawler) => {
      d.x = snap(d.x);
      d.y = snap(d.y);
      const speed = Math.hypot(d.vx, d.vy) || 2;
      if (d.vx !== 0) {
        d.vx = 0;
        d.vy = Math.random() > 0.5 ? speed : -speed;
      } else {
        d.vy = 0;
        d.vx = Math.random() > 0.5 ? speed : -speed;
      }
      d.stepsLeft = 24 + Math.floor(Math.random() * 60);
    };

    const triggerCollisionShift = (a: DotCrawler, b: DotCrawler, idxA: number, idxB: number) => {
      const cx = (a.x + b.x) * 0.5;
      const cy = (a.y + b.y) * 0.5;

      // Shift background animation mode & palette dynamically on collision
      bgPhase = (bgPhase + 1) % palettes.length;
      bgFlash = 1;
      const nextPalette = palettes[bgPhase];

      a.cooldown = 50;
      b.cooldown = 50;
      a.boost = 1;
      b.boost = 1;
      a.color = nextPalette[idxA % nextPalette.length];
      b.color = nextPalette[idxB % nextPalette.length];

      // Orthogonal bounce deflection
      const aSpeed = Math.hypot(a.vx, a.vy) || 2;
      const bSpeed = Math.hypot(b.vx, b.vy) || 2;
      if (a.vx !== 0) {
        a.vx = 0;
        a.vy = -aSpeed;
        b.vx = 0;
        b.vy = bSpeed;
      } else {
        a.vy = 0;
        a.vx = -aSpeed;
        b.vy = 0;
        b.vx = bSpeed;
      }

      if (shockwaves.length < 18) {
        shockwaves.push({
          x: cx,
          y: cy,
          radius: 5,
          maxRadius: 115,
          alpha: 0.72,
          color: nextPalette[0],
        });
      }

      if (sparks.length < 70) {
        for (let k = 0; k < 6; k++) {
          const angle = (Math.PI * 2 * k) / 6 + Math.random() * 0.4;
          const sp = 1.6 + Math.random() * 1.8;
          sparks.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * sp,
            vy: Math.sin(angle) * sp,
            life: 1,
            color: nextPalette[k % nextPalette.length],
          });
        }
      }
    };

    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      waveTick += 0.025;
      if (bgFlash > 0) bgFlash = Math.max(0, bgFlash - 0.022);

      const activePalette = palettes[bgPhase];

      // Dynamic Collision-Reactive Background Animation Layer
      const cxBg = width * (0.5 + Math.sin(waveTick * 0.7 + bgPhase) * 0.22);
      const cyBg = height * (0.42 + Math.cos(waveTick * 0.55 + bgPhase) * 0.18);
      const bgGrad = ctx.createRadialGradient(
        cxBg,
        cyBg,
        10,
        cxBg,
        cyBg,
        Math.max(width, height) * 0.55
      );
      const baseAlpha = mode === 'stealth' ? 0.05 : 0.11 + bgFlash * 0.12;
      bgGrad.addColorStop(
        0,
        `${activePalette[0]}${Math.round(baseAlpha * 255)
          .toString(16)
          .padStart(2, '0')}`
      );
      bgGrad.addColorStop(
        0.5,
        `${activePalette[2]}${Math.round(baseAlpha * 0.45 * 255)
          .toString(16)
          .padStart(2, '0')}`
      );
      bgGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Sweeping harmonic wave band shifted by bgPhase
      if (mode !== 'stealth') {
        ctx.save();
        ctx.strokeStyle = activePalette[1];
        ctx.globalAlpha = 0.07 + bgFlash * 0.14;
        ctx.lineWidth = 1.25;
        for (let line = 0; line < 2; line++) {
          ctx.beginPath();
          const yBase = height * (0.3 + line * 0.42);
          for (let x = 0; x <= width; x += 28) {
            const yOffset =
              Math.sin(x * 0.008 + waveTick * (1.4 + bgPhase * 0.25) + line * 2) *
              (26 + bgPhase * 8);
            if (x === 0) ctx.moveTo(x, yBase + yOffset);
            else ctx.lineTo(x, yBase + yOffset);
          }
          ctx.stroke();
        }
        ctx.restore();
      }

      while (pendingWavesRef.current.length > 0) {
        const w = pendingWavesRef.current.shift();
        if (w) shockwaves.push(w);
      }

      if (pointerRef.current.active) {
        const pGrad = ctx.createRadialGradient(
          pointerRef.current.x,
          pointerRef.current.y,
          0,
          pointerRef.current.x,
          pointerRef.current.y,
          240
        );
        pGrad.addColorStop(0, `${activePalette[0]}1f`);
        pGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = pGrad;
        ctx.fillRect(
          pointerRef.current.x - 240,
          pointerRef.current.y - 240,
          480,
          480
        );
      }

      // Draw shockwave rings
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.radius += 2.8;
        sw.alpha *= 0.94;
        if (sw.radius >= sw.maxRadius || sw.alpha < 0.02) {
          shockwaves.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = sw.color;
        ctx.globalAlpha = sw.alpha;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Draw collision sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.life -= 0.035;
        if (sp.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = sp.life * 0.85;
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      const maxTrail = mode === 'overdrive' ? 28 : 20;

      // Update positions & check collisions
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        if (d.cooldown > 0) d.cooldown -= 1;
        if (d.boost > 0) d.boost = Math.max(0, d.boost - 0.04);

        d.trail.push({ x: d.x, y: d.y });
        if (d.trail.length > maxTrail) d.trail.shift();

        d.x += d.vx;
        d.y += d.vy;
        d.stepsLeft -= 1;

        if (d.stepsLeft <= 0) turnDot(d);

        if (d.x < -GRID_STEP) d.x = snap(width);
        if (d.x > width + GRID_STEP) d.x = 0;
        if (d.y < -GRID_STEP) d.y = snap(height);
        if (d.y > height + GRID_STEP) d.y = 0;
      }

      for (let i = 0; i < dots.length; i++) {
        const a = dots[i];
        if (a.cooldown > 0) continue;
        for (let j = i + 1; j < dots.length; j++) {
          const b = dots[j];
          if (b.cooldown > 0) continue;
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          if (dx * dx + dy * dy <= 196) {
            triggerCollisionShift(a, b, i, j);
            break;
          }
        }
      }

      // Render dot trails & glowing heads
      for (const d of dots) {
        if (d.trail.length > 1) {
          for (let i = 1; i < d.trail.length; i++) {
            const p0 = d.trail[i - 1];
            const p1 = d.trail[i];
            if (Math.hypot(p1.x - p0.x, p1.y - p0.y) > GRID_STEP * 2) continue;
            const alpha =
              (i / d.trail.length) * (mode === 'stealth' ? 0.22 : 0.48 + d.boost * 0.3);
            ctx.strokeStyle = d.color;
            ctx.globalAlpha = alpha;
            ctx.lineWidth = mode === 'overdrive' ? 1.9 : 1.5;
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();
          }
        }

        ctx.globalAlpha = mode === 'stealth' ? 0.55 : 0.92;
        ctx.fillStyle = d.color;
        ctx.shadowColor = d.color;
        ctx.shadowBlur = (mode === 'overdrive' ? 14 : 10) + d.boost * 10;
        ctx.beginPath();
        ctx.arc(
          d.x,
          d.y,
          (mode === 'overdrive' ? 2.7 : 2.3) + d.boost * 1.4,
          0,
          Math.PI * 2
        );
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
