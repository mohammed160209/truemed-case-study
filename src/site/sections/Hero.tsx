import type React from 'react';

import { Console } from './Console';

export function Hero() {
  return (
  <section className="hero">
    <canvas className="shader" id="shader" aria-hidden="true"></canvas>
    <div className="hero-in">
      <h1 className="h-xl blur-in">Is this medicine<br /><em className="is-real">real</em> or&nbsp;<em className="is-fake">fake?</em></h1>
      <p className="hero-sub blur-in">Scan a medicine strip. TrueMed checks the batch against India's drug alerts in seconds.</p>
      <div className="ctas">
        <a className="btn dark" href="./prototype.html">Try the prototype<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
        <a className="btn ghost" href="#case-study">Read the case study</a>
      </div>
    </div>

    {/* desktop console, rises flat as you scroll */}
    <Console />
  </section>
  );
}
