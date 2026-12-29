import { useRef } from 'react';
import { useInView } from 'motion/react';
import { AnimatedList } from '@/components/magicui/animated-list';
import { ScanFlow } from './ScanFlow';
import { LangCycle } from './LangCycle';

const QR_DOTS: [number, number][] = [[2.5,2.5],[20.5,2.5],[2.5,20.5],[10,1],[13,3],[9,5],[15,6],[11,9],[7,9],[1,10],[5,12],[17,10],[21,11],[13,13],[3,14],[9,15],[19,15],[23,17],[15,18],[11,19],[21,21],[18,22],[13,22]];

const ROWS = [
  { name: 'Cyclozen', batch: 'CX2402', tone: 'amber', tag: 'Failed test', dim: true },
  { name: 'Cefaxo 100', batch: 'CX24109', tone: 'amber', tag: 'Failed test' },
  { name: 'Cefaxo 200', batch: 'CX24117', tone: 'red', tag: 'Fake' },
];

function AlertRows() {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, margin: '-15% 0px' });
  return (
    <div ref={ref} className="reg-rows">
      {seen && (
        <AnimatedList delay={matchMedia('(max-width:760px)').matches ? 320 : 600} className="gap-0">
          {ROWS.map((r) => (
            <div key={r.batch} className={`row${r.dim ? ' dim' : ''}`}><div><b>{r.name}</b><small className="mono">{r.batch}</small></div><span className={`pill ${r.tone}`}>{r.tag}</span></div>
          ))}
        </AnimatedList>
      )}
    </div>
  );
}

export function Features() {
  return (
  <section className="features" id="features">
    <div className="sec-hd">
      <p className="label">The phone app</p>
      <h2 className="h-lg blur-in">One scan. A clear&nbsp;answer.</h2>
    </div>
    <ScanFlow />

    <article className="feat">
      <div className="shot g-mint">
        <div className="ui scan-ui">
          <div className="sc-top">Reading the strip<span className="mono">3 of 3</span></div>
          <div className="sc-vf">
            <span className="sc-corners" aria-hidden="true"><i /><i /><i /><i /></span>
            <div className="foil">
              <div className="f-l">
                <div className="fz"><div className="f-n">CEFAXO 200</div><div className="f-g">Cefixime Tablets IP 200mg</div></div>
                <div className="f-meta">
                  <div className="fz"><div className="f-b mono">B.No. CX24117</div></div>
                  <div className="fz"><div className="f-e mono">EXP. 06/2027</div></div>
                </div>
              </div>
              <div className="qr" aria-hidden="true">
                <svg viewBox="0 0 25 25">
                  <g fill="none" stroke="#0F171A" strokeWidth="1.4"><rect x=".7" y=".7" width="5.6" height="5.6" rx="1" /><rect x="18.7" y=".7" width="5.6" height="5.6" rx="1" /><rect x=".7" y="18.7" width="5.6" height="5.6" rx="1" /></g>
                  <g fill="#0F171A">{QR_DOTS.map(([x, y]) => <rect key={x + '-' + y} x={x} y={y} width="2" height="2" />)}</g>
                </svg>
              </div>
            </div>
          </div>
          <div className="sc-tiles">
            <div><span>Medicine<i aria-hidden="true" /></span><b>Cefaxo 200</b></div>
            <div><span>Batch<i aria-hidden="true" /></span><b className="mono">CX24117</b></div>
            <div><span>Expiry<i aria-hidden="true" /></span><b className="mono">06/2027</b></div>
          </div>
        </div>
      </div>
      <div className="txt">
        <p className="label">Scan</p>
        <h3 className="h-md blur-in">Point the camera at the&nbsp;strip</h3>
        <p>A vision model reads the name, batch number and expiry off the foil. You can still type a batch by hand.</p>
      </div>
    </article>

    <article className="feat flip">
      <div className="shot g-rose">
        <div className="ui verdicts">
          <div className="v red"><span className="vi">×</span><div><b>Matches a fake-medicine alert</b><small>Name and batch both match</small></div></div>
          <div className="v amber"><span className="vi">!</span><div><b>Matches a failed lab test</b><small>Not of standard quality</small></div></div>
          <div className="v soft"><span className="vi">?</span><div><b>This batch number is on an alert</b><small>But for a different medicine</small></div></div>
          <div className="v none"><span className="vi">–</span><div><b>Not on the alert list</b><small>That alone doesn't prove it's genuine</small></div></div>
        </div>
      </div>
      <div className="txt">
        <p className="label">Verdict</p>
        <h3 className="h-md blur-in">An honest answer, not a green&nbsp;tick</h3>
        <p>Four results, each with a next step. A warning needs both the name and the batch to match.</p>
      </div>
    </article>

    <article className="feat">
      <div className="shot g-sand">
        <LangCycle />
      </div>
      <div className="txt">
        <p className="label">Languages</p>
        <h3 className="h-md blur-in">Read in the language you&nbsp;think&nbsp;in</h3>
        <p>What the result means and what to do next, in English, Kannada or Hindi. One tap switches it.</p>
      </div>
    </article>

    <article className="feat flip">
      <div className="shot g-sky">
        <div className="ui reg-ui">
          <div className="sbox"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>CX24</div>
          <AlertRows />
        </div>
      </div>
      <div className="txt">
        <p className="label">Alert list</p>
        <h3 className="h-md blur-in">Every alert, one search&nbsp;away</h3>
        <p>I turned the regulator's monthly PDFs into one search. The real build held 1,156 alerts, up to June 2025.</p>
      </div>
    </article>
  </section>
  );
}
