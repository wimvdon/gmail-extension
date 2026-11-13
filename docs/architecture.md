# Architecture

## Overview

Three execution contexts, connected by Chrome messaging and `chrome.storage.sync`:

```
                    chrome.storage.sync
         ┌─────────────── (toggles, exclusion lists) ───────────────┐
         │ write                      read + onChanged               │ read + onChanged
┌────────┴────────┐          ┌──────────────────────┐        ┌──────┴───────────────────┐
│ popup/          │          │ background.js         │        │ Gmail tab (content scripts)│
│ popup.html/js   │          │ service worker        │◄──────►│ content.js  (permalink)   │
│ settings UI     │          │ context menu,         │ tabs.  │ favicon.js  (chips)       │
└─────────────────┘          │ buildPermalink()      │ send-  │ defaults.js, favicon.css  │
                             └──────────────────────┘ Message └──────────┬───────────────┘
                                                                         │ <img src>
                                                         www.google.com/s2/favicons?domain=…
```

`defaults.js` is loaded in all three contexts (`importScripts` in the worker, a `<script>` in the popup, a content script in Gmail) so storage keys and default values exist in one place. In Gmail it is part of the `document_start` content-script group (with `darkmode.js`); the `document_idle` group (`content.js`, `favicon.js`) shares the same isolated world and reuses its globals. Listing it in both groups would redeclare its `const`s and throw.

## Feature 1: Copy permalink

### Flow

1. **Right-click** — `content.js` listens to `contextmenu` in the capture phase. If the target is inside a message (`[data-legacy-message-id]` or `[data-message-id]`), it stores `{ token, email, accountIndex }` in `lastRightClickedMessage`; otherwise it clears it.
2. **Menu click** — `background.js` receives `contextMenus.onClicked` and asks the tab for that data with `GET_LAST_MESSAGE_DATA`.
3. **Build** — with a token, `buildPermalink()` returns `https://mail.google.com/mail/?authuser=<email>#all/<token>`. Without an email it falls back to `?authuser=<index>`. Without a token it sends `NO_PERMALINK`.
4. **Copy** — the worker sends `COPY_TO_CLIPBOARD` with the URL; the content script writes it (the service worker has no DOM and no clipboard) and shows a toast.

### Message protocol (background → content)

| `type` | Payload | Content script response |
|---|---|---|
| `GET_LAST_MESSAGE_DATA` | — | `{ token, email, accountIndex }` or `null` |
| `NO_PERMALINK` | — | Error toast "Right-click inside an open email…" |
| `COPY_TO_CLIPBOARD` | `url` | Copies, toasts, replies `{ ok, error? }` (async, `return true`) |

### How the pieces are extracted

| Value | Source | Fallback |
|---|---|---|
| Thread token | Last segment of `location.hash` (in-hash `?compose=…` stripped), must match `^[A-Za-z0-9_-]{16,}$`, rewritten as `all/<token>` | none — bare folders like `#inbox` yield no token |
| Account email | Last `- name@domain -` in `document.title` | `aria-label` "(name@domain)" inside the page banner only |
| Account index | `/mail/u/<n>/` in the path | omitted |

### Context menu lifecycle

`refreshContextMenu()` removes all items and recreates the entry only when `enable_permalink` is true. It runs on `onInstalled`, `onStartup` and whenever that key changes in sync storage. The menu is limited to `https://mail.google.com/*` via `documentUrlPatterns`.

## Feature 2: Sender domain labels (`favicon.js`)

An IIFE with private state: `excludedDomains` (a `Set`) and `enabled`.

### Rendering loop

1. `loadSettings()` reads toggles and both exclusion lists, merges the lists into `excludedDomains`, and connects or disconnects the `MutationObserver`.
2. The observer watches `document.body` (`childList`, `subtree`). Batches that only add or remove the extension's own chips are ignored; anything else schedules `injectDomainLabels()` with a 150 ms debounce.
3. `injectListView()` — for every subject cell `.xT`, find the row, resolve the domain from its `[email]` elements, and insert the chip into the row's labels container `.yi` (or the cell itself).
4. `injectConversationView()` — find label buttons `[data-name][role="button"]`, take the parent of their `.ahR` wrappers as the label strip, and resolve the domain by climbing ancestors until a **visible** `[email]` element is found.

### Domain resolution

