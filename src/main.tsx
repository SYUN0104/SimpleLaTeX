import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { initMathLive } from './editor/mathlive/setup';
import { ensureLoaded } from './state/workspace';
import './styles/theme.css';
import './styles/app.css';

initMathLive();
// Notes and the session are read before the first screen (so tabs, zoom, theme and status bar are right from the start)
ensureLoaded();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
