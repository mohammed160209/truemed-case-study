import { fitType } from './fit';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { startShader } from './shader';

/*
 * Motion rules followed here (from Ice's guide and the GSAP / Emil Kowalski skills):
 * - one primary moving group at a time, in reading order: eyebrow, heading, text, then the artefact
 * - wipe (clip-path) reveals for cards and panels, never a zoom; nothing scales up from 0 (min 0.9)
 * - entrances use a strong ease-out; staggers 40-60ms, a group's stagger stays under ~0.5s
 * - autoAlpha, so hidden parts don't flash or take clicks; reduced motion gets no movement
 */

gsap.registerPlugin(ScrollTrigger, SplitText);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector(s) as T | null;
const $$ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll(s)) as T[];

const OUT = 'expo.out';
const SOFT = 'power3.out';
const D = 0.7; // standard entrance on a scroll reveal

/** One timeline per block, played once when the block comes into view. */
function onView(trigger: Element, start = 'top 80%') {
  return gsap.timeline({ defaults: { ease: OUT, duration: D }, scrollTrigger: { trigger, start, once: true } });
}

/** Headings: words come into focus one after another. */
function words(el: Element, stagger = 0.04) {
  const s = new SplitText(el, { type: 'words', wordsClass: 'w' });
  return gsap.from(s.words, { autoAlpha: 0, y: 12, filter: 'blur(6px)', duration: 0.8, stagger, ease: OUT });
}

/** Body copy: lines slide up from behind a mask. */
function lines(el: Element) {
  const s = new SplitText(el, { type: 'lines', mask: 'lines', linesClass: 'ln-r' });
  return gsap.from(s.lines, { yPercent: 105, duration: 0.8, stagger: 0.06, ease: OUT });
}

/** Eyebrow labels: a short fade and lift. */
function eyebrow(el: Element) {
  return gsap.from(el, { autoAlpha: 0, y: 8, duration: 0.6, ease: SOFT });
}

/** Section header: eyebrow, then the heading word by word, then the lede line by line. */
function header(box: Element | null) {
  if (!box) return;
  const tl = onView(box, 'top 84%');
  const label = box.querySelector('.label');
  const h = box.querySelector('h2');
  const lede = box.querySelector('p:not(.label)');
  if (label) tl.add(eyebrow(label), 0);
  if (h) tl.add(words(h), label ? 0.1 : 0);
  if (lede) tl.add(lines(lede), 0.35);
}

/** Wipe a panel open from its bottom edge, like a curtain going up. */
const curtain = (radius: number) => ({
  clipPath: `inset(100% 0% 0% 0% round ${radius}px)`,
});
const open = (radius: number) => ({ clipPath: `inset(0% 0% 0% 0% round ${radius}px)` });

