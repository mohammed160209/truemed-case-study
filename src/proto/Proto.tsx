import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'motion/react';
import { DEMO_STRIPS, type DemoStrip } from '../data/demo-strips';
import { DEMO_ALERTS } from '../data/demo-alerts';
import { EXPLAIN, judge } from '../lib/api';
import type { NsqAlertRow, SupportedLanguage, VerifyResponse, VerifyVerdict } from '../types/api';
import { FIELD_BOXES, Strip } from './Strip';

type Tab = 'check' | 'alerts';
type Screen = 'home' | 'scan' | 'result';
type Mode = 'scan' | 'type';
interface Subject { name: string; generic?: string; maker?: string; batch: string; exp?: string; source: string; concept?: boolean }
interface Result { v: VerifyResponse; s: Subject }

const EASE_PUSH = [0.32, 0.72, 0, 1] as const;
const EASE_OUT = [0.16, 1, 0.3, 1] as const;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const monthLabel = (m: string) => `${MONTHS[Number(m.slice(5, 7)) - 1]} ${m.slice(0, 4)}`;

const STRIP_TAG: Record<string, string> = {
  SPURIOUS: 'Fake alert',
  NSQ: 'Failed test',
  MANUFACTURER_CAUTION: 'Name mismatch',
  CLEAN: 'Not listed',
};

const VERDICT: Record<VerifyVerdict, { tone: string; badge: string; title: string; sub: (r: Result) => string }> = {
  SPURIOUS: {
    tone: 'red', badge: 'Fake‑medicine alert', title: 'Matches a fake‑medicine alert',
    sub: (r) => `The name and batch both match a spurious-drug alert from ${monthLabel(r.v.matchedAlerts[0]?.alert_month ?? '2025-06')}.`,
  },
  NSQ: {
    tone: 'amber', badge: 'Failed lab test', title: 'Matches a failed lab test',
    sub: (r) => `The name and batch both match a not-of-standard-quality alert from ${monthLabel(r.v.matchedAlerts[0]?.alert_month ?? '2025-06')}.`,
  },
  MANUFACTURER_CAUTION: {
    tone: 'soft', badge: 'Check the name', title: 'This batch number is on an alert',
    sub: (r) => `It's on an alert for ${r.v.relatedDrugAlerts[0]?.brand_name ?? 'another medicine'}, not ${r.s.name || 'this medicine'}. Batch numbers repeat across companies.`,
  },
  CLEAN: {
    tone: 'none', badge: 'No alert found', title: 'Not on the alert list',
    sub: () => 'Checked against alerts from Nov 2024 to Jun 2025. This does not prove the pack is genuine.',
  },
};

const GENUINE = {
  tone: 'ok', badge: 'Concept: maker check', title: 'Genuine pack, confirmed by the maker',
  sub: () => 'The unique code on this pack matches the maker\u2019s record for this batch and expiry, and no one else has scanned it.',
};
const GENUINE_TEXT: Record<SupportedLanguage, [string, string[]]> = {
  en: ['The maker\u2019s records confirm this exact pack is genuine.', ['This is a concept screen. It needs pack-code data from makers.', 'Today TrueMed can only check the alert lists.']],
  hi: ['निर्माता के रिकॉर्ड पुष्टि करते हैं कि यह पैक असली है।', ['यह एक कॉन्सेप्ट स्क्रीन है। इसके लिए निर्माताओं के पैक-कोड डेटा की ज़रूरत है।', 'अभी TrueMed सिर्फ़ चेतावनी सूचियाँ जाँच सकता है।']],
  kn: ['ತಯಾರಕರ ದಾಖಲೆಗಳು ಈ ಪ್ಯಾಕ್ ಅಸಲಿ ಎಂದು ದೃಢಪಡಿಸುತ್ತವೆ.', ['ಇದು ಕಾನ್ಸೆಪ್ಟ್ ಪರದೆ. ಇದಕ್ಕೆ ತಯಾರಕರ ಪ್ಯಾಕ್ ಕೋಡ್ ಡೇಟಾ ಬೇಕು.', 'ಈಗ TrueMed ಎಚ್ಚರಿಕೆ ಪಟ್ಟಿಗಳನ್ನು ಮಾತ್ರ ಪರಿಶೀಲಿಸಬಹುದು.']],
};

