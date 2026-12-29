import { useEffect } from 'react';
import { initMotion } from './motion';
import { Nav } from './sections/Nav';
import { Hero } from './sections/Hero';
import { Problem } from './sections/Problem';
import { Features } from './sections/Features';
import { CaseStudy } from './sections/CaseStudy';
import { Learned } from './sections/Learned';
import { Uses } from './sections/Uses';
import { Footer } from './sections/Footer';

export function App() {
  useEffect(() => initMotion(), []);
  return (
    <>
      <Nav />
      <main id="top">
        <Hero />
        <Problem />
        <Features />
        <CaseStudy />
        <Learned />
        <Uses />
      </main>
      <Footer />
    </>
  );
}
