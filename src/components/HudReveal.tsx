import { useEffect, useRef, useState, type ReactNode } from 'react';

interface HudRevealProps {
  children: ReactNode;
  delayMs?: number;
  direction?: 'up' | 'down' | 'left' | 'right' | 'scale';
  className?: string;
}

export function HudReveal({
  children,
  delayMs = 0,
  direction = 'up',
  className = '',
}: HudRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
          } else {
            // Reset only once completely outside viewport so scrolling up or down re-assembles cleanly
            setVisible(false);
          }
        }
      },
      {
        threshold: 0.06,
        rootMargin: '0px 0px -24px 0px',
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const hiddenTransform =
    direction === 'left'
      ? 'translate3d(-28px, 0, 0) scale(0.97)'
      : direction === 'right'
        ? 'translate3d(28px, 0, 0) scale(0.97)'
        : direction === 'down'
          ? 'translate3d(0, -24px, 0) scale(0.97)'
          : direction === 'scale'
            ? 'translate3d(0, 12px, 0) scale(0.93)'
            : 'translate3d(0, 24px, 0) scale(0.97)';

  return (
    <div
      ref={ref}
      className={`hud-assemble ${visible ? 'hud-assemble-in' : 'hud-assemble-out'} ${className}`}
      style={{
        transitionDelay: visible ? `${delayMs}ms` : '0ms',
        transform: visible ? 'translate3d(0, 0, 0) scale(1)' : hiddenTransform,
      }}
    >
      {children}
    </div>
  );
}
