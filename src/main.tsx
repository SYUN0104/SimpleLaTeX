import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { initMathLive } from './editor/mathlive/setup';
import { ensureLoaded } from './state/workspace';
import './styles/theme.css';
import './styles/app.css';

initMathLive();
// 노트·세션을 첫 화면 전에 읽는다 (탭·배율·테마·상태 표시줄이 처음부터 맞게)
ensureLoaded();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
