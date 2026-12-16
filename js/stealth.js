// Stealth helpers (W2): neutral tab titles + panic key → offline decoy tutorial page.
export const TITLES = {
  home: 'W3Schools Online Web Tutorials',
  tutorial: 'SQL Tutorial',
};

// Static labels must never contain these words (the user's own query may).
export const FORBIDDEN = /\b(AI|chat|bot|LLM|assistant)\b/i;

const MAX_TITLE = 60;

export function deriveTitle(query) {
  const t = String(query ?? '').replace(/\s+/g, ' ').trim();
  if (!t) return 'New Tutorial';
  if (t.length <= MAX_TITLE) return t;
  const cut = t.slice(0, MAX_TITLE);
  const sp = cut.lastIndexOf(' ');
  return (sp > 30 ? cut.slice(0, sp) : cut).trim();
}

export function applyNeutralTitle(topic) {
  const label = TITLES[topic] || TITLES.tutorial;
  if (typeof document !== 'undefined') document.title = label;
  return label;
}

let installed = false;

export function installPanicKey() {
  if (installed || typeof document === 'undefined') return;
  installed = true;
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.shiftKey && (e.code === 'KeyX' || e.key?.toLowerCase() === 'x')) {
      e.preventDefault();
      triggerPanic();
    }
  });
}

const SHELL_MOUNTS = [
  '#top-bar-mount', '#sub-nav-mount', '#sidebar-mount', '#article-mount',
  '#rail-mount', '#footer-mount', '#cookie-mount', '#modal-root',
  '#view1', '#view2', // legacy v1 shells, harmless if absent
];

export async function triggerPanic() {
  try {
    const chat = await import('./chat.js'); // no static cycle with stealth
    chat.abortAll?.();
  } catch { /* nothing in flight */ }

  if (typeof document !== 'undefined') {
    for (const sel of SHELL_MOUNTS) document.querySelector(sel)?.setAttribute('hidden', '');
    document.getElementById('decoy-root')?.removeAttribute('hidden');
    applyNeutralTitle('tutorial');
  }
  try { history.replaceState(null, '', '/sql/'); } catch { /* file:// or blocked */ }
}
