import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import { useRef } from 'react';

const LANGS = [
  { key: 'en', name: 'English', line: 'This batch matches the drug regulator’s fake-medicine alert.', steps: ['Don’t take it. Show it to a pharmacist.', 'Keep the strip and the bill.'] },
  { key: 'kn', name: 'ಕನ್ನಡ', line: 'ಈ ಬ್ಯಾಚ್ ಔಷಧ ನಿಯಂತ್ರಕರ ನಕಲಿ ಔಷಧ ಎಚ್ಚರಿಕೆಗೆ ಹೊಂದಿಕೆಯಾಗುತ್ತದೆ.', steps: ['ಔಷಧ ತೆಗೆದುಕೊಳ್ಳಬೇಡಿ, ಫಾರ್ಮಸಿಸ್ಟ್‌ಗೆ ತೋರಿಸಿ', 'ಸ್ಟ್ರಿಪ್ ಮತ್ತು ಬಿಲ್ ಇಟ್ಟುಕೊಳ್ಳಿ'] },
  { key: 'hi', name: 'हिन्दी', line: 'यह बैच ड्रग रेगुलेटर की नकली दवा वाली चेतावनी से मेल खाता है।', steps: ['दवा न लें, फ़ार्मासिस्ट को दिखाएँ', 'पत्ता और बिल संभाल कर रखें'] },
];

/** The language card: switches language on its own while in view, or on a tap. */
export function LangCycle() {
  const [i, setI] = useState(0);
  const [held, setHeld] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: '-20% 0px' });
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!inView || held || reduced) return;
    const t = setInterval(() => setI((n) => (n + 1) % LANGS.length), 2600);
    return () => clearInterval(t);
  }, [inView, held, reduced]);
  const l = LANGS[i];
  return (
    <div className="ui lang-ui" ref={ref}>
      <div className="seg" role="tablist" aria-label="Language">
        {LANGS.map((x, n) => (
          <button key={x.key} type="button" role="tab" aria-selected={n === i} className={n === i ? 'on' : ''} onClick={() => { setI(n); setHeld(true); }}>
            {n === i && <motion.i layoutId="seg-on" className="seg-on" transition={{ type: 'spring', bounce: 0.15, duration: 0.45 }} />}
            <span>{x.name}</span>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={l.key} lang={l.key} initial={{ opacity: 0, y: 8, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -8, filter: 'blur(6px)' }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}>
          <p className="hi">{l.line}</p>
          <ul>{l.steps.map((s) => <li key={s}>{s}</li>)}</ul>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
