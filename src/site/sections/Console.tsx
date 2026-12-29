import type React from 'react';
import { CountUp } from '@/components/count-up';

export function Console() {
  return (
    <div className="dash-wrap" id="console">
      <div className="dash-tilt" id="dashTilt">
        <div className="dash" role="img" aria-label="TrueMed console for pharmacies, with invented demo data: 2,418 strips scanned this week, 37 flagged, 4 matched fake-medicine alerts, and a warning that the alert list is six months old.">
          <aside className="d-side">
            <div className="d-brand"><svg viewBox="0 0 128 128"><g transform="rotate(42 64 64)"><path d="M38 64V36a26 26 0 0 1 52 0v28z" fill="#047857"/><path d="M38 64v28a26 26 0 0 0 52 0V64z" fill="#0F171A"/></g></svg>TrueMed <em>Console</em></div>
            <ul className="d-menu">
              <li className="on"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>Overview</li>
              <li><svg viewBox="0 0 24 24"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M4 12h16"/></svg>Scans</li>
              <li><svg viewBox="0 0 24 24"><path d="M12 3l9 16H3z"/><path d="M12 10v4M12 17v.5"/></svg>Alerts<b>3</b></li>
              <li><svg viewBox="0 0 24 24"><path d="M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8M12 13v8"/></svg>Batches</li>
              <li><svg viewBox="0 0 24 24"><path d="M4 9l1.5-5h13L20 9M4 9h16v11H4zM9 20v-6h6v6"/></svg>Stores</li>
              <li><svg viewBox="0 0 24 24"><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/></svg>Reports</li>
            </ul>
            <div className="d-org"><span className="av">DP</span><div><b>Demo Pharmacy Group</b><small>6 stores</small></div></div>
          </aside>
          <div className="d-main">
            <div className="d-top">
              <div><h3>Overview</h3><p>Scans across all stores, last 7 days</p></div>
              <div className="d-tools">
                <span className="d-search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>Search medicine or batch</span>
                <span className="d-chip"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>Last 7 days</span>
                <span className="d-demo">Demo data</span>
              </div>
            </div>

            <div className="d-kpis">
              <div className="kpi"><span>Strips scanned</span><b><CountUp to={2418} from={2160} duration={1.6} delay={1.9} immediate /></b><i className="up">+12% on last week</i></div>
              <div className="kpi"><span>Flagged for review</span><b><CountUp to={37} from={18} duration={1.5} delay={2.0} immediate /></b><i>1.5% of scans</i></div>
              <div className="kpi"><span>Fake-medicine matches</span><b className="red"><CountUp to={4} from={0} duration={1.2} delay={2.1} immediate /></b><i>Pulled from shelves</i></div>
              <div className="kpi warn"><span>Alert list updated</span><b>Jun 2025</b><i>6 months old</i></div>
            </div>

            <div className="d-grid">
              <div className="panel chart">
                <div className="p-hd"><b>Scans per day</b><span className="lg"><i className="c1"></i>Not on list <i className="c2"></i>Flagged</span></div>
                <div className="bars">
                  <div style={{'--h':'68%','--f':'6%'} as React.CSSProperties}><span>Mon</span></div>
                  <div style={{'--h':'64%','--f':'4%'} as React.CSSProperties}><span>Tue</span></div>
                  <div style={{'--h':'74%','--f':'8%'} as React.CSSProperties}><span>Wed</span></div>
                  <div style={{'--h':'79%','--f':'5%'} as React.CSSProperties}><span>Thu</span></div>
                  <div style={{'--h':'88%','--f':'11%'} as React.CSSProperties}><span>Fri</span></div>
                  <div style={{'--h':'84%','--f':'7%'} as React.CSSProperties}><span>Sat</span></div>
                  <div style={{'--h':'68%','--f':'5%'} as React.CSSProperties}><span>Sun</span></div>
                </div>
              </div>
              <div className="panel donut">
                <div className="p-hd"><b>Results</b></div>
                <div className="donut-row">
                  <svg viewBox="0 0 120 120" className="donut-ring"><circle cx="60" cy="60" r="46" fill="none" stroke="#E7EEEA" strokeWidth="14"/><circle cx="60" cy="60" r="46" fill="none" stroke="#10B981" strokeWidth="14" strokeDasharray="276.6 289" transform="rotate(-90 60 60)" strokeLinecap="round"/><circle cx="60" cy="60" r="46" fill="none" stroke="#F59E0B" strokeWidth="14" strokeDasharray="6 289" strokeDashoffset="-279" transform="rotate(-90 60 60)"/><circle cx="60" cy="60" r="46" fill="none" stroke="#BE123C" strokeWidth="14" strokeDasharray="3 289" strokeDashoffset="-286" transform="rotate(-90 60 60)"/><text x="60" y="58" textAnchor="middle">98.5%</text><text x="60" y="74" textAnchor="middle" className="s">not on a list</text></svg>
                  <ul>
                    <li><i style={{background:'#10B981'} as React.CSSProperties}></i>Not on the list<b>2,381</b></li>
                    <li><i style={{background:'#FCD34D'} as React.CSSProperties}></i>Check the name<b>28</b></li>
                    <li><i style={{background:'#F59E0B'} as React.CSSProperties}></i>Failed lab test<b>5</b></li>
                    <li><i style={{background:'#BE123C'} as React.CSSProperties}></i>Fake alert<b>4</b></li>
                  </ul>
                </div>
              </div>
              <div className="panel scans">
                <div className="p-hd"><b>Recent scans</b><span className="link">View all</span></div>
                <table>
                  <thead><tr><th>Time</th><th>Medicine</th><th>Batch</th><th>Store</th><th>Result</th></tr></thead>
                  <tbody>
                    <tr><td>10:42</td><td>Cefaxo 200</td><td className="mono">CX24117</td><td>Store 02</td><td><span className="pill red">Fake alert</span></td></tr>
                    <tr><td>10:38</td><td>Paracin 650</td><td className="mono">PC25A09</td><td>Store 05</td><td><span className="pill ok">Not on list</span></td></tr>
                    <tr><td>10:31</td><td>Glucofine 500</td><td className="mono">3305</td><td>Store 01</td><td><span className="pill soft">Check the name</span></td></tr>
                    <tr><td>10:25</td><td>Dexorin</td><td className="mono">DX24L220</td><td>Store 03</td><td><span className="pill amber">Failed test</span></td></tr>
                    <tr><td>10:19</td><td>Amlovia 5</td><td className="mono">AM25K14</td><td>Store 02</td><td><span className="pill ok">Not on list</span></td></tr>
                  </tbody>
                </table>
              </div>
              <div className="panel feed">
                <div className="p-hd"><b>Latest alerts</b><span className="link">Sync</span></div>
                <div className="stale"><svg viewBox="0 0 24 24"><path d="M12 3l9 16H3z"/><path d="M12 10v4M12 17v.5"/></svg>The regulator's list can't sync on its own yet. Last list: Jun 2025.</div>
                <ul>
                  <li><b>Cefaxo 200</b><span className="mono">CX24117</span><span className="pill red">Fake</span></li>
                  <li><b>Montika LC</b><span className="mono">ML25A14</span><span className="pill amber">Failed test</span></li>
                  <li><b>Zincova</b><span className="mono">ZC24F18</span><span className="pill amber">Failed test</span></li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
      <p className="dash-cap">A concept console for pharmacy chains. Every name and number is invented.</p>
    </div>
  );
}
