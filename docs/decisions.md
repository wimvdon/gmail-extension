# Technical decisions

## Unpacked distribution, no build step

The extension is loaded from source with **Load unpacked**. Plain JavaScript files listed directly in `manifest.json` mean what is in the repository is exactly what runs; no bundler, transpiler or `node_modules` is involved. The cost is manual updates for users and no Web Store auto-update.

## Permalink format: `#all/<token>` with `?authuser=<email>`

- Gmail's hash starts with the view the thread was opened from (`#inbox/…`, `#label/Work/…`). Replacing that prefix with `all/` (All Mail) makes the link survive archiving and relabelling.
- `authuser=<email>` routes by account identity. The `/mail/u/<n>/` index depends on sign-in order and differs between browsers and machines, so it is only a fallback when the address cannot be read.
- The address is read from `document.title` first because Gmail puts it there regardless of UI language; the account-switcher `aria-label` is a fallback, scoped to the page banner so a sender's hovercard cannot be mistaken for the account.

## Split work between worker and content script

Context menus can only be created from the extension side, while the clipboard and the page state only exist in the tab. Hence the round trip: the content script records the right-clicked thread at `contextmenu` time (capture phase, before Gmail can stop propagation), the worker builds the URL, the content script copies it. Keeping URL construction in the worker means one place to change the format.

## Clipboard: async API with `execCommand` fallback

`clipboardWrite` normally makes `navigator.clipboard.writeText` work, but focus and permission quirks in Gmail can still reject it. The textarea + `execCommand('copy')` fallback restores the previously focused element so a half-typed reply keeps focus.

## Sender chips: debounced `MutationObserver` over the whole body

Gmail is a single-page app with obfuscated, frequently changing class names and no load event per view. Observing `document.body` and re-scanning after 150 ms of quiet is the robust option. Two optimisations keep it cheap:

- mutation batches caused only by the extension's own chips are ignored, avoiding a feedback loop;
- the observer is disconnected entirely when the feature is off.

Selectors anchor on the most stable hooks available: the `email` attribute and `[data-name]` label buttons, with structural classes (`.xT`, `.yi`, `.ahR`) only for placement.

## Visible-only lookup in the conversation view

Gmail keeps previously opened conversations in the DOM, hidden. Searching the whole document for `[email]` returned an earlier thread's sender. Climbing from the label strip and skipping elements without a layout box fixes this without relying on Gmail's container classes.

## Tri-state domain resolution

Distinguishing "no address rendered yet" (`null`, keep the chip) from "all addresses excluded" (`''`, remove it) removed visible flicker in the list view while Gmail fills rows asynchronously.

## Registrable domain by small suffix list, not the Public Suffix List

Bundling the full PSL (thousands of entries that need regular updates) for a cosmetic label costs more than it buys. A hand-maintained set of common two-part suffixes (`co.uk`, `com.au`, …) covers the realistic cases; an unknown multi-part suffix shows one label too few.

## Favicons from Google's s2 service

A remote `<img>` needs no extra permission and no host permission beyond Gmail. It sends only the bare domain to Google, which is already the mail provider. Failed loads remove the image and keep the text, so the chip stays useful.

## Free-mail providers excluded by default

A `gmail.com` chip would describe the provider, not the sender. The default list is editable and resettable in the popup, and a separate "custom" list keeps user additions apart so **Reset to defaults** never wipes them.

## `chrome.storage.sync` as the only state and the only channel to the popup

Settings follow the user's Chrome profile across machines. Because every consumer listens to `storage.onChanged`, the popup never messages tabs; a toggle takes effect in all open Gmail tabs at once.

## Localisation through `_locales`

Chrome selects the language automatically. Every lookup has an English fallback in code, and the popup builds the one sentence with bold text from placeholder markers instead of `innerHTML`, avoiding HTML in translation strings.

## Dark mode with Gmail Auto Dark Mode (2026-11-15)

