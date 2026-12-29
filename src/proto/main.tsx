import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import Proto from './Proto';
import './proto.css';

// On phones the page shows the app full width with no fake phone frame,
// so the app hides its own status bar and home bar.
if (new URLSearchParams(location.search).get('embed') === 'card') document.documentElement.classList.add('embed-card');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Proto />
  </StrictMode>
);
