import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/noto-nastaliq-urdu/400.css';
import './styles.css';
import App from './App';

// ?noframe=1 hides the phone frame on wide screens (used for report screenshots).
if (new URLSearchParams(window.location.search).has('noframe')) document.documentElement.classList.add('noframe');

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
