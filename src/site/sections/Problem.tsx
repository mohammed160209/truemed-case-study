import type { ReactNode } from 'react';
import { MagicCard } from '@/components/magicui/magic-card';
import { CountUp } from '@/components/count-up';

type Stat = { tone: string; icon: ReactNode; value: ReactNode; text: string; source: string };

const STATS: Stat[] = [
  {
    tone: 't-rose',
    icon: (<span className="ico" aria-hidden="true"><svg viewBox="0 0 32 32"><g transform="rotate(-40 16 16)"><rect x="9" y="4" width="14" height="24" rx="7" className="i-line"/><path d="M9 16h14" className="i-line"/><path d="M9.6 16.6h12.8V21a6.4 6.4 0 0 1-12.8 0z" className="i-fill"/></g><circle cx="24.5" cy="7.5" r="4.5" className="i-badge"/><path d="M24.5 5.6v2.3M24.5 9.6v.1" className="i-mark"/></svg></span>),
    value: "1 in 10",
    text: 'medical products in low- and middle-income countries is substandard or falsified.',
    source: 'WHO, Nov 2017',
  },
  {
    tone: 't-em',
    icon: (<span className="ico" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="M5 10V7a2 2 0 0 1 2-2h3M22 5h3a2 2 0 0 1 2 2v3M27 22v3a2 2 0 0 1-2 2h-3M10 27H7a2 2 0 0 1-2-2v-3" className="i-line"/><rect x="9.5" y="9.5" width="5" height="5" rx="1.2" className="i-fill"/><rect x="17.5" y="9.5" width="5" height="5" rx="1.2" className="i-fill"/><rect x="9.5" y="17.5" width="5" height="5" rx="1.2" className="i-fill"/><path d="M18 18h1.5M21 18v1.5M18 21h1.5v1.5M22 22v.5" className="i-line"/></svg></span>),
    value: <CountUp to={300} from={0} duration={1.8} delay={0.45} margin="0px 0px -18% 0px" />,
    text: 'top-selling brands in India must print a QR code with a unique pack code since Aug 2023.',
    source: 'CDSCO FAQ on QR codes',
  },
  {
    tone: 't-amber',
    icon: (<span className="ico" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="M10 6h9l6 6v14a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" className="i-line"/><path d="M19 6v6h6" className="i-line"/><rect x="11.5" y="16" width="9" height="4.5" rx="1.2" className="i-fill"/><path d="M12 24h7" className="i-line"/><circle cx="24" cy="24" r="5" className="i-badge"/><path d="M24 21.8V24l1.6 1" className="i-mark"/></svg></span>),
    value: 'Monthly',
    text: 'is how often failed and fake batches are published, as PDF lists.',
    source: 'CDSCO drug alerts',
  },
];

const GLOW: Record<string, [string, string]> = {
  't-rose': ['#fda4af', '#fecdd3'],
  't-em': ['#34d399', '#a7f3d0'],
  't-amber': ['#fbbf24', '#fde68a'],
};

export function Problem() {
  return (
    <section className="numbers">
      <div className="num-glow" aria-hidden="true"></div>
      <div className="num-hd">
        <p className="label">The problem</p>
        <h2 className="h-lg blur-in">Warnings nobody&nbsp;sees</h2>
      </div>
      <div className="num-row">
        {STATS.map((s, i) => (
          <MagicCard
            key={s.source}
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '0px 0px -18% 0px' }}
            transition={{ duration: 0.8, delay: i * 0.07, ease: [0.16, 1, 0.3, 1] }}
            className={`num ${s.tone}`}
            gradientSize={260}
            gradientColor={GLOW[s.tone][1]}
            gradientOpacity={0.35}
            gradientFrom={GLOW[s.tone][0]}
            gradientTo="#e2e8f0"
          >
            <div className="num-body">
              {s.icon}
              <b>{s.value}</b>
              <p>{s.text}</p>
              <small>{s.source}</small>
            </div>
          </MagicCard>
        ))}
      </div>
    </section>
  );
}
