# Findings (gmail-extension)

No Critical, High or Medium findings. The five #27 points hold up (see "Verified sound").

| id | area | title | severity | status | where |
|---|---|---|---|---|---|
| G-1 | security | Chip lends credibility to a spoofed sender domain | Low | SUSPECTED | favicon.js:145-152, 120-141 |
| G-2 | functional | Domain heuristics miss common cases (regional free-mail, 2-part suffixes) | Low | CONFIRMED | defaults.js:28-49, favicon.js:23-36 |
| G-3 | visual | Dark theme only starts after an asynchronous storage read | Low | SUSPECTED | darkmode.js:37-40, vendor/gmail-auto-dark-mode/content.js:198-200 |
| G-4 | architecture | docs/architecture.md still says the 500 ms interval always runs | Low | CONFIRMED | docs/architecture.md:94 vs vendor content.js:439-459 |
| G-5 | security | Vendored message check trusts any host containing "google." and posts to '*' | Low | SUSPECTED | vendor/gmail-auto-dark-mode/content.js:204-218 |

## G-1 Chip lends credibility to a spoofed sender domain (Low, SUSPECTED)
The chip shows the registrable domain of the `email` attribute Gmail puts on the sender, with that domain's favicon (favicon.js:145-152, buildLabel 120-141). A mail with a forged From (`ceo@paypal.com`) therefore gets the real paypal.com favicon and a "paypal.com" chip in the list, where the README presents it as showing "who a mail is really from". Gmail's own phishing warnings are not consulted. Not reachable as code execution; it is a trust cue. Fix: say in the popup help that the chip shows the address as written in the mail and is not a check; optionally skip the favicon (keep the text) when the domain is not in a user-approved list. I could not check what Gmail does to the `email` attribute for unauthenticated senders.

## G-2 Domain heuristics miss common cases (Low, CONFIRMED)
- The default free-mail list (defaults.js:28-49) has hotmail.com/.be/.fr, outlook.com/.be, live.com/.be, yahoo.com/.fr/.be/.co.uk but not hotmail.nl, live.nl, outlook.nl, yahoo.nl, gmx.*, ziggo.nl, telenet.be, skynet.be. For a Belgian/Dutch inbox these get a provider chip, which decisions.md says is misleading.
- `MULTI_PART_TLDS` (favicon.js:23-36) lacks e.g. `com.pl`, `co.il`, `com.ua`, `co.id`, `com.ph`, `co.ke`, `com.ng`; mail from `shop.example.com.pl` shows the chip "com.pl" and requests the favicon of `com.pl`. Decisions.md accepts the small list; the effect is a wrong label, not a crash.
Fix: add the regional free-mail domains to the defaults; extend the suffix set.

## G-3 Dark theme starts after an async read (Low, SUSPECTED)
darkmode.js reads the setting with `chrome.storage.sync.get` (callback, darkmode.js:37-40). The vendored script runs right after at `document_start` and `isDarkActive()` needs `window.gxDarkModeEnabled === true` (vendor:198-200), which is still undefined, so the first paint is light and the theme is applied when the callback fires (a few ms to some tens of ms). Likely a short white flash on each Gmail load with the system in dark mode. Not verified in a browser. Fix: treat undefined as enabled until the stored value arrives (default is 'auto').

## G-4 Docs drift (Low, CONFIRMED)
docs/architecture.md:94 says "A 500 ms interval ... keep this up to date"; since patch 4 the interval runs only while the dark theme is active (vendor:439-459, decisions.md:66). Fix the sentence.

## G-5 Loose origin check in the vendored script (Low, SUSPECTED)
`isTrustedOrigin` accepts any origin whose hostname contains `google.` (so `evilgoogle.xyz` too) or 'null' (vendor:204-211) and the relay uses `postMessage(..., '*')` (vendor:218). A frame that Gmail embeds from such an origin could flip the dark state of the others; the payload is a single boolean so there is no data exposure. Only matters if Gmail embeds a foreign frame that the content script also runs in; I found no such path. Fix: compare the hostname to `.google.com` / `.google.<tld>` suffixes if it is ever touched again.

## Verified sound
- Content-script message handling: handlers only react to own-extension messages; `COPY_TO_CLIPBOARD` text comes from the background and is limited to `https://mail.google.com/mail/?authuser=<encoded>#all/<token>` with a token that passed `isThreadToken` (content.js:41-66, background.js:86-95).
- No DOM injection from email content: chips use `createElement` + `textContent`/`title`, the favicon URL uses `encodeURIComponent`; the toast uses `textContent`. No `innerHTML` anywhere.
- Account detection: title regex takes the last " - address - " (a subject containing an address cannot win), banner fallback is scoped to `header, [role=banner]` (content.js:8-30).
- #27 permalink rule: hash with only a folder, or label/search with only a name, gives no token (content.js:65-77); settings pages excluded; message-id fallback only from the right-clicked element with a 16-hex id.
- #27 reload hint: a tab without content script makes `sendMessage` reject, which sets the badge; success clears it. NO_PERMALINK/COPY errors do not set it.
- #27 host_permissions removal: `tabs.sendMessage`, `contextMenus`, `action.setBadgeText` and the context-menu `tab.id` need no host permission. Content scripts get their sites from `matches`.
- #27 ticker: `syncTicker()` runs on every path that changes the dark state (storage change via `gxAutoDarkRefresh`, system theme, parent message, DOMContentLoaded, each tick). Child frames are told when dark turns off, and subframe styles are removed (patch 2).
- #27 sender lookup: the climb stops at the first ancestor with a visible address outside list rows/dialogs/forms (favicon.js:222-240). I could not test split view or compose against live Gmail.
- Context-menu race at install is handled (lastError read, background.js:28-36).
- Locale keys complete in all 6 languages; popup has focus styles (`:focus-visible`, popup.css:65), dark-mode variables, tab keyboard handling (WAI-ARIA), `role=switch`; no overflow at 320/360/900 px in en/de (screens/).
- Manifest access to 12 Google origins incl. `www.google.com/*` with `all_frames` is a documented trade-off (decisions.md:66-70, README Privacy); darkmode.js and the vendored script return at once outside Gmail. `defaults.js` still loads there (harmless constants).

## Could not check
Live Gmail behaviour (selectors `.xT`, `.yi`, `.ahR`, thread-id formats for chat/spaces), Chrome's permission warning text, visual result of dark mode.
