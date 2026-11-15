// Dark mode, following the system, powered by Gmail Auto Dark Mode
// (vendor/gmail-auto-dark-mode/content.js, which loads right after this file).
//
// Runs at document_start in Gmail and in the Google frames embedded in it. It
// reads the on/off setting into window.gxDarkModeEnabled, which the vendored
// script checks, and asks that script to re-apply whenever the setting changes.

(function () {
  'use strict';

  function apply(value) {
    window.gxDarkModeEnabled = gxNormaliseDarkMode(value) === 'auto';
    if (typeof window.gxAutoDarkRefresh === 'function') window.gxAutoDarkRefresh();
  }

  chrome.storage.sync.get(
    { [GX_STORAGE_KEYS.darkMode]: GX_DEFAULT_DARK_MODE },
    (stored) => apply(stored[GX_STORAGE_KEYS.darkMode])
  );

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'sync' && changes[GX_STORAGE_KEYS.darkMode]) {
      apply(changes[GX_STORAGE_KEYS.darkMode].newValue);
    }
  });
})();