/** Page motion: started once React has drawn the page. */
export function initMotion(): () => void {
  const cleanups: (() => void)[] = [];
  let ctx: gsap.Context | null = null;
  const root = document.documentElement;
  const reveal = () => root.classList.remove('is-loading');

  startShader($<HTMLCanvasElement>('#shader')!, reduced);
  if (reduced) reveal();

  /* nav: full width at the top, a floating pill once the page moves */
  const nav = $('#nav')!;
  const onScroll = () => nav.classList.toggle('float', scrollY > 24);
  onScroll();
  addEventListener('scroll', onScroll, { passive: true });
  cleanups.push(() => removeEventListener('scroll', onScroll));

  if (!reduced) {
    scrollTo(0, 0);
    const lenis = new Lenis({ lerp: 0.1, anchors: { offset: -88 } });
    lenis.on('scroll', ScrollTrigger.update);
    const raf = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    cleanups.push(() => {
      gsap.ticker.remove(raf);
      lenis.destroy();
    });
  }

  // Wait for fonts (so text splits on its real line breaks), but never more than 1.2s.
  const fontsReady = Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]);

  fontsReady.then(() => {
    fitType();
    ctx = gsap.context(() => {
      if (reduced) {
        ScrollTrigger.refresh();
        return;
      }

      /* ================= PAGE LOAD: top to bottom, in reading order ================= */
      const heroH = new SplitText('.hero h1', { type: 'words', wordsClass: 'w' });
      const heroP = new SplitText('.hero-sub', { type: 'lines', mask: 'lines', linesClass: 'ln-r' });
      const load = gsap.timeline({ defaults: { ease: OUT } });
      load
        .from('#shader', { autoAlpha: 0, duration: 1.2, ease: 'power2.out' }, 0)
        .from('.nav-in', { autoAlpha: 0, y: -14, duration: 0.7 }, 0.1)
        .from(heroH.words, { autoAlpha: 0, y: 18, filter: 'blur(10px)', duration: 0.9, stagger: 0.06 }, 0.25)
        .from(heroP.lines, { yPercent: 105, duration: 0.8, stagger: 0.08 }, 0.65)
        .from('.ctas .btn', { autoAlpha: 0, y: 14, duration: 0.6, stagger: 0.07, ease: SOFT }, 0.85)
        .from('.dash-wrap', { autoAlpha: 0, y: 90, duration: 1.2 }, 1.0);

      // The console's insides: chained onto the load if it's on screen, otherwise on scroll.
      const consoleParts = (tl: gsap.core.Timeline, at: number) =>
        tl
          .from('.d-menu li', { autoAlpha: 0, x: -12, duration: 0.5, stagger: 0.04 }, at)
          .from('.d-top > *', { autoAlpha: 0, y: 8, duration: 0.5, stagger: 0.06 }, at + 0.05)
          .from('.kpi', { autoAlpha: 0, y: 14, duration: 0.6, stagger: 0.06 }, at + 0.15)
          .from('.bars div', { scaleY: 0.04, transformOrigin: '50% 100%', duration: 0.8, stagger: 0.05 }, at + 0.35)
          .from('.donut-ring', { autoAlpha: 0, rotate: -90, scale: 0.9, transformOrigin: '50% 50%', duration: 0.9 }, at + 0.4)
          .from('.donut li', { autoAlpha: 0, x: 10, duration: 0.45, stagger: 0.05 }, at + 0.5)
          .from('.panel.scans tbody tr', { autoAlpha: 0, y: 8, duration: 0.45, stagger: 0.05 }, at + 0.55)
          .from('.stale', { clipPath: 'inset(0% 100% 0% 0% round 10px)', duration: 0.8 }, at + 0.65)
          .from('.panel.feed li', { autoAlpha: 0, x: 12, duration: 0.45, stagger: 0.06 }, at + 0.75)
          .from('.dash-cap', { autoAlpha: 0, y: 6, duration: 0.5 }, at + 0.9);
      const dash = $('.dash-wrap');
      if (dash && dash.getBoundingClientRect().top < innerHeight) consoleParts(load, 1.45);
      else if (dash) consoleParts(onView(dash, 'top 70%'), 0);

      // Everything is now in its starting state: show the page.
      reveal();

      // Console flattens out of its tilt as it scrolls up into view.
      gsap.fromTo(
        '#dashTilt',
        { rotateX: 18, scale: 0.94 },
        { rotateX: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: '.dash-wrap', start: 'top 85%', end: 'top 12%', scrub: 0.6 } }
      );

      /* ================= SECTION HEADERS ================= */
      $$('.num-hd, .sec-hd').forEach(header);

      /* ================= PROBLEM CARDS (the cards rise with Motion) ================= */
      const numRow = $('.num-row');
      if (numRow) {
        onView(numRow, 'top 82%')
          .from('.num .ico', { autoAlpha: 0, scale: 0.9, y: 8, duration: 0.6, stagger: 0.07, ease: SOFT }, 0.2)
          .from('.num b', { autoAlpha: 0, y: 10, filter: 'blur(6px)', stagger: 0.07 }, 0.3)
          .from('.num p', { autoAlpha: 0, y: 8, stagger: 0.07 }, 0.4)
          .from('.num small', { autoAlpha: 0, stagger: 0.07 }, 0.5);
      }

      /* ================= HOW A SCAN WORKS: each step lights up in turn ================= */
      const flow = $('.flow');
      if (flow) {
        onView(flow, 'top 84%')
          .from('.flow-dot', { autoAlpha: 0, scale: 0.9, y: 10, duration: 0.6, stagger: 0.12, ease: SOFT }, 0)
          .from('.flow-node b, .flow-node small', { autoAlpha: 0, y: 6, duration: 0.5, stagger: 0.04 }, 0.12)
          .from('.flow > svg', { autoAlpha: 0, duration: 0.8 }, 0.45);
      }

      /* ================= FEATURES ================= */
      // The tinted card wipes up from its bottom edge, the app screen rises onto it,
      // then its contents arrive the way they would in the app. The text follows the card.
      $$('.feat').forEach((f) => {
        const shot = f.querySelector('.shot')!;
        const ui = f.querySelector('.ui')!;
        const tl = onView(f, 'top 74%');
        tl.fromTo(shot, curtain(28), { ...open(28), duration: 1, ease: 'expo.inOut' }, 0)
          .from(ui, { autoAlpha: 0, yPercent: 14, duration: 0.9 }, 0.35);

        if (f.querySelector('.scan-ui')) {
          // Scan: the reader frame settles, each field it found gets tagged, then the list checks off.
          tl.from($$('.sc-top', f), { autoAlpha: 0, y: -6, duration: 0.5 }, 0.6)
            .from($$('.sc-corners', f), { autoAlpha: 0, scale: 1.06, duration: 0.6, ease: SOFT }, 0.65)
            .from($$('.fz', f), { outlineColor: 'transparent', borderColor: 'rgba(16,185,129,0)', backgroundColor: 'rgba(16,185,129,0)', duration: 0.4, stagger: 0.14 }, 0.85)
            .from($$('.sc-tiles > div', f), { autoAlpha: 0, y: 10, duration: 0.5, stagger: 0.14 }, 0.95)
            .from($$('.sc-tiles i', f), { autoAlpha: 0, scale: 0.9, duration: 0.3, stagger: 0.14 }, 1.2);
        }
        if (f.querySelector('.verdicts')) {
          // Verdict: four results stack in, most serious first.
          tl.from($$('.v', f), { autoAlpha: 0, y: 14, duration: 0.55, stagger: 0.06 }, 0.7);
        }
        if (f.querySelector('.lang-ui')) {
          // Languages: the switch appears, then the message under it.
          tl.from($$('.seg', f), { autoAlpha: 0, y: 8, duration: 0.5 }, 0.7)
            .from($$('.lang-ui > div:last-child', f), { autoAlpha: 0, y: 8, filter: 'blur(4px)', duration: 0.6 }, 0.82);
        }
        if (f.querySelector('.reg-ui')) {
          // Alert list: the search box draws out to its full width, then its results rise in one by one.
          tl.from($$('.sbox', f), { clipPath: 'inset(0% 100% 0% 0% round 12px)', duration: 0.7 }, 0.7)
            .from($$('.reg-rows > div', f), { autoAlpha: 0, y: 18, scale: 0.97, duration: 0.7, stagger: 0.16, ease: SOFT }, 1.1);
        }

        const label = f.querySelector('.txt .label');
        const h3 = f.querySelector('.txt h3');
        const p = f.querySelector('.txt p:not(.label)');
        if (label) tl.add(eyebrow(label), 0.25);
        if (h3) tl.add(words(h3), 0.35);
        if (p) tl.add(lines(p), 0.6);

        // The app screen drifts a little slower than its card: a light parallax (uses y; the reveal uses yPercent).
        gsap.fromTo(ui, { y: 24 }, { y: -24, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
      });

      /* ================= BENTO: tiles rise, then each drawing assembles its own way ================= */
      const bento = $('.bento');
      if (bento) {
        onView(bento, 'top 80%')
          .from('.bento .tile', { autoAlpha: 0, y: 28, stagger: 0.07 }, 0)
          .from('.tile.app .app-dev', { y: 90, duration: 1.1, ease: 'expo.out' }, 0.15)
          .from('.as-verdict', { clipPath: 'inset(0% 0% 100% 0% round 18px)', duration: 0.8, ease: 'expo.inOut' }, 0.55)
          .from('.as-verdict > *', { autoAlpha: 0, y: 8, duration: 0.45, stagger: 0.06 }, 0.85)
          .from('.as-card', { autoAlpha: 0, y: 14, duration: 0.55, stagger: 0.08 }, 0.9)
          .from('.as-rows > div', { autoAlpha: 0, x: -6, duration: 0.4, stagger: 0.05 }, 1.0)
          .from('.tile.codes .art g:first-child rect', { autoAlpha: 0, scale: 0.9, transformOrigin: '50% 50%', duration: 0.35, stagger: 0.025 }, 0.35)
          .from('.tile.codes .art path', { autoAlpha: 0, x: -8, duration: 0.5, stagger: 0.1 }, 0.55)
          .from('.tile.feed .art g', { autoAlpha: 0, y: 14, duration: 0.6, stagger: 0.1 }, 0.4)
          .from('.tile.shops .art path:first-child', { autoAlpha: 0, y: -14, duration: 0.6, ease: SOFT }, 0.45)
          .from('.bento .tag', { autoAlpha: 0, y: 6, duration: 0.45, stagger: 0.06 }, 0.45)
          .from('.bento .tile h3, .bento .tile p', { autoAlpha: 0, y: 8, duration: 0.5, stagger: 0.04 }, 0.5);
      }

      /* ================= LESSONS ================= */
      const lg = $('.learn-grid');
      if (lg) {
        onView(lg, 'top 82%')
          .from('.lcard', { autoAlpha: 0, y: 28, stagger: 0.08 }, 0)
          .from('.lcard .ln', { autoAlpha: 0, scale: 0.9, duration: 0.45, stagger: 0.08, ease: SOFT }, 0.2)
          .from('.lcard h3', { autoAlpha: 0, y: 8, filter: 'blur(4px)', stagger: 0.08 }, 0.25)
          .from('.lcard p', { autoAlpha: 0, y: 8, stagger: 0.08 }, 0.35);
      }

      /* ================= BEYOND MEDICINE: a wave across the grid ================= */
      const ug = $('.use-grid');
      if (ug) {
        const grid = { each: 0.06, grid: [2, 3] as [number, number], from: 'start' as const };
        onView(ug, 'top 85%')
          .from('.use', { autoAlpha: 0, y: 20, stagger: grid }, 0)
          .from('.use .ui-ic', { autoAlpha: 0, scale: 0.9, duration: 0.5, stagger: grid, ease: SOFT }, 0.12);
      }

      /* ================= FOOTER ================= */
      const ft = $('.ft');
      if (ft) {
        onView($('.ft-grid')!, 'top 90%')
          .from('.ft-brand > *', { autoAlpha: 0, y: 12, stagger: 0.06 }, 0)
          .from('.ft-social a', { autoAlpha: 0, y: 6, duration: 0.45, stagger: 0.05 }, 0.25)
          .from('.ft-col h4', { autoAlpha: 0, y: 6, stagger: 0.06 }, 0.1)
          .from('.ft-col li', { autoAlpha: 0, y: 8, duration: 0.45, stagger: 0.035 }, 0.18)
          .from('.ft-rule', { scaleX: 0, duration: 1, ease: 'expo.inOut' }, 0.35)
          .from('.ft-credit > *', { autoAlpha: 0, y: 6, stagger: 0.08 }, 0.6);
        // The scene's layers rise at different speeds, nearest fastest.
        const art = $('.ft-art');
        if (art) {
          const st = { trigger: art, start: 'top bottom', end: 'bottom bottom', scrub: 0.8 };
          gsap.fromTo('.l-sky', { y: -30, autoAlpha: 0.3 }, { y: 0, autoAlpha: 1, ease: 'none', scrollTrigger: st });
          gsap.fromTo('.l-far', { y: 50 }, { y: 0, ease: 'none', scrollTrigger: st });
          gsap.fromTo('.l-mid', { y: 90 }, { y: 0, ease: 'none', scrollTrigger: st });
          gsap.fromTo('.l-near', { y: 150 }, { y: 0, ease: 'none', scrollTrigger: st });
        }
      }

      ScrollTrigger.refresh();
      // Motion's scroll-linked parts measure on resize, so nudge them once the layout has settled.
      requestAnimationFrame(() => dispatchEvent(new Event('resize')));
    });
  });

  return () => {
    ctx?.revert();
    reveal();
    cleanups.forEach((f) => f());
  };
}