Gmail has no API to switch its own theme, and clicking through Gmail's theme dialog from a script was rejected as fragile, visible and account-wide. Earlier versions used two simple filter-based approaches, then [Dark Reader](https://github.com/darkreader/darkreader). Version 1.6 replaces Dark Reader with [renefs/gmail-auto-dark-mode](https://github.com/renefs/gmail-auto-dark-mode) (MIT). It is still a page-wide filter, but a tuned one: a softer filter chain, an exact inverse for images, and per-icon detection so Gmail's monochrome glyphs stay readable. It is 20 KB instead of 360 KB, runs in the isolated world with no Trusted Types patch, and covers Gmail's side panel apps.

The cost is host access: the side panel (Keep, Calendar, Tasks, Contacts) and the apps menu are iframes on other Google domains, so the content script has to match those domains with `all_frames`. On those sites it exits at once unless the frame sits inside Gmail.

## Vendored, with four marked patches

`vendor/gmail-auto-dark-mode/content.js` is upstream's `extension/content.js` with four patches, each marked `gx patch` and listed in `THIRD_PARTY_NOTICES.md`: the on/off setting gates the theme, turning it off also cleans up subframe styles (upstream leaves those behind), `darkmode.js` gets a hook to re-apply, and the 500 ms interval only runs while the dark theme is active (2026-12-04; upstream runs it in every Gmail tab and frame, also in light mode). To update, copy the new upstream file over it and re-apply the patches.

## Darker field edges than Chrome's settings (2026-11-13)

The popup copies Chrome's settings look, but Chrome's field outline (`#c7c7c7` light, `#5e5e5e` dark) is 1.7:1 and 2.5:1 against the popup, under WCAG's 3:1 for the edge of a text field. `--outline` is `#8f8f8f` (3.2:1) and `#7a7a7a` (3.8:1) instead; nothing else changed.

## Cards on a tinted page (2026-12-04)

The popup keeps Chrome's Material look and takes over a few ideas the owner's other apps share: the page is tinted and each group of settings sits in a white rounded card, every row and field starts with a line icon, the title is bold, and an error is a tinted bar instead of red text. The icons are inline SVG in `popup.html`, so nothing extra is loaded. In dark mode the page is `#131314` and the cards `#1f1f1f`, so cards are the lighter tone in both modes.

## Fixes from the security and bug check (2026-12-04)

- **No site permission.** `host_permissions` for Gmail is gone: content scripts get their sites from their own `matches`, and messaging a tab, the context menu and the clipboard need none. The dark-mode scripts still have to be listed for the Google sites Gmail shows in frames (Chrome has no way to say "only inside Gmail"), but `darkmode.js` now stops at its first line on those sites when they are not inside Gmail, as the vendored script already did; before, it read the setting and kept a listener there.
- **Copy permalink only from a real thread.** The last part of the address counts as a thread only when it looks like one (16 hex characters, or 24 or more letters in both cases) and, for labels and searches, when the address has a part after the name. A long label name or search no longer becomes a broken link. When the address names no thread, the right-clicked message's own id is used: `#all/<message id>` opens its thread (checked in Gmail).
- **A Gmail tab from before a reload says so.** Such a tab has no content script, so nothing could be shown in the page. The toolbar icon of that tab now gets a "!" with "Reload this Gmail tab to copy permalinks" as its tooltip. Rejected: injecting the scripts into open tabs on install, which needs the `scripting` permission and site access.
- **No stranger's domain on a thread.** When every sender in a thread is excluded, the lookup used to climb on and take the first address elsewhere on screen (the list beside the thread in split view, a compose window). It now stops at the thread and skips addresses in list rows, dialogs and forms.

Checked read-only in the owner's Gmail (default view): the thread address passes the new rule, the sender lookup stops at a container without list rows and drops nothing, and a message id opens its thread. Split view and an open compose window could not be tried without changing settings or starting a draft.
