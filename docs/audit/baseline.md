# Baseline (gmail-extension)

- CI on `main`: green (checked by the lead). The repo has no test suite, no package.json and no build step.
- Local gates run: none exist. Checks I did instead:
  - Locale key sets of `_locales/{en,nl,de,fr,es,it}/messages.json`: all 6 identical (no key missing in any language); every `data-i18n*` key in `popup/popup.html` and every `getMessage` key in JS exists.
  - Grep for `innerHTML`, `insertAdjacentHTML`, `outerHTML`, `eval`, `Function(` in own code and the vendored script: no hits.
  - `git log --all -p` for token-like strings (ghp_, AIza, AKIA, private keys): no hits.
  - Playwright render of the popup: 12 combinations (en/de x light/dark x 320/360/900 px) x 3 tabs, no horizontal overflow beyond the fixed 360 px body.
