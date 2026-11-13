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

## Dark mode by converting the page, not by switching Gmail's theme

Gmail's own Dark theme is the best-looking result, so the extension never touches it when it already matches. Switching Gmail's theme automatically was rejected: Gmail has no public API for it, and clicking through the theme dialog from a script would be fragile, visible to the user and would change the setting for every device on the account. A CSS `invert` + `hue-rotate` filter works on any Gmail markup, applies instantly when the system switches, and only affects this browser. The cost is a slightly less polished look than the native theme, which the popup points out.

## Detecting Gmail's theme from text colour

Gmail exposes no flag for the active theme. The text colour of the main area is the one signal that holds for the default, Dark and image themes alike; the background is a picture on image themes. Unclear values (mid-grey, or no main area yet) keep the previous state rather than guess.

## Dark mode at `document_start` with a per-account cache

Running at `document_idle` would show light Gmail first and then flip. The script runs at `document_start` and uses the theme detected last time for that account, kept in `storage.local` because the theme belongs to the Google account and the browser, not to the synced Chrome profile.