- `domainFromEmail` → text after the last `@`, lowercased.
- `registrableDomain` → last two labels, or last three when the last two are in a hard-coded `MULTI_PART_TLDS` set (`co.uk`, `com.au`, `co.jp`, …).
- `usableDomain` → `null` if either the full or the registrable domain is excluded.
- `resolveDomain` / `conversationSenderDomainFor` return a tri-state: a domain (show it), `''` (addresses exist but all are excluded → remove chip), `null` (no address rendered yet → leave the chip alone). The `null` case prevents flicker while Gmail populates rows.
- `applyChip` compares an existing chip's `data-gx-domain` with the resolved domain and replaces it on mismatch, because Gmail recycles row elements between views.

### Settings changes

`storage.onChanged` (sync area, any of the three relevant keys) removes every chip, reloads settings and re-injects. The popup therefore takes effect immediately in every open Gmail tab.

## Feature 3: Dark mode (Dark Reader)

Dark mode is [Dark Reader](https://github.com/darkreader/darkreader) v4.9.135, bundled. Its dynamic mode analyses Gmail's stylesheets and generates a dark version, instead of inverting the page.

### Two worlds

| Script | World | Role |
|---|---|---|
| `darkmode.js` | isolated (with `defaults.js`) | Reads `dark_mode` from sync storage and writes `'auto'` or `'off'` to `data-gx-dark-mode` on `<html>`; updates it on `storage.onChanged` |
| `vendor/darkreader/darkreader.js`, `gmail-fix.js`, `darkreader-main.js` | `MAIN` (Gmail's page) | Watches that attribute: `'auto'` → `DarkReader.auto({}, GX_DARKREADER_GMAIL_FIX)`, `'off'` → `DarkReader.auto(false)` |

Dark Reader runs in the page's world because, when it loads, it wraps `chrome.runtime.sendMessage` and `onMessage.addListener` with its own stand-ins. In the isolated world those are the extension's real APIs, shared with `content.js`, so the permalink messages would pass through Dark Reader. A DOM attribute is the simplest channel both worlds can see. `world: "MAIN"` needs Chrome 111 (`minimum_chrome_version`).

Both groups run at `document_start`, so Dark Reader is active before Gmail paints. `DarkReader.auto()` listens to `prefers-color-scheme` itself and switches as soon as the system does. `DarkReader.setFetchMethod(window.fetch)` lets it read cross-origin stylesheets; a fetch Gmail's CSP refuses only means that sheet is skipped.

### Vendored files

`tools/update_darkreader.py <version>` downloads the npm package and the `mail.google.com` entry of Dark Reader's `dynamic-theme-fixes.config` (the same Gmail fixes the extension uses) and writes them to `vendor/darkreader/`. It applies one patch to `darkreader.js`: Dark Reader installs its stylesheet proxy (which catches rules added with `insertRule` and `adoptedStyleSheets`) through an inline `<script>`, and Gmail's Trusted Types policy blocks that. Since the library already runs in the page, the patch calls the proxy function directly. The script stops if a new release changes that code.

## Popup (`popup/`)

Also registered as `options_ui`. Three WAI-ARIA tabs:

- **Permalink** — one switch.
- **Sender labels** — a switch plus two textareas (`favicon_exclude_services`, `favicon_exclude_custom`).
- **Dark mode** — one switch, stored on change as `'auto'` or `'off'`.

Switches persist on change and revert visually if `storage.sync.set` fails. Lists are saved explicitly (button or Ctrl/Cmd+S); `linesToList` normalises input (strips scheme, local part, path, trailing dot; splits on newline, comma, semicolon, whitespace; de-duplicates), and the textareas are rewritten with what was actually stored. A JSON snapshot comparison drives the "Unsaved changes" state.

## Storage schema (`chrome.storage.sync`)

| Key | Type | Default |
|---|---|---|
| `enable_permalink` | boolean | `true` |
| `enable_sender_label` | boolean | `true` |
| `favicon_exclude_services` | string[] | 21 free-mail domains in `defaults.js` |
| `favicon_exclude_custom` | string[] | `[]` |
| `dark_mode` | `'auto'` \| `'off'` | `'auto'` |

Version 1.3 stored `'system'` or `'dark'`; `gxNormaliseDarkMode` reads anything other than `'off'` as `'auto'`.

Readers always pass defaults to `storage.sync.get`, so a fresh install needs no migration and non-array values written by another install are tolerated by `rebuildExclusions`.
