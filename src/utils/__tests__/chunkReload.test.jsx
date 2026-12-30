import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { isChunkLoadError, reloadOnceForNewVersion, installChunkReloadHandler } from '@/utils/chunkReload';

vi.mock('@/utils/errorHandler', () => ({ handleError: vi.fn() }));

const memoryStorage = () => {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) };
};

describe('isChunkLoadError', () => {
  it.each([
    'Failed to fetch dynamically imported module: https://advikaauto.in/assets/HomePage-abc.js',
    'error loading dynamically imported module',
    'Importing a module script failed.',
    'Unable to preload CSS for /assets/x.css',
    "Failed to load module script: Expected a JavaScript-or-Wasm module script but the server responded with a MIME type of \"text/html\".",
  ])('recognises %s', (msg) => {
    expect(isChunkLoadError(new Error(msg))).toBe(true);
  });

  it('ignores ordinary errors', () => {
    expect(isChunkLoadError(new Error("Cannot read properties of undefined (reading 'map')"))).toBe(false);
    expect(isChunkLoadError(null)).toBe(false);
  });
});

describe('reloadOnceForNewVersion', () => {
  it('reloads, but not again within 10 seconds (no reload loop)', () => {
    const storage = memoryStorage();
    const reload = vi.fn();
    expect(reloadOnceForNewVersion({ now: 1_000_000, storage, reload })).toBe(true);
    expect(reloadOnceForNewVersion({ now: 1_005_000, storage, reload })).toBe(false);
    expect(reload).toHaveBeenCalledTimes(1);
    expect(reloadOnceForNewVersion({ now: 1_011_000, storage, reload })).toBe(true);
    expect(reload).toHaveBeenCalledTimes(2);
  });

  it('still reloads once if sessionStorage throws', () => {
    const reload = vi.fn();
    const storage = { getItem: () => { throw new Error('blocked'); }, setItem: () => {} };
    expect(reloadOnceForNewVersion({ storage, reload })).toBe(true);
    expect(reload).toHaveBeenCalledTimes(1);
  });
});

describe('vite:preloadError handler', () => {
  it('reloads and suppresses the error', () => {
    const target = new EventTarget();
    const reload = vi.fn();
    const original = window.location;
    // jsdom's location.reload is not writable — stub the whole object
    Object.defineProperty(window, 'location', { configurable: true, value: { ...original, reload } });
    window.sessionStorage.clear();
    installChunkReloadHandler(target);
    const event = new Event('vite:preloadError', { cancelable: true });
    target.dispatchEvent(event);
    expect(reload).toHaveBeenCalledTimes(1);
    expect(event.defaultPrevented).toBe(true);
    Object.defineProperty(window, 'location', { configurable: true, value: original });
  });
});

describe('ErrorBoundary', () => {
  let original;
  let reload;
  beforeEach(() => {
    original = window.location;
    reload = vi.fn();
    Object.defineProperty(window, 'location', { configurable: true, value: { ...original, reload } });
    window.sessionStorage.clear();
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => {
    Object.defineProperty(window, 'location', { configurable: true, value: original });
    vi.restoreAllMocks();
  });

  const Boom = ({ message }) => {
    throw new Error(message);
  };

  it('reloads automatically (and shows "Updating…") when an old page file fails to load', async () => {
    const { default: ErrorBoundary } = await import('@/components/Shared/ErrorBoundary');
    render(
      <ErrorBoundary>
        <Boom message="Failed to fetch dynamically imported module: /assets/HomePage-old.js" />
      </ErrorBoundary>
    );
    expect(reload).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('status')).toHaveTextContent('Updating to the latest version');
  });

  it('still shows the normal error screen for other errors', async () => {
    const { default: ErrorBoundary } = await import('@/components/Shared/ErrorBoundary');
    render(
      <ErrorBoundary>
        <Boom message="something else broke" />
      </ErrorBoundary>
    );
    expect(reload).not.toHaveBeenCalled();
    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
  });

  it('shows the normal error screen if the reload already happened (no loop)', async () => {
    window.sessionStorage.setItem('advika:chunk-reload-at', String(Date.now()));
    const { default: ErrorBoundary } = await import('@/components/Shared/ErrorBoundary');
    render(
      <ErrorBoundary>
        <Boom message="Importing a module script failed." />
      </ErrorBoundary>
    );
    expect(reload).not.toHaveBeenCalled();
    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
  });
});
