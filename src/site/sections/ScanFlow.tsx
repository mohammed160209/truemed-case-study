import { useRef, type ReactNode, type RefObject } from 'react';
import { AnimatedBeam } from '@/components/magicui/animated-beam';

function Node({ nref, icon, label, sub, tone = '' }: { nref: RefObject<HTMLDivElement | null>; icon: ReactNode; label: string; sub: string; tone?: string }) {
  return (
    <div className="flow-node">
      <div ref={nref} className={`flow-dot ${tone}`.trim()}>{icon}</div>
      <b>{label}</b>
      <small>{sub}</small>
    </div>
  );
}

/** How one scan travels: strip, phone, alert list, answer. Drawn with Magic UI's animated beam. */
export function ScanFlow() {
  const box = useRef<HTMLDivElement>(null);
  const a = useRef<HTMLDivElement>(null);
  const b = useRef<HTMLDivElement>(null);
  const c = useRef<HTMLDivElement>(null);
  const d = useRef<HTMLDivElement>(null);
  const beam = { containerRef: box, pathColor: '#0f171a', pathOpacity: 0.1, pathWidth: 2, gradientStartColor: '#10b981', gradientStopColor: '#0e7490', duration: 3.2 };
  return (
    <div className="flow" ref={box} aria-label="How a scan works: the strip is read by the phone, checked against the alert list, and turned into an answer.">
      <Node nref={a} label="Medicine strip" sub="Name, batch, expiry" icon={<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="3" /><circle cx="8" cy="12" r="2" /><circle cx="16" cy="12" r="2" /></svg>} />
      <Node nref={b} label="TrueMed" sub="Reads the foil" tone="em" icon={<svg viewBox="0 0 128 128"><g transform="rotate(42 64 64)"><path d="M38 64V36a26 26 0 0 1 52 0v28z" fill="#fff" stroke="none" /><path d="M38 64v28a26 26 0 0 0 52 0V64z" fill="#a7f3d0" stroke="none" /></g></svg>} />
      <Node nref={c} label="Alert list" sub="1,156 regulator alerts" icon={<svg viewBox="0 0 24 24"><path d="M7 3h7l5 5v13H7z" /><path d="M14 3v5h5M10 13h6M10 17h6" /></svg>} />
      <Node nref={d} label="Answer" sub="With what to do next" icon={<svg viewBox="0 0 24 24"><path d="M5 12l4.5 4.5L19 7" /></svg>} />
      <AnimatedBeam {...beam} fromRef={a} toRef={b} />
      <AnimatedBeam {...beam} fromRef={b} toRef={c} delay={0.6} />
      <AnimatedBeam {...beam} fromRef={c} toRef={d} delay={1.2} />
    </div>
  );
}
