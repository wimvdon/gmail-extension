// Dark mode, following the system, powered by Dark Reader.
//
// This isolated-world script reads the setting and hands it to
// darkreader-main.js, which runs Dark Reader in the page's own context, through
// an attribute on <html>. It runs at document_start so Dark Reader starts
// before Gmail paints.

(function () {
  'use strict';

  const ATTRIBUTE = 'data-gx-dark-mode';

  function apply(value) {
    document.documentElement.setAttribute(ATTRIBUTE, gxNormaliseDarkMode(value));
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
