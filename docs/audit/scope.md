# Scope (gmail-extension, audit 2026-12-04)

## In scope
- All source in the repo: `manifest.json`, `background.js`, `content.js`, `favicon.js`, `favicon.css`, `darkmode.js`, `defaults.js`, `popup/`, `_locales/`, `vendor/gmail-auto-dark-mode/content.js` (patched upstream v1.0.9).
- The five points fixed in #27 (permalink thread check, dark-mode ticker, dropped host_permissions, sender-icon thread scoping, privacy note) checked for regressions.
- Local runs: popup rendered with Playwright (chromium, stubbed `chrome.*`) at 320/360/900 px, light/dark, English and German: `docs/audit/screens/`.

## Out of scope (not contacted, not tested)
- `https://mail.google.com`, `chat.google.com`, `ogs.google.com`, `ogb.google.com`, `www.google.com`, `keep.google.com`, `calendar.google.com`, `contacts.google.com`, `tasks.google.com`, `assistant.google.com`, `docs.google.com`, `drive.google.com` (content-script match patterns, manifest.json:18-29). No live Gmail was opened, so selectors and Gmail URL formats are judged from code and docs only.
- `https://www.google.com/s2/favicons` (favicon lookup, favicon.js:117).
- GitHub upstream `renefs/gmail-auto-dark-mode`, the issue tracker link `github.com/impca201/gmail-extension` and `buymeacoffee.com/impca` (README).
- The Chrome Web Store listing (none referenced in the repo), Chrome sync storage of the owner's profile.
- No cloud project ids, API keys, workers, CI workflows or build files exist in this repo (`git log -p` for key-like strings: nothing).
