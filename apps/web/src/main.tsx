import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { maybeRedirectToMobileApp } from './utils/mobileRedirect.ts';
import './index.css';

if (!maybeRedirectToMobileApp()) {
  createRoot(document.getElementById('root')!).render(<App />);
}
