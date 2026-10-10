let lastRightClickedMessage = null;

const EMAIL_RE = /[^\s()<>@]+@[^\s()<>@]+\.[^\s()<>@]+/;
const TOAST_ID = 'gx-toast';

function getAccountEmail() {
  // Gmail's document title ends with the signed-in address, e.g.
  // "Inbox (3) - name@example.com - Gmail", independent of UI language.
  // Take the last match: an open thread's subject comes first in the title and
  // could itself contain an address.
  const titleMatches = [
    ...document.title.matchAll(/\s-\s([^\s()<>@]+@[^\s()<>@]+\.[^\s()<>@]+)\s-\s/g),
  ];
  if (titleMatches.length) return titleMatches[titleMatches.length - 1][1];

  // Fallback: the Google account switcher exposes the address in its
  // aria-label, e.g. "Google Account: Name (name@example.com)". Scope the
  // search to the page banner so a sender's hovercard or chip in the open
  // conversation can never be mistaken for the account.
  const banner = document.querySelector('header, [role="banner"]');
  if (!banner) return null;
  for (const el of banner.querySelectorAll('[aria-label]')) {
    const match = el.getAttribute('aria-label').match(/\(([^()\s]+@[^()\s]+)\)/);
    if (match && EMAIL_RE.test(match[1])) return match[1];
  }
  return null;
}

// The /mail/u/<n>/ index of the account in this tab, used as a fallback when
// the account email can't be read so the link still targets the right account.
function getAccountIndex() {
  const match = location.pathname.match(/\/mail\/u\/(\d+)/);
  return match ? match[1] : null;
}

// Extract the thread token from the URL hash and return it with
// a folder-independent prefix so the link works from any label.
// Gmail hash format: #<folder>[/<sub>]/<token>[?compose=...]
function getTokenFromUrl() {
  // Drop Gmail's in-hash query (e.g. "?compose=new" while a draft is open).
  const hash = location.hash.replace(/^#/, '').split('?')[0];
  const parts = hash.split('/').filter(Boolean);
  // A bare folder ("#inbox", "#label/Work") has no open thread.
  if (parts.length < 2) return null;
  const token = parts[parts.length - 1];
  // Thread tokens are long opaque ids ("FMfcgzQ...", or 16-char hex). This
  // rejects folder/label names such as "#settings/general".
  if (!/^[A-Za-z0-9_-]{16,}$/.test(token)) return null;
  return `all/${token}`;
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
  textarea.style.top = '0';
  textarea.style.left = '0';
  textarea.style.opacity = '0';
  // Restore focus afterwards so the copy doesn't steal it from Gmail
  // (e.g. a reply box the user was typing in).
  const previousFocus = document.activeElement;
  document.body.appendChild(textarea);
  textarea.select();

  try {
    if (!document.execCommand('copy')) throw new Error('Copy command failed');
    return Promise.resolve();
  } catch (error) {
    return Promise.reject(error);
  } finally {
    textarea.remove();
    if (previousFocus instanceof HTMLElement) previousFocus.focus();
  }
}

// Brief confirmation in the page, styled like Gmail's own snackbar.
let toastTimer = null;
function showToast(text, isError) {
  let toast = document.getElementById(TOAST_ID);
  if (!toast) {
    toast = document.createElement('div');
    toast.id = TOAST_ID;
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }
  toast.textContent = text;
  toast.classList.toggle('gx-toast-error', Boolean(isError));
  toast.classList.add('gx-toast-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('gx-toast-visible'), 2500);
}

function msg(key, fallback) {
  return chrome.i18n.getMessage(key) || fallback;
}

document.addEventListener('contextmenu', (event) => {
  const messageEl = findMessageElement(event.target);
  if (!messageEl) {
    lastRightClickedMessage = null;
    return;
  }
  const token = getTokenFromUrl();
  lastRightClickedMessage = token
    ? { token, email: getAccountEmail(), accountIndex: getAccountIndex() }
    : null;
}, true);

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === 'GET_LAST_MESSAGE_DATA') {
    sendResponse(lastRightClickedMessage);
    return;
  }
  if (message?.type === 'NO_PERMALINK') {
    showToast(msg('toastNoMessage', 'Right-click inside an open email to copy its permalink'), true);
    return;
  }
  if (message?.type === 'COPY_TO_CLIPBOARD') {
    copyToClipboard(message.url)
      .then(() => {
        showToast(msg('toastCopied', 'Permalink copied'));
        sendResponse({ ok: true });
      })
      .catch((err) => {
        showToast(msg('toastCopyFailed', 'Could not copy the permalink'), true);
        sendResponse({ ok: false, error: err.message });
      });
    return true;
  }
});
