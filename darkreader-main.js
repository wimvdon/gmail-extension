// Runs in Gmail's own page context ("world": "MAIN"), after the vendored
// Dark Reader library and its Gmail fixes.
//
// Dark Reader replaces chrome.runtime messaging with its own stand-in when it
// loads. In the extension's isolated world that would intercept the
// permalink messages, so the library lives here instead, where it cannot see
// the extension's chrome object. darkmode.js (isolated world) passes the
// setting over as an attribute on <html>; this script only watches it.

(function () {
  'use strict';

  const ATTRIBUTE = 'data-gx-dark-mode';
  let following = false;

  // Fetch cross-origin stylesheets with the page's own fetch, so Dark Reader
  // can analyse them instead of failing on its default CORS guard.
  DarkReader.setFetchMethod(window.fetch.bind(window));

  function update() {
    const shouldFollow = document.documentElement.getAttribute(ATTRIBUTE) === 'auto';
    if (shouldFollow === following) return;
    following = shouldFollow;
    // auto() enables Dark Reader while the system is dark and switches it on
    // and off with the system; auto(false) stops that and disables it.
    if (following) DarkReader.auto({}, GX_DARKREADER_GMAIL_FIX);
    else DarkReader.auto(false);
  }

  new MutationObserver(update).observe(document.documentElement, {
    attributes: true,
    attributeFilter: [ATTRIBUTE],
  });
  update();
})();