const ICON: Record<VerifyVerdict, string> = {
  SPURIOUS: 'M8 8l14 14M22 8L8 22',
  NSQ: 'M15 6v11M15 23v.5',
  MANUFACTURER_CAUTION: 'M11 11.5a4 4 0 1 1 5.6 3.6c-1 .5-1.6 1.2-1.6 2.4M15 22v.5',
  CLEAN: 'M7 15h16',
};

function fromStrip(s: DemoStrip): Subject {
  return { name: s.brandName, generic: s.genericName, maker: s.manufacturerDisplay.replace(' (name on label)', ''), batch: s.batchNo, exp: s.expDate, source: 'Scanned strip', concept: s.concept };
}

/* ---------------- small parts ---------------- */
function StatusBar() {
  return (
    <div className="sb" aria-hidden="true">
      <span>9:41</span>
      <span className="sb-r">
        <svg width="18" height="11" viewBox="0 0 18 11"><rect x="0" y="7" width="3" height="4" rx="1" /><rect x="5" y="5" width="3" height="6" rx="1" /><rect x="10" y="2.5" width="3" height="8.5" rx="1" /><rect x="15" y="0" width="3" height="11" rx="1" /></svg>
        <svg width="16" height="11" viewBox="0 0 16 11"><path d="M8 2.2c2.3 0 4.4.9 6 2.4l1.2-1.3A10.5 10.5 0 0 0 8 .4 10.5 10.5 0 0 0 .8 3.3L2 4.6a8.6 8.6 0 0 1 6-2.4zm0 3.6c1.3 0 2.5.5 3.4 1.3l1.2-1.3A6.7 6.7 0 0 0 8 4a6.7 6.7 0 0 0-4.6 1.8l1.2 1.3c.9-.8 2.1-1.3 3.4-1.3zM8 9.2l1.6-1.6a2.3 2.3 0 0 0-3.2 0z" /></svg>
        <svg width="26" height="12" viewBox="0 0 26 12"><rect x=".5" y=".5" width="22" height="11" rx="3.5" fill="none" stroke="currentColor" opacity=".4" /><rect x="2" y="2" width="17" height="8" rx="2" /><rect x="23.5" y="4" width="1.8" height="4" rx=".9" opacity=".4" /></svg>
      </span>
    </div>
  );
}

