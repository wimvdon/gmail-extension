let lastRightClickedMessage = null;

function getAccountEmail() {
  // The Google account switcher button exposes the signed-in address in its
  // aria-label, e.g. "Google-account: Name (email@domain.com)", regardless of
  // UI language. The link's href has changed across Gmail versions (it used to
  // point at SignOutOptions), so match on the aria-label pattern instead: any
  // element whose label contains an email in parentheses.
  for (const el of document.querySelectorAll('[aria-label]')) {
    const match = el.getAttribute('aria-label')?.match(/\(([^()\s]+@[^()\s]+)\)/);
    if (match) return match[1];
  }
  return null;
}

// Extract the thread token from the URL hash and return it with
// a folder-independent prefix so the link works from any label.
// Gmail hash format: #<folder>/<token>
function getTokenFromUrl() {
  const hash = location.hash.replace(/^#/, '');
  const parts = hash.split('/');
  // Last non-empty segment is the token (e.g. "FMfcgzQ...")
  for (let i = parts.length - 1; i >= 0; i--) {
    if (parts[i]) return `all/${parts[i]}`;
  }
  return null;
}

function findMessageElement(target) {
  return target instanceof Element
    ? target.closest('[data-legacy-message-id], [data-message-id]')
    : null;
}

function copyToClipboard(text) {
  if (typeof text !== 'string' || !text) {
    return Promise.reject(new Error('Nothing to copy'));
  }

  // clipboardWrite normally makes the modern API reliable for the extension.
  // Keep a fallback for Gmail/browser combinations where it is unavailable.
  if (navigator.clipboard?.writeText) {
    return Promise.resolve()
      .then(() => navigator.clipboard.writeText(text))
      .catch(() => legacyCopy(text));
  }
  return legacyCopy(text);
}

function legacyCopy(text) {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();

  try {
    if (!document.execCommand('copy')) throw new Error('Copy command failed');
    return Promise.resolve();
  } catch (error) {
    return Promise.reject(error);
  } finally {
    textarea.remove();
  }
}

document.addEventListener('contextmenu', (event) => {
  const messageEl = findMessageElement(event.target);
  if (!messageEl) {
    lastRightClickedMessage = null;
    return;
  }
  const token = getTokenFromUrl();
  lastRightClickedMessage = token ? { token, email: getAccountEmail() } : null;
}, true);

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'GET_LAST_MESSAGE_DATA') {
    sendResponse(lastRightClickedMessage);
    return;
  }
  if (message.type === 'COPY_TO_CLIPBOARD') {
    copyToClipboard(message.url)
      .then(() => sendResponse({ ok: true }))
      .catch((err) => sendResponse({ ok: false, error: err.message }));
    return true;
  }
});
