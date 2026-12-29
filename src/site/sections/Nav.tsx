import { useEffect, useState } from 'react';
import type React from 'react';

const LINKS: [string, string][] = [
  ['Features', '#features'],
  ['Console', '#console'],
  ['Case study', '#case-study'],
  ['What I learned', '#learned'],
];

export function Nav() {
  const [open, setOpen] = useState(false);
  // Close the phone menu on Escape, or once the page scrolls on.
  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    addEventListener('keydown', onKey);
    addEventListener('scroll', close, { passive: true, once: true });
    return () => {
      removeEventListener('keydown', onKey);
      removeEventListener('scroll', close);
    };
  }, [open]);

  return (
    <header className={`nav${open ? ' open' : ''}`} id="nav">
      <div className="nav-in">
        <a className="logo" href="#top" aria-label="TrueMed, back to top">
          <svg viewBox="0 0 128 128" aria-hidden="true"><g transform="rotate(42 64 64)"><path d="M38 64V36a26 26 0 0 1 52 0v28z" fill="#047857" /><path d="M38 64v28a26 26 0 0 0 52 0V64z" fill="#0F171A" /></g><path d="M66 43.5l8.5 8.5L92 34.5" stroke="#fff" strokeWidth="8.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg>
          <span>TrueMed</span>
        </a>
        <nav className="links" aria-label="Sections">
          {LINKS.map(([l, h]) => <a key={h} href={h}>{l}</a>)}
        </nav>
        <div className="nav-end">
          <a className="btn dark sm" href="./prototype.html"><span className="cta-long">Try the prototype</span><span className="cta-short">Try it</span></a>
          <button type="button" className="menu-btn" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="nav-sheet" onClick={() => setOpen((o) => !o)}>
            <i /><i />
          </button>
        </div>
        {/* The bar grows into the menu: the sheet's row opens from 0 to its full height. */}
        <div className="nav-sheet" id="nav-sheet" aria-hidden={!open} inert={!open || undefined}>
          <nav aria-label="Sections">
            {LINKS.map(([l, h], n) => <a key={h} href={h} style={{ '--n': n } as React.CSSProperties} onClick={() => setOpen(false)}>{l}</a>)}
          </nav>
        </div>
      </div>
    </header>
  );
}
