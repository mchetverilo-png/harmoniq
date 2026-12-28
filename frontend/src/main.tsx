import '@fontsource-variable/manrope/index.css';
import '@fontsource/merienda/700.css';
import './styles/variables.css';
import './styles/global.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
