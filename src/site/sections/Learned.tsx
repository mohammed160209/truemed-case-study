import { TextReveal } from '@/components/magicui/text-reveal';

export function Learned() {
  return (
  <>
  <TextReveal className="reveal h-[230vh]" textClassName="reveal-t">
    I set out to build a fake-medicine checker. Building it proved the app was never the hard part. The data behind it is.
  </TextReveal>
  <section className="learned" id="learned">
    <div className="sec-hd">
      <p className="label">What I learned</p>
      <h2 className="h-lg blur-in">Where the real problem&nbsp;is</h2>
    </div>
    <div className="learn-grid">
      <article className="lcard"><span className="ln">01</span><h3>A list of bad batches can't prove a good&nbsp;one</h3><p>Counterfeiters copy real batch numbers. Only the maker's own pack codes can say a pack is genuine.</p></article>
      <article className="lcard"><span className="ln">02</span><h3>The app was the easy&nbsp;part</h3><p>The records TrueMed needs sit with makers and the regulator. Getting them is a partnership problem, not a coding one.</p></article>
      <article className="lcard"><span className="ln">03</span><h3>Honest beats&nbsp;reassuring</h3><p>The app says "not on the alert list" instead of "safe", because that's all it can truthfully say today.</p></article>
    </div>
  </section>
  </>
  );
}
