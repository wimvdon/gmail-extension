// Dark mode, following the system.
//
// darkmode.css holds the styles, scoped to a media query on
// prefers-color-scheme, so the browser switches light and dark by itself the
// moment the device does. This script only turns the feature on or off by
// setting a class on <html>. It runs at document_start so the class is in
// place before Gmail paints.

(function () {
  'use strict';

  const ROOT_CLASS = 'gx-dark-auto';

  function apply(value) {
    document.documentElement.classList.toggle(
      ROOT_CLASS,
      gxNormaliseDarkMode(value) === 'auto'
    );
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
