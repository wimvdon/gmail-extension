importScripts('defaults.js');

const MENU_ID = 'gmail-copy-permalink';

// Rebuild the context menu from the current toggle: present it only while the
// permalink feature is enabled.
function refreshContextMenu() {
  chrome.storage.sync.get(
    {
      [GX_STORAGE_KEYS.enablePermalink]:
        GX_DEFAULT_ENABLED[GX_STORAGE_KEYS.enablePermalink],
    },
    (settings) => {
      chrome.contextMenus.removeAll(() => {
        if (!settings[GX_STORAGE_KEYS.enablePermalink]) return;
        chrome.contextMenus.create(
          {
            id: MENU_ID,
            title: chrome.i18n.getMessage('contextMenuTitle') || 'Copy permalink',
            contexts: ['all'],
            documentUrlPatterns: ['https://mail.google.com/*'],
          },
          // onInstalled and a storage change can race, so the second create
          // may hit "duplicate id". Reading lastError keeps it from surfacing
          // as an unchecked error; the menu item exists either way.
          () => void chrome.runtime.lastError
        );
      });
    }
  );
}

chrome.runtime.onInstalled.addListener(refreshContextMenu);
chrome.runtime.onStartup.addListener(refreshContextMenu);
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'sync' && changes[GX_STORAGE_KEYS.enablePermalink]) {
    refreshContextMenu();
  }
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== MENU_ID || !tab?.id) return;

  let data;
  try {
    data = await chrome.tabs.sendMessage(tab.id, { type: 'GET_LAST_MESSAGE_DATA' });
  } catch {
    // No content script in the tab (e.g. Gmail was open before the extension
    // was installed or reloaded). Nothing can be copied until it reloads.
    return;
  }

  try {
    if (!data?.token) {
      await chrome.tabs.sendMessage(tab.id, { type: 'NO_PERMALINK' });
      return;
    }
    const url = buildPermalink(data.email, data.accountIndex, data.token);
    await chrome.tabs.sendMessage(tab.id, { type: 'COPY_TO_CLIPBOARD', url });
  } catch {
    // The tab can navigate or close between collecting the message data and
    // sending the copy request. There is nothing useful to retry in that case.
  }
});

function buildPermalink(email, accountIndex, token) {
  // authuser accepts the account email directly, which routes to the right
  // account by identity rather than by sign-in order. This keeps the link
  // portable across browsers/devices where the /u/<index>/ would differ.
  // Without an email, fall back to the index so it still opens this account.
  let authParam = '';
  if (email) authParam = `?authuser=${encodeURIComponent(email)}`;
  else if (accountIndex) authParam = `?authuser=${encodeURIComponent(accountIndex)}`;
  return `https://mail.google.com/mail/${authParam}#${token}`;
}
