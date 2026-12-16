// Bootstrap (Planner, v2 single-view). Worker modules may be absent during early phases.
import { bus, emit } from './bus.js';

async function boot() {
  let config = {};
  try { config = await (await fetch('./config.json', { cache: 'no-store' })).json(); } catch (e) { console.warn('config.json', e); }
  window.__W3_CONFIG = config;

  const saved = localStorage.getItem('w3chat.theme') || 'light';
  document.documentElement.dataset.theme = saved === 'dark' ? 'dark' : 'light';

  try { const c = await import('./chrome.js'); c.renderChrome?.(); } catch (e) { console.info('chrome.js pending', e?.message); }
  try { const a = await import('./article.js'); a.initArticle?.(); } catch (e) { console.info('article.js pending', e?.message); }
  try { const s = await import('./stealth.js'); s.installPanicKey?.(); } catch (e) { console.info('stealth.js pending', e?.message); }

  emit('app:ready');
}

boot();