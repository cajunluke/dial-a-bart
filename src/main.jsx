import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { precomputeStations } from './lines.js';
import App from './App.jsx';

// examine the lines and build reasonable station lists
// NOTE: this won't work for DIY lines later, but it'll be fine now
precomputeStations();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