function Mark({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 128 128" aria-hidden="true">
      <g transform="rotate(42 64 64)"><path d="M38 64V36a26 26 0 0 1 52 0v28z" fill="#047857" /><path d="M38 64v28a26 26 0 0 0 52 0V64z" fill="#0F171A" /></g>
      <path d="M66 43.5l8.5 8.5L92 34.5" stroke="#fff" strokeWidth="8.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}

function Segmented<T extends string>({ value, options, onChange, id, label }: { value: T; options: { v: T; t: string }[]; onChange: (v: T) => void; id: string; label: string }) {
  return (
    <div className="seg" role="tablist" aria-label={label}>
      {options.map((o) => (
        <button key={o.v} role="tab" aria-selected={value === o.v} className="seg-b" onClick={() => onChange(o.v)} type="button">
          {value === o.v && <motion.span layoutId={`seg-${id}`} className="seg-pill" transition={{ type: 'spring', bounce: 0, duration: 0.32 }} />}
          <span className="seg-t">{o.t}</span>
        </button>
      ))}
    </div>
  );
}

function NavBar({ title, back, onBack }: { title: string; back?: string; onBack?: () => void }) {
  return (
    <div className="nav">
      {back ? (
        <button className="nav-back" onClick={onBack} type="button">
          <svg width="11" height="18" viewBox="0 0 11 18" aria-hidden="true"><path d="M9.5 1.5L2 9l7.5 7.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
          {back}
        </button>
      ) : <span />}
      <span className="nav-t">{title}</span>
      <span />
    </div>
  );
}

/* ---------------- screens ---------------- */
function Home({ mode, setMode, strip, setStrip, onScan, onTyped }: {
  mode: Mode; setMode: (m: Mode) => void; strip: DemoStrip; setStrip: (s: DemoStrip) => void; onScan: () => void; onTyped: (name: string, batch: string) => void;
}) {
  const [name, setName] = useState('');
  const [batch, setBatch] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!batch.trim()) return;
    setBusy(true);
    setTimeout(() => { setBusy(false); onTyped(name.trim(), batch.trim()); }, 700);
  };
  return (
    <div className="scroll">
      <div className="apphead">
        <div className="brand"><Mark /><span>True<b>Med</b></span></div>
        <span className="demo">Demo data</span>
      </div>
      <h1 className="lt">Check a medicine</h1>
      <p className="lt-sub">Scan the back of the strip, or type the batch number.</p>
      <Segmented id="mode" label="How to check" value={mode} onChange={setMode} options={[{ v: 'scan', t: 'Scan strip' }, { v: 'type', t: 'Type batch' }]} />
      <AnimatePresence mode="popLayout" initial={false}>
        {mode === 'scan' ? (
          <motion.div key="scan" className="pane" initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -14 }} transition={{ duration: 0.24, ease: EASE_OUT }}>
            <div className="vf">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div key={strip.id} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.28, ease: EASE_OUT }}>
                  <Strip strip={strip} />
                </motion.div>
              </AnimatePresence>
              <div className="corners" aria-hidden="true"><i /><i /><i /><i /></div>
            </div>
            <div className="duo" role="radiogroup" aria-label="Demo strips">
              {DEMO_STRIPS.filter((x) => x.concept || x.expectedVerdict === 'SPURIOUS').map((x) => (
                <button key={x.id} type="button" role="radio" aria-checked={x.id === strip.id} className={`duo-b ${x.concept ? 'is-real' : 'is-fake'}`} onClick={() => setStrip(x)}>
                  <span className="duo-ic" aria-hidden="true">
                    <svg viewBox="0 0 20 20"><path d={x.concept ? 'M5 10.5l3.2 3.2L15 7' : 'M6 6l8 8M14 6l-8 8'} /></svg>
                  </span>
                  <span className="duo-t">{x.concept ? 'Real strip' : 'Fake strip'}</span>
                  <span className="duo-n">{x.brandName}</span>
                </button>
              ))}
            </div>
            <p className="label">More samples</p>
            <div className="chips" role="radiogroup" aria-label="More demo strips">
              {DEMO_STRIPS.filter((x) => !x.concept && x.expectedVerdict !== 'SPURIOUS').map((x) => (
                <button key={x.id} type="button" role="radio" aria-checked={x.id === strip.id} className={`chip t-${x.expectedVerdict}`} onClick={() => setStrip(x)}>
                  <i />{STRIP_TAG[x.expectedVerdict]}
                </button>
              ))}
            </div>
            <button className="cta" type="button" onClick={onScan}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M4 12h16" /></svg>
              Scan strip
            </button>
          </motion.div>
        ) : (
          <motion.form key="type" className="pane" onSubmit={submit} initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 14 }} transition={{ duration: 0.24, ease: EASE_OUT }}>
            <label className="field"><span>Medicine name</span><input id="p-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Cefaxo 200" autoComplete="off" /></label>
            <label className="field"><span>Batch number</span><input id="p-batch" className="mono" value={batch} onChange={(e) => setBatch(e.target.value)} placeholder="CX24117" autoComplete="off" /></label>
            <p className="hint">Try CX24117 with Cefaxo 200, then the same batch with another name.</p>
            <button className="cta" type="submit" disabled={busy || !batch.trim()}>{busy ? <><span className="spin" />Checking</> : 'Check batch'}</button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

