import './index.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { VisualizerApp } from './cube/VisualizerApp';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <VisualizerApp />
  </StrictMode>
);
