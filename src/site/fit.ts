/* Type fitting: keeps each heading on one line on phones and holds
   subtext to a set number of lines on every screen. Runs before the
   reveal animations split the text into lines. */

const PHONE = '(max-width:760px)';
// Each group shares one size, so headings of the same rank match.
// [selector, fit on desktop too]
const HEADS: [string, boolean][] = [
  ['.sec-hd h2, .num-hd h2', false],
  ['.feat .txt h3', true],
];
// [selector, max lines on desktop, max lines on phone, smallest size in px]
const BODIES: [string, number, number, number][] = [
  ['.hero-sub', 2, 2, 15],
  ['.sec-lede', 2, 2, 14.5],
  ['.feat .txt p:not(.label)', 2, 3, 14.5],
];

function lineCount(el: HTMLElement) {
  const lh = parseFloat(getComputedStyle(el).lineHeight);
  return Math.round(el.getBoundingClientRect().height / lh);
}

function fitHeads() {
  const phone = matchMedia(PHONE).matches;
  HEADS.forEach(([sel, desk]) => {
    const els = [...document.querySelectorAll<HTMLElement>(sel)];
    els.forEach((el) => { el.style.fontSize = ''; el.style.whiteSpace = ''; });
    if (!phone && !desk) return;
    let size = Infinity;
    els.forEach((el) => {
      el.style.whiteSpace = 'nowrap';
      const box = el.parentElement!;
      const cs = getComputedStyle(box);
      const avail = Math.min(box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), el.clientWidth || Infinity);
      const base = parseFloat(getComputedStyle(el).fontSize);
      const natural = el.scrollWidth;
      size = Math.min(size, natural > avail ? base * (avail / natural) * 0.98 : base);
    });
    const px = `${Math.floor(size * 10) / 10}px`;
    els.forEach((el) => { el.style.fontSize = px; });
  });
}

function fitBodies() {
  const phone = matchMedia(PHONE).matches;
  BODIES.forEach(([sel, desk, ph, min]) => {
    const max = phone ? ph : desk;
    document.querySelectorAll<HTMLElement>(sel).forEach((el) => {
      el.style.fontSize = '';
      let size = parseFloat(getComputedStyle(el).fontSize);
      while (lineCount(el) > max && size > min) {
        size -= 0.5;
        el.style.fontSize = `${size}px`;
      }
    });
  });
}

export function fitType() {
  fitHeads();
  fitBodies();
  let w = innerWidth;
  // Headings refit on resize; body text keeps its split lines from load.
  addEventListener('resize', () => {
    if (innerWidth === w) return;
    w = innerWidth;
    fitHeads();
  });
}
