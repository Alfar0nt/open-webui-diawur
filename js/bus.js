// Event bus — LOCKED contract (Planner). Named events:
// session:new, session:open, session:changed, settings:changed, theme:changed,
// tab:change, chat:start, chat:full, chat:error, tool:activity, context:inject,
// lesson:open { slug }
// (chat:stream is removed in v2 — responses render once via chat:full)
export const bus = new EventTarget();
export function emit(name, detail = {}) { bus.dispatchEvent(new CustomEvent(name, { detail })); }
export function on(name, fn) { bus.addEventListener(name, (e) => fn(e.detail)); return () => bus.removeEventListener(name, fn); }