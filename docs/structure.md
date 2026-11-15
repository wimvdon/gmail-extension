# Structure

```
gmail-extension/
├── manifest.json            # MV3 manifest (version 1.6)
├── background.js            # service worker
├── content.js               # content script: permalink side
├── favicon.js               # content script: sender chips
├── favicon.css              # injected styles: chips (.gx-domain-label) and toast (#gx-toast)
├── darkmode.js              # content script (document_start): dark mode setting → window.gxDarkModeEnabled
├── vendor/gmail-auto-dark-mode/ # content.js (upstream script, 3 marked patches), LICENSE
├── THIRD_PARTY_NOTICES.md   # MIT notice for Gmail Auto Dark Mode
├── defaults.js              # shared constants (GX_STORAGE_KEYS, GX_DEFAULT_ENABLED, GX_DEFAULT_EXCLUDE_SERVICES, GX_DEFAULT_DARK_MODE, gxNormaliseDarkMode)
├── popup/
│   ├── popup.html           # tabbed settings UI, data-i18n attributes
│   ├── popup.css            # Chrome-settings look, light/dark via color-scheme
│   └── popup.js             # localisation, tabs, toggles, list editing
├── _locales/
│   ├── en/messages.json     # default locale
│   └── de, es, fr, it, nl/  # same 28 keys each
├── icons/                   # 16, 48, 128 px PNG
└── docs/
```

## Responsibilities

| Path | Runs in | Owns | Must not |
|---|---|---|---|
| `background.js` | service worker | Context-menu entry and its toggle, permalink URL format | Touch the DOM or clipboard (none available in a worker) |
| `content.js` | every `mail.google.com` tab | Reading thread token and account from the page, clipboard write, toast | Decide the link format |
| `favicon.js` | every `mail.google.com` tab | Chip injection and domain logic; wrapped in an IIFE so nothing leaks to the shared content-script scope | Depend on `content.js` state |
| `darkmode.js` | Gmail and the Google frames inside it, from `document_start` | Reading the setting into `window.gxDarkModeEnabled`, calling `gxAutoDarkRefresh()` on change | Touch the DOM |
| `vendor/gmail-auto-dark-mode/` | same frames, isolated world | The dark theme itself | Be changed beyond the `gx patch` blocks listed in `THIRD_PARTY_NOTICES.md` |
| `defaults.js` | all three contexts | Storage key names, default values and the pure `gxNormaliseDarkMode` | Contain DOM access, since the worker loads it with `importScripts` |
| `popup/` | action popup and options page | Editing and normalising settings | Talk to Gmail tabs directly; it communicates only through storage |
| `_locales/` | none | All user-visible strings | none |

## Adding things

- **A new setting:** add its key and default to `defaults.js`, read it with a default in every consumer, and add its label to all six `messages.json` files.
- **A new user-visible string:** add the key to every locale; code calls `chrome.i18n.getMessage(key) || 'English fallback'`, so a missing translation silently shows English.
- **Gmail selectors** (`.xT`, `.yi`, `.ahR`, `[data-name]`, `[email]`, `[data-message-id]`) live in `favicon.js` and `content.js`; Gmail-specific dark mode selectors live in `vendor/gmail-auto-dark-mode/content.js`. When Gmail changes its markup, those files are where fixes go.

There is no build output, package manager or test folder; the repository root is the extension. To update Gmail Auto Dark Mode, copy upstream's `extension/content.js` over the vendored file, re-apply the `gx patch` blocks and update the version in `THIRD_PARTY_NOTICES.md`.
