Full audit of Gmail extension, 2026-12-04. Areas: functional bugs, visual bugs, architecture, account and data security.

# Counts

| Severity | Found | Fixed | Open or proposal |
| --- | --- | --- | --- |
| Critical | 0 | 0 | 0 |
| High | 0 | 0 | 0 |
| Medium | 0 | 0 | 0 |
| Low | 5 | 1 | 4 |

# Findings

Details of each finding (what happens, how it is reached, evidence) are in `docs/audit/findings.md`.

| Id | Title | Severity | Evidence | Status | Note |
| --- | --- | --- | --- | --- | --- |
| G-1 | Chip lends credibility to a spoofed sender domain | Low | SUSPECTED | **OPEN** | Low: not fixed in this audit |
| G-2 | Domain heuristics miss common cases (regional free-mail, 2-part suffixes) | Low | CONFIRMED | **OPEN** | Low: not fixed in this audit |
| G-3 | Dark theme only starts after an asynchronous storage read | Low | SUSPECTED | **OPEN** | Low: not fixed in this audit |
| G-4 | docs/architecture.md still says the 500 ms interval always runs | Low | CONFIRMED | **FIXED** | docs |
| G-5 | Vendored message check trusts any host containing "google." and posts to '*' | Low | SUSPECTED | **OPEN** | Low: not fixed in this audit |

# Proposals

None.

# Visual pass

Popup and options in Playwright with a stand-in for `chrome.*`, light and dark, English, German and Dutch. No Medium finding.

| id | what | severity | status |
| --- | --- | --- | --- |
| GV-1 | German and Dutch tab labels wrap to two lines. | Low | OPEN |
| GV-2 | Dark: switch thumb and placeholder contrast just under the bar (computed). | Low | SUSPECTED |

Not judged: inside real Gmail.

# Verified sound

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

# Residual risks

Nothing was tried on a live Gmail page. There are no tests or CI in this repository.

# Gates, baseline and final

| Gate | Baseline | Final |
| --- | --- | --- |
| Tests | none in this repository | none |
