import { useEffect, useRef } from 'react';
import { animate, useInView, useReducedMotion } from 'motion/react';

type Props = {
  to: number;
  from?: number;
  /** Seconds the count runs for. */
  duration?: number;
  /** Seconds to wait after it comes into view. */
  delay?: number;
  /** Same margin as the card around it, so the count starts when the card shows. */
  margin?: string;
  className?: string;
  /** Start on mount instead of when seen (for numbers already on screen, or cropped out of view). */
  immediate?: boolean;
};

const fmt = new Intl.NumberFormat('en-US');

/** A count with a set length and a soft landing: fast at first, slowing into the final number.
    Digits are tabular so the number never changes width while it counts. */
export function CountUp({ to, from = 0, duration = 1.4, delay = 0, margin = '0px', className, immediate = false }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: margin as never });
  const seen = immediate || inView;
  const reduced = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el || !seen) return;
    if (reduced) { el.textContent = fmt.format(to); return; }
    const c = animate(from, to, {
      duration,
      delay,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => { el.textContent = fmt.format(Math.round(v)); },
    });
    return () => c.stop();
  }, [seen, reduced, to, from, duration, delay]);
  return <span ref={ref} className={`count ${className ?? ''}`.trim()}>{fmt.format(reduced ? to : from)}</span>;
}
