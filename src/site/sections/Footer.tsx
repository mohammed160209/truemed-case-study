const COLS: { title: string; links: [string, string | null][] }[] = [
  {
    title: 'The app',
    links: [
      ['Features', '#features'],
      ['Pharmacy console', '#console'],
      ['Try the prototype', './prototype.html'],
    ],
  },
  {
    title: 'Case study',
    links: [
      ['Where it stopped', '#case-study'],
      ['What I learned', '#learned'],
      ['Beyond medicine', '#uses'],
    ],
  },
  {
    title: 'Sources',
    links: [
      ['WHO, falsified medicines study, 2017', null],
      ['CDSCO, QR code FAQ', null],
      ['CDSCO, monthly drug alerts', null],
    ],
  },
];

/** Links and a hand-drawn scene: one dark green block that ends the page, sized to fit one screen. */
export function Footer() {
  return (
    <footer className="ft">
      <svg className="wave" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 90V38C180 8 360 0 540 18s360 52 540 46 270-38 360-52V90z" /></svg>

      <div className="ft-in">
        <div className="ft-grid">
          <div className="ft-brand">
            <a className="logo" href="#top" aria-label="TrueMed, back to top">
              <svg viewBox="0 0 128 128" aria-hidden="true"><g transform="rotate(42 64 64)"><path d="M38 64V36a26 26 0 0 1 52 0v28z" fill="#6EE7B7" /><path d="M38 64v28a26 26 0 0 0 52 0V64z" fill="#ECFDF5" /></g><path d="M66 43.5l8.5 8.5L92 34.5" stroke="#064E3B" strokeWidth="8.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg>
              <span>TrueMed</span>
            </a>
            <p>A fake-medicine checker built at a hackathon, and an honest look at what it would take to work for real.</p>
            <div className="ft-social">
              <a href="#top" aria-label="LinkedIn (link to be added)" className="ph-link"><svg viewBox="0 0 24 24"><path d="M6.5 9.5v8M6.5 6.5v.01M10.5 17.5v-4.5a3 3 0 0 1 6 0v4.5M10.5 9.5v8" /></svg></a>
              <a href="#top" aria-label="GitHub (link to be added)" className="ph-link"><svg viewBox="0 0 24 24"><path d="M9 19c-4 1.3-4-2-6-2.5M15 21v-3.5a3 3 0 0 0-.9-2.4c3-.3 6-1.4 6-6.5a5 5 0 0 0-1.4-3.5 4.6 4.6 0 0 0-.1-3.5s-1.1-.3-3.6 1.4a12.4 12.4 0 0 0-6.5 0C6 1.3 4.9 1.6 4.9 1.6a4.6 4.6 0 0 0-.1 3.5A5 5 0 0 0 3.4 8.6c0 5.1 3 6.2 6 6.5a3 3 0 0 0-.9 2.4V21" /></svg></a>
              <a href="#top" aria-label="Email (address to be added)" className="ph-link"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M4 7l8 6 8-6" /></svg></a>
            </div>
          </div>
          {COLS.map((c) => (
            <nav className="ft-col" key={c.title} aria-label={c.title}>
              <h4>{c.title}</h4>
              <ul>
                {c.links.map(([label, href]) => (
                  <li key={label}>{href ? <a href={href}>{label}</a> : <span>{label}</span>}</li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="ft-rule" aria-hidden="true" />
        <div className="ft-credit">
          <span>Designed and built by Mohammed at Mesa School of Business.</span>
          <span>© 2026 TrueMed. Prototype only, not medical advice.</span>
        </div>
      </div>

      <div className="ft-art" role="img" aria-label="Hand-drawn night scene: a person on a dune holds up a phone, looking across the valley at three small buildings labelled makers, chemists and regulator.">
        <picture><source media="(max-width:760px)" srcSet="./footer/m-sky.svg" /><img className="l-sky" src="./footer/sky.svg" alt="" /></picture>
        <picture><source media="(max-width:760px)" srcSet="./footer/m-far.svg" /><img className="l-far" src="./footer/far.svg" alt="" /></picture>
        <picture><source media="(max-width:760px)" srcSet="./footer/m-mid.svg" /><img className="l-mid" src="./footer/mid.svg" alt="" /></picture>
        <picture><source media="(max-width:760px)" srcSet="./footer/m-near.svg" /><img className="l-near" src="./footer/near.svg" alt="" /></picture>
      </div>
    </footer>
  );
}
