// src/utils/chunkReload.js
//
// Recovers from "stale version" crashes after a new deploy.
//
// Every build gives each lazily-loaded page file a new hashed name (e.g.
// HomePage-AbC123.js) and the old files disappear from Cloudflare Pages. A
// tab (or a browser-cached index.html) from BEFORE the deploy still asks for
// the old names; Pages answers those with index.html (the SPA fallback in
// public/_redirects), the import fails, and the app would show the
// ErrorBoundary's "Something went wrong" screen. Reloading once fetches the
// new index.html, whose file names exist — so we do that automatically.
//
// Guarded with a timestamp in sessionStorage so a genuinely broken file can
// never cause a reload loop: at most one automatic reload per 10 seconds,
// after which the normal error screen is shown.

const STORAGE_KEY = 'advika:chunk-reload-at';
const MIN_GAP_MS = 10000;

const CHUNK_ERROR_PATTERNS = [
  /Failed to fetch dynamically imported module/i, // Chrome / Edge
  /error loading dynamically imported module/i, // Firefox
  /Importing a module script failed/i, // Safari
  /Unable to preload CSS/i, // Vite CSS preload
  /Loading (CSS )?chunk [\w-]+ failed/i,
  /is not a valid JavaScript MIME type/i,
  /Expected a JavaScript.*module script/i,
];

export function isChunkLoadError(error) {
  if (!error) return false;
  if (error.name === 'ChunkLoadError') return true;
  const message = String(error.message || error);
  return CHUNK_ERROR_PATTERNS.some((re) => re.test(message));
}

/**
 * Reload the page to pick up the latest deploy — unless we already did so in
 * the last 10 seconds. Returns true if a reload was started.
 */
export function reloadOnceForNewVersion({ now = Date.now(), storage, reload } = {}) {
  const store = storage ?? (typeof window !== 'undefined' ? window.sessionStorage : null);
  const doReload = reload ?? (() => window.location.reload());
  try {
    const last = Number(store?.getItem(STORAGE_KEY) || 0);
    if (now - last < MIN_GAP_MS) return false;
    store?.setItem(STORAGE_KEY, String(now));
  } catch {
    // sessionStorage unavailable (private mode quirks) — still reload once;
    // without storage we can't loop-guard, but a reload that then fails
    // again simply lands on the normal error screen.
  }
  doReload();
  return true;
}

/** Wire up Vite's own signal for a failed lazy import (see vite docs: "Load Error Handling"). */
export function installChunkReloadHandler(target = typeof window !== 'undefined' ? window : null) {
  if (!target) return;
  target.addEventListener('vite:preloadError', (event) => {
    if (reloadOnceForNewVersion()) event.preventDefault();
  });
}
