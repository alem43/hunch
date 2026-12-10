import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Latin subsets only: the UI is English, and the full Japanese sets would add ~500 kB of CSS.
import '@fontsource/shippori-mincho-b1/latin-500.css';
import '@fontsource/shippori-mincho-b1/latin-ext-500.css';
import '@fontsource/shippori-mincho-b1/latin-800.css';
import '@fontsource/shippori-mincho-b1/latin-ext-800.css';
import '@fontsource/zen-kaku-gothic-new/latin-400.css';
import '@fontsource/zen-kaku-gothic-new/latin-ext-400.css';
import '@fontsource/zen-kaku-gothic-new/latin-500.css';
import '@fontsource/zen-kaku-gothic-new/latin-ext-500.css';
import '@fontsource/zen-kaku-gothic-new/latin-700.css';
import '@fontsource/zen-kaku-gothic-new/latin-ext-700.css';
import './index.css';
import App from './App';

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