function Scan({ strip, onDone, onCancel }: { strip: DemoStrip; onDone: () => void; onCancel: () => void }) {
  const reduced = useReducedMotion();
  const [found, setFound] = useState<string[]>([]);
  const [status, setStatus] = useState('Reading the strip');
  useEffect(() => {
    const k = reduced ? 0.25 : 1;
    const steps: [number, () => void][] = [
      [650, () => setFound(['name'])],
      [950, () => setFound(['name', 'batch'])],
      [1250, () => setFound(['name', 'batch', 'exp'])],
      [1550, () => setFound(['name', 'batch', 'exp', 'code'])],
      [1700, () => setStatus(strip.concept ? 'Checking the code with the maker' : 'Checking 1,156 alerts')],
      [2700, onDone],
    ];
    const ids = steps.map(([t, f]) => window.setTimeout(f, t * k));
    return () => ids.forEach(clearTimeout);
  }, [strip.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const rows = [
    { k: 'name', l: 'Medicine', v: strip.brandName },
    { k: 'batch', l: 'Batch', v: strip.batchNo, mono: true },
    { k: 'exp', l: 'Expiry', v: strip.expDate, mono: true },
    { k: 'code', l: 'QR code', v: strip.concept ? 'Unique code read' : 'Read' },
  ];
  return (
    <div className="scanscreen">
      <div className="scan-top">
        <button className="ghost-w" onClick={onCancel} type="button">Cancel</button>
        <span>Scanning</span>
        <span className="w44" />
      </div>
      <div className="scan-vf">
        <div className="scan-strip">
          <Strip strip={strip} />
          {(Object.keys(FIELD_BOXES) as (keyof typeof FIELD_BOXES)[]).map((k) => {
            const b = FIELD_BOXES[k];
            const on = found.includes(k);
            return (
              <motion.div key={k} className="fbox" style={{ left: `${(b.x / 300) * 100}%`, top: `${(b.y / 180) * 100}%`, width: `${(b.w / 300) * 100}%`, height: `${(b.h / 180) * 100}%` }}
                initial={false} animate={{ opacity: on ? 1 : 0, scale: on ? 1 : 0.94 }} transition={{ duration: 0.22, ease: EASE_OUT }}>
                <span className={b.below ? 'below' : ''}>{b.label}</span>
              </motion.div>
            );
          })}
          {!reduced && <div className="beam" />}
        </div>
      </div>
      <div className="scan-sheet">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p key={status} className="scan-status" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }}>
            <span className="spin dark" />{status}
          </motion.p>
        </AnimatePresence>
        <ul className="found">
          {rows.map((r) => (
            <li key={r.k} className={found.includes(r.k) ? 'on' : ''}>
              <span>{r.l}</span>
              <b className={r.mono ? 'mono' : ''}>{found.includes(r.k) ? r.v : '—'}</b>
              <svg className="tick" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M4 9.5l3.2 3.2L14 5.8" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function ResultScreen({ r, lang, setLang, onBack, focus }: { r: Result; lang: SupportedLanguage; setLang: (l: SupportedLanguage) => void; onBack: () => void; focus: number }) {
  const scroller = useRef<HTMLDivElement>(null);
  const todo = useRef<HTMLDivElement>(null);
  const firstFocus = useRef(focus);
  useEffect(() => {
    if (focus === firstFocus.current || !scroller.current || !todo.current) return;
    const t = window.setTimeout(() => scroller.current?.scrollTo({ top: todo.current!.offsetTop - 64, behavior: 'smooth' }), 120);
    return () => clearTimeout(t);
  }, [focus]);
  const meta = r.s.concept ? GENUINE : VERDICT[r.v.verdict];
  const [summary, bullets] = r.s.concept ? GENUINE_TEXT[lang] : EXPLAIN[lang][r.v.verdict];
  const iconPath = r.s.concept ? 'M7 15.5l5.5 5.5L24 9' : ICON[r.v.verdict];
  const alert = r.v.matchedAlerts[0] ?? r.v.relatedDrugAlerts[0];
  return (
    <div className="scroll" ref={scroller}>
      <NavBar title="Result" back="Check" onBack={onBack} />
      <div className={`verdict v-${meta.tone}`}>
        <div className="v-top">
          <span className="v-ic"><svg viewBox="0 0 30 30" aria-hidden="true"><path className="draw" d={iconPath} /></svg></span>
          <span className="v-badge">{meta.badge}</span>
        </div>
        <h2>{meta.title}</h2>
        <p>{meta.sub(r)}</p>
      </div>
      <div className="card">
        <div className="med">
          <div><span className="k">Medicine</span><b>{r.s.name || 'Not given'}</b>{r.s.generic && <span className="sub">{r.s.generic}</span>}{r.s.maker && <span className="sub">{r.s.maker}</span>}</div>
        </div>
        <div className="kv">
          <div><span className="k">Batch</span><b className="mono">{r.s.batch}</b></div>
          <div><span className="k">Expiry</span>{r.s.exp ? <b className="mono">{r.s.exp}</b> : <b className="muted">{r.s.source === 'From alerts' ? 'Not on the alert' : 'Not given'}</b>}</div>
        </div>
        {alert && (
          <div className="why"><span className="k">{r.v.matchedAlerts[0] ? 'Why flagged' : 'The alert is about'}</span><span>{r.v.matchedAlerts[0] ? alert.failure_reason : `${alert.brand_name}: ${alert.failure_reason.toLowerCase()}`}</span></div>
        )}
      </div>
      <div className="card" ref={todo}>
        <div className="card-h">
          <b>What to do</b>
          <Segmented id="lang" label="Language" value={lang} onChange={setLang} options={[{ v: 'en', t: 'English' }, { v: 'kn', t: 'ಕನ್ನಡ' }, { v: 'hi', t: 'हिन्दी' }]} />
        </div>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={lang} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2, ease: EASE_OUT }}>
            <p className="explain" lang={lang}>{summary}</p>
            <ul className="todo" lang={lang}>{bullets.map((b) => <li key={b}>{b}</li>)}</ul>
          </motion.div>
        </AnimatePresence>
      </div>
      <p className="fine">{r.s.concept ? 'Concept screen. TrueMed can\u2019t check pack codes with makers yet. ' : ''}Demo result. Every name, batch and alert here is invented. Not medical advice.</p>
      <button className="cta ghost" type="button" onClick={onBack}>Check another</button>
    </div>
  );
}

function Alerts({ onOpen }: { onOpen: (a: NsqAlertRow) => void }) {
  const [q, setQ] = useState('');
  const [f, setF] = useState<'all' | 'SPURIOUS' | 'NSQ'>('all');
  const norm = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const rows = useMemo(() => DEMO_ALERTS
    .filter((a) => (f === 'all' || a.alert_type === f) && (!q || norm(a.drug_name + a.batch_no).includes(norm(q))))
    .sort((a, b) => b.alert_month.localeCompare(a.alert_month)), [q, f]);
  const groups = useMemo(() => {
    const g: { m: string; items: NsqAlertRow[] }[] = [];
    rows.forEach((r) => { const last = g[g.length - 1]; if (last && last.m === r.alert_month) last.items.push(r); else g.push({ m: r.alert_month, items: [r] }); });
    return g;
  }, [rows]);
  return (
    <div className="scroll">
      <div className="apphead"><div className="brand"><Mark /><span>True<b>Med</b></span></div><span className="demo">Demo data</span></div>
      <h1 className="lt">Alerts</h1>
      <p className="lt-sub">Batches the regulator listed as fake or failing lab tests. These rows are invented.</p>
      <div className="search">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
        <input id="p-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Medicine or batch number" aria-label="Search alerts" />
      </div>
      <Segmented id="filter" label="Filter alerts" value={f} onChange={setF} options={[{ v: 'all', t: 'All' }, { v: 'SPURIOUS', t: 'Fake' }, { v: 'NSQ', t: 'Failed test' }]} />
      <div className="list">
        <AnimatePresence mode="popLayout" initial={false}>
          {groups.map((g) => (
            <motion.section key={g.m} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
              <h3 className="grp">{monthLabel(g.m)}</h3>
              <div className="rows">
                {g.items.map((a) => (
                  <button key={a.id} type="button" className="row" onClick={() => onOpen(a)}>
                    <span className="row-m"><b>{a.brand_name}</b><span>Batch <i className="mono">{a.batch_no}</i></span></span>
                    <span className={`pill ${a.alert_type === 'SPURIOUS' ? 'p-red' : 'p-amber'}`}>{a.alert_type === 'SPURIOUS' ? 'Fake' : 'Failed test'}</span>
                    <svg width="8" height="13" viewBox="0 0 8 13" aria-hidden="true"><path d="M1.5 1.5l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </button>
                ))}
              </div>
            </motion.section>
          ))}
        </AnimatePresence>
        {!rows.length && <p className="empty">No alert matches "{q}". Try CX24117.</p>}
      </div>
    </div>
  );
}

/* ---------------- app ---------------- */
export default function Proto() {
  const reduced = useReducedMotion();
  const [tab, setTab] = useState<Tab>('check');
  const [screen, setScreen] = useState<Screen>('home');
  const [dir, setDir] = useState(1);
  const [mode, setMode] = useState<Mode>('scan');
  const [strip, setStrip] = useState<DemoStrip>(DEMO_STRIPS[1]);
  const [result, setResult] = useState<Result | null>(null);
  const [lang, setLang] = useState<SupportedLanguage>('en');
  const [focus, setFocus] = useState(0);
  const resultRef = useRef<Result | null>(null);
  resultRef.current = result;

  const push = (s: Screen) => { setDir(1); setScreen(s); };
  const pop = (s: Screen) => { setDir(-1); setScreen(s); };

  const pendingLang = useRef<SupportedLanguage | null>(null);
  const finishScan = useCallback((s: DemoStrip) => {
    const subject = fromStrip(s);
    setResult({ v: judge({ batchNo: s.batchNo, drugName: s.brandName, expDate: s.expDate, qrRaw: s.qrPayload }), s: subject });
    // A language picked on the page while the scan ran opens the result in that language, with no switch after.
    const wanted = pendingLang.current;
    pendingLang.current = null;
    setLang(wanted ?? 'en');
    if (wanted) setFocus((n) => n + 1);
    setDir(1); setScreen('result');
  }, []);

  const startScan = useCallback((s: DemoStrip) => {
    setTab('check'); setMode('scan'); setStrip(s); setDir(1); setScreen('scan');
  }, []);

  const typed = (name: string, batch: string) => {
    setResult({ v: judge({ batchNo: batch, drugName: name }), s: { name, batch: batch.toUpperCase(), source: 'Typed' } });
    setLang('en'); push('result');
  };

  const openAlert = (a: NsqAlertRow) => {
    setResult({ v: judge({ batchNo: a.batch_no, drugName: a.brand_name ?? '' }), s: { name: a.brand_name ?? '', generic: a.drug_name.split(' (')[0], maker: a.manufacturer, batch: a.batch_no, source: 'From alerts' } });
    setLang('en'); setTab('check'); setDir(1); setScreen('result');
  };

  // The case-study page around the phone drives these.
  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      const d = e.data as { tm?: string; id?: string; tab?: string; lang?: SupportedLanguage; quiet?: boolean } | null;
      if (!d || !d.tm) return;
      if (d.tm === 'reset') { pendingLang.current = null; setTab('check'); setMode('scan'); setStrip(DEMO_STRIPS[1]); setDir(-1); setScreen('home'); }
      else if (d.tm === 'sample') startScan(DEMO_STRIPS.find((s) => s.id === d.id) ?? DEMO_STRIPS[1]);
      else if (d.tm === 'tab') setTab(d.tab === 'registry' || d.tab === 'alerts' ? 'alerts' : 'check');
      else if (d.tm === 'verdict') { setTab('check'); if (resultRef.current) { setDir(1); setScreen('result'); } }
      else if (d.tm === 'lang' && d.lang && d.quiet) { pendingLang.current = d.lang; }
      else if (d.tm === 'lang' && d.lang) { setTab('check'); setLang(d.lang); if (resultRef.current) { setScreen('result'); setFocus((n) => n + 1); } }
    };
    window.addEventListener('message', onMsg);
    if (window.parent !== window) window.parent.postMessage({ tm: 'ready' }, '*');
    return () => window.removeEventListener('message', onMsg);
  }, [startScan]);

  const push3d = reduced
    ? { enter: { opacity: 0 }, center: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        enter: (d: number) => ({ x: d > 0 ? '100%' : '-30%', opacity: d > 0 ? 1 : 0.7, zIndex: d > 0 ? 2 : 1 }),
        center: { x: '0%', opacity: 1, zIndex: 2 },
        exit: (d: number) => ({ x: d > 0 ? '-30%' : '100%', opacity: d > 0 ? 0.7 : 1, zIndex: d > 0 ? 1 : 3 }),
      };

  const screenEl =
    screen === 'home' ? <Home mode={mode} setMode={setMode} strip={strip} setStrip={setStrip} onScan={() => push('scan')} onTyped={typed} />
    : screen === 'scan' ? <Scan strip={strip} onDone={() => finishScan(strip)} onCancel={() => pop('home')} />
    : result ? <ResultScreen r={result} lang={lang} setLang={setLang} onBack={() => pop('home')} focus={focus} />
    : null;

  return (
    <MotionConfig reducedMotion="user">
      <div className={`phone-app ${screen === 'scan' && tab === 'check' ? 'is-dark' : ''}`}>
        <StatusBar />
        <div className="stage-in">
          {/* Both tabs stay mounted, so switching is a quick cross-fade with nothing to rebuild. */}
          <div className={`tabview${tab === 'check' ? ' on' : ''}`} aria-hidden={tab !== 'check'} inert={tab !== 'check' || undefined}>
            <AnimatePresence initial={false} custom={dir}>
              <motion.div key={screen + (screen === 'result' ? result?.s.batch : '')} className={`screen ${screen === 'scan' ? 'screen-dark' : ''}`} custom={dir} variants={push3d} initial="enter" animate="center" exit="exit"
                transition={{ duration: reduced ? 0.15 : 0.46, ease: EASE_PUSH }}>
                {screenEl}
              </motion.div>
            </AnimatePresence>
          </div>
          <div className={`tabview${tab === 'alerts' ? ' on' : ''}`} aria-hidden={tab !== 'alerts'} inert={tab !== 'alerts' || undefined}>
            <div className="screen"><Alerts onOpen={openAlert} /></div>
          </div>
        </div>
        <nav className="tabbar" aria-label="App sections">
          {([['check', 'Check'], ['alerts', 'Alerts']] as [Tab, string][]).map(([t, l]) => (
            <button key={t} type="button" aria-current={tab === t ? 'page' : undefined} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
              {t === 'check'
                ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M4 12h16" /></svg>
                : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z" /><path d="M12 8v5M12 16.5v.5" /></svg>}
              <span>{l}</span>
            </button>
          ))}
          <i className="home-ind" aria-hidden="true" />
        </nav>
      </div>
    </MotionConfig>
  );
}
