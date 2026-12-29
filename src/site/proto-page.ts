import './site.css';
import './proto-page.css';
import { gsap } from 'gsap';
import { startShader } from './shader';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
startShader(document.querySelector<HTMLCanvasElement>('#shader')!, reduced);

/* fit the 414 x 868 phone to the window */
const fit = document.getElementById('fit')!;
const device = document.getElementById('device')!;
const phoneMq = matchMedia('(max-width:760px)');
const appFrame = document.getElementById('app') as HTMLIFrameElement;
function setMode() {
  const want = phoneMq.matches ? './app.html?embed=card' : './app.html';
  if (!appFrame.getAttribute('src')?.endsWith(want.slice(1))) appFrame.setAttribute('src', want);
}
setMode();
phoneMq.addEventListener('change', () => { document.body.classList.remove('app-open'); readyReset(); setMode(); size(); });
function size() {
  if (phoneMq.matches) { fit.style.width = fit.style.height = ''; device.style.transform = ''; return; }
  const W = 414;
  const H = 868;
  const wide = innerWidth > 900;
  const s = wide ? Math.min(1, (innerHeight - 120) / H) : Math.min(1, (innerWidth - 32) / W, (innerHeight - 140) / H);
  fit.style.width = `${W * s}px`;
  fit.style.height = `${H * s}px`;
  device.style.transform = `scale(${s})`;
}
size();
addEventListener('resize', size);

/* talk to the app inside the phone */
const frame = document.getElementById('app') as HTMLIFrameElement;
let ready = false;
function readyReset() { ready = false; }
const queue: unknown[] = [];
const post = (m: unknown) => (ready ? frame.contentWindow?.postMessage(m, '*') : queue.push(m));
addEventListener('message', (e) => {
  if (e.source === frame.contentWindow && (e.data as { tm?: string })?.tm === 'ready' && !ready) {
    ready = true;
    queue.splice(0).forEach(post);
  }
});

let scanned = false;

/* phones: the app opens across the whole window; Back or the close button returns to the intro */
const body = document.body;
/** Opens the app layer. Returns how long to wait before driving the app, so it starts after the slide. */
function openApp(): number {
  if (!phoneMq.matches || body.classList.contains('app-open')) return 0;
  body.classList.add('app-open');
  history.pushState({ pp: 'app' }, '');
  (document.querySelector('.pp-close') as HTMLButtonElement | null)?.focus({ preventScroll: true });
  return reduced ? 0 : 480;
}
function closeApp() {
  if (!body.classList.contains('app-open')) return;
  if (history.state?.pp === 'app') history.back();
  else body.classList.remove('app-open');
}
addEventListener('popstate', () => body.classList.remove('app-open'));
addEventListener('keydown', (e) => { if (e.key === 'Escape') closeApp(); });
document.querySelector('[data-open]')?.addEventListener('click', () => openApp());
document.querySelector('[data-close]')?.addEventListener('click', closeApp);

document.querySelectorAll<HTMLButtonElement>('[data-do]').forEach((b) =>
  b.addEventListener('click', () => {
    const wait = openApp();
    const [cmd, arg] = (b.dataset.do || '').split(':');
    const run = () => {
      if (cmd === 'sample') {
        post({ tm: 'sample', id: arg });
        scanned = true;
      } else if (cmd === 'lang') {
        if (!scanned) {
          // scan first; the app opens the result straight in this language when the scan ends
          post({ tm: 'sample', id: 'demo-spurious-cefaxo' });
          post({ tm: 'lang', lang: arg, quiet: true });
          scanned = true;
        } else post({ tm: 'lang', lang: arg });
      } else if (cmd === 'tab') post({ tm: 'tab', tab: arg });
      else if (cmd === 'reset') {
        post({ tm: 'reset' });
        scanned = false;
      }
    };
    if (wait) setTimeout(run, wait);
    else run();
    document.querySelectorAll<HTMLElement>('[data-do]').forEach((x) => x.classList.toggle('on', x.dataset.do === b.dataset.do && cmd !== 'reset'));
  })
);

if (!reduced) {
  if (phoneMq.matches) {
    // phones: title, line, try buttons left to right, then the app card rises in
    // phones: title, line, the main button, then each step rises in turn
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.from('.pp-side h1, .pp-lede', { y: 14, autoAlpha: 0, duration: 0.7, stagger: 0.06 })
      .from('.pp-open', { y: 14, autoAlpha: 0, duration: 0.7 }, 0.14)
      .from('.tries > button:not(.reset)', { y: 16, autoAlpha: 0, duration: 0.6, stagger: 0.05 }, 0.22)
      .from('.pp-note', { autoAlpha: 0, duration: 0.6 }, 0.45);
  } else {
    gsap.from('.pp-side > *', { y: 16, opacity: 0, duration: 0.8, stagger: 0.07, ease: 'expo.out' });
    gsap.from('.pp-stage .fit', { y: 60, opacity: 0, duration: 1.1, ease: 'expo.out', delay: 0.1 });
  }
}
