// ============================================================
// MAIN — React ilovasini sahifaga ulash
// ============================================================
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';

// Oldin tanlangan mavzuni darhol qo'llash (oq ekran chaqnashini oldini oladi)
try {
  const savedTheme = localStorage.getItem('yaqinda_theme');
  if (savedTheme === 'dark') document.documentElement.classList.add('dark');
} catch {
  // localStorage mavjud bo'lmasa e'tiborsiz qoldiramiz
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
