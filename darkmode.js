// Dark mode that follows the system.
//
// Gmail has a good built-in Dark theme, but it is a fixed choice: it does not
// follow the device's light/dark setting. Gmail exposes no API to switch
// themes, so instead of driving its settings dialog we read which theme Gmail
// is showing and only step in when it doesn't match the wanted mode. Then the
// page is converted with an invert + hue-rotate filter (darkmode.css), with
// photos, video and canvases flipped back so they keep their real colours.
//
//   wanted   Gmail theme   result
//   dark     dark          Gmail's own Dark theme, untouched
//   dark     light         converted to dark
//   light    light         untouched
//   light    dark          converted to light
//
// Runs at document_start so the class is set before Gmail paints. The detected
// theme is cached per account (/mail/u/<n>/) in storage.local, so the first
// paint already uses the right state instead of waiting for Gmail's DOM.

(function () {
  'use strict';

  const ROOT_CLASS = 'gx-dark-invert';
  const CACHE_KEY = 'gmail_theme_cache';
  const DETECT_THROTTLE_MS = 500;

  const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
  const accountMatch = location.pathname.match(/\/mail\/u\/(\d+)/);
  const accountKey = accountMatch ? accountMatch[1] : '0';

  let mode = GX_DEFAULT_DARK_MODE;
  // Gmail's default theme is light, so that is the best guess until the page
  // or the cache says otherwise.
  let gmailTheme = 'light';
  let themeCache = {};

  function normaliseMode(value) {
    return GX_DARK_MODES.includes(value) ? value : GX_DEFAULT_DARK_MODE;
  }

  function wantedTheme() {
    if (mode === 'dark') return 'dark';
    if (mode === 'system') return systemDark.matches ? 'dark' : 'light';
    return null;
  }

  function apply() {
    const wanted = wantedTheme();
    const convert = wanted !== null && wanted !== gmailTheme;
    document.documentElement.classList.toggle(ROOT_CLASS, convert);
  }

  // --- Detecting Gmail's theme ------------------------------------------
  // Text colour is the most reliable signal: Gmail sets light text on its
  // Dark theme and on dark image themes, dark text otherwise. Background is
  // not, because image themes paint a picture behind transparent panes.
  // Computed styles ignore CSS filters, so our own conversion never feeds
  // back into the measurement.

  function relativeLuminance(cssColor) {
    const m = cssColor.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/);
    if (!m) return null;
    const [r, g, b] = m.slice(1, 4).map((v) => {
      const c = Number(v) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function detectGmailTheme() {
    const candidates = [
      document.querySelector('[role="main"]'),
      document.querySelector('[role="navigation"]'),
    ];
    for (const el of candidates) {
      if (!el) continue;
      const luminance = relativeLuminance(getComputedStyle(el).color);
      if (luminance === null) continue;
      if (luminance > 0.4) return 'dark';
      if (luminance < 0.2) return 'light';
    }
    // Gmail's loading screen or an unexpected layout: keep what we have.
    return null;
  }

  function refreshGmailTheme() {
    const detected = detectGmailTheme();
    if (!detected || detected === gmailTheme) return;
    gmailTheme = detected;
    apply();
    themeCache = { ...themeCache, [accountKey]: detected };
    chrome.storage.local.set({ [CACHE_KEY]: themeCache }, () => void chrome.runtime.lastError);
  }

  // Gmail renders progressively and swaps stylesheets when the user picks
  // another theme, so keep watching. A throttle (not a debounce) guarantees a
  // check even while Gmail mutates the DOM continuously.
  let detectTimer = null;
  const observer = new MutationObserver(() => {
    if (detectTimer !== null) return;
    detectTimer = setTimeout(() => {
      detectTimer = null;
      refreshGmailTheme();
    }, DETECT_THROTTLE_MS);
  });

  function setObserverEnabled(shouldObserve) {
    observer.disconnect();
    clearTimeout(detectTimer);
    detectTimer = null;
    if (shouldObserve) {
      observer.observe(document.documentElement, { childList: true, subtree: true });
      refreshGmailTheme();
    }
  }

  // --- Settings ----------------------------------------------------------

  function setMode(value) {
    mode = normaliseMode(value);
    setObserverEnabled(mode !== 'off');
    apply();
  }

  let pending = 2;
  function loaded() {
    if (--pending === 0) setMode(mode);
  }

  chrome.storage.sync.get(
    { [GX_STORAGE_KEYS.darkMode]: GX_DEFAULT_DARK_MODE },
    (stored) => {
      mode = normaliseMode(stored[GX_STORAGE_KEYS.darkMode]);
      loaded();
    }
  );

  chrome.storage.local.get({ [CACHE_KEY]: {} }, (stored) => {
    const cache = stored[CACHE_KEY];
    if (cache && typeof cache === 'object') {
      themeCache = cache;
      if (cache[accountKey] === 'dark' || cache[accountKey] === 'light') {
        gmailTheme = cache[accountKey];
      }
    }
    loaded();
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'sync' && changes[GX_STORAGE_KEYS.darkMode]) {
      setMode(changes[GX_STORAGE_KEYS.darkMode].newValue);
    }
  });

  systemDark.addEventListener('change', apply);

  // Storage can answer before the body is parsed; make sure a finished page
  // is measured even if nothing mutates afterwards.
  for (const event of ['DOMContentLoaded', 'load']) {
    window.addEventListener(event, () => {
      if (mode !== 'off') refreshGmailTheme();
    });
  }
})();
