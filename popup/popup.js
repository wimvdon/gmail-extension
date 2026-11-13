// Popup / options page: three tabs. Permalink holds the context-menu toggle.
// Sender labels exposes its toggle plus the two editable exclusion lists.
// Dark mode picks how Gmail follows the system. All persisted to
// chrome.storage.sync.

const servicesEl = document.getElementById('services');
const customEl = document.getElementById('custom');
const statusEl = document.getElementById('status');
const saveBtn = document.getElementById('save');
const permalinkToggle = document.getElementById('enable-permalink');
const senderLabelToggle = document.getElementById('enable-sender-label');
const darkModeRadios = [...document.querySelectorAll('input[name="dark-mode"]')];

function t(key, substitutions) {
  return chrome.i18n.getMessage(key, substitutions) || '';
}

// --- Localisation -------------------------------------------------------
function localize() {
  document.documentElement.lang = chrome.i18n.getUILanguage();
  for (const el of document.querySelectorAll('[data-i18n]')) {
    const text = t(el.dataset.i18n);
    if (text) el.textContent = text;
  }
  for (const el of document.querySelectorAll('[data-i18n-placeholder]')) {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  }
  for (const el of document.querySelectorAll('[data-i18n-aria-label]')) {
    el.setAttribute('aria-label', t(el.dataset.i18nAriaLabel));
  }

  // Bold the menu item name inside the help sentence without using innerHTML:
  // split the message on placeholder markers and build the nodes.
  const help = document.getElementById('permalink-help');
  const [before, bold, after] = t('permalinkHelp', ['\u0001', '\u0002'])
    .split(/[\u0001\u0002]/);
  const strong = document.createElement('strong');
  strong.textContent = bold || '';
  help.replaceChildren(before || '', strong, after || '');
}

// Accept pasted addresses or URLs as well as bare domains, and drop
// duplicates, so what gets stored always matches how domains are compared.
function linesToList(text) {
  const domains = text
    .split(/[\n,;\s]+/)
    .map((entry) =>
      entry
        .trim()
        .toLowerCase()
        .replace(/^[a-z]+:\/\//, '')
        .replace(/^.*@/, '')
        .replace(/[/?#:].*$/, '')
        .replace(/\.$/, '')
    )
    .filter(Boolean);
  return [...new Set(domains)];
}

function listToLines(list) {
  return (Array.isArray(list) ? list : []).join('\n');
}

// --- Tabs (WAI-ARIA tabs pattern) ---------------------------------------
const tabs = [...document.querySelectorAll('[role="tab"]')];

function selectTab(tab, focus) {
  for (const other of tabs) {
    const selected = other === tab;
    other.setAttribute('aria-selected', String(selected));
    other.tabIndex = selected ? 0 : -1;
    document.getElementById(other.getAttribute('aria-controls')).hidden = !selected;
  }
  if (focus) tab.focus();
}

for (const tab of tabs) {
  tab.addEventListener('click', () => selectTab(tab, false));
  tab.addEventListener('keydown', (event) => {
    const i = tabs.indexOf(tab);
    let next = null;
    if (event.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
    else if (event.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
    else if (event.key === 'Home') next = tabs[0];
    else if (event.key === 'End') next = tabs[tabs.length - 1];
    if (!next) return;
    event.preventDefault();
    selectTab(next, true);
  });
}

// --- Status -------------------------------------------------------------
let statusTimer = null;
function setStatus(message, { isError = false, sticky = false } = {}) {
  clearTimeout(statusTimer);
  statusEl.textContent = message;
  statusEl.classList.toggle('is-error', isError);
  if (!sticky && message) {
    statusTimer = setTimeout(() => setStatus(''), 2000);
  }
}

// --- Settings -----------------------------------------------------------
let savedSnapshot = '';

function currentSnapshot() {
  return JSON.stringify([linesToList(servicesEl.value), linesToList(customEl.value)]);
}

function updateDirtyState() {
  const dirty = currentSnapshot() !== savedSnapshot;
  saveBtn.disabled = !dirty;
  if (dirty) setStatus(t('unsavedChanges'), { sticky: true });
  else if (statusEl.textContent === t('unsavedChanges')) setStatus('');
}

function load() {
  chrome.storage.sync.get(
    {
      [GX_STORAGE_KEYS.services]: GX_DEFAULT_EXCLUDE_SERVICES,
      [GX_STORAGE_KEYS.custom]: [],
      [GX_STORAGE_KEYS.enablePermalink]:
        GX_DEFAULT_ENABLED[GX_STORAGE_KEYS.enablePermalink],
      [GX_STORAGE_KEYS.enableSenderLabel]:
        GX_DEFAULT_ENABLED[GX_STORAGE_KEYS.enableSenderLabel],
      [GX_STORAGE_KEYS.darkMode]: GX_DEFAULT_DARK_MODE,
    },
    (stored) => {
      setDarkModeRadio(stored[GX_STORAGE_KEYS.darkMode]);
      darkModeSaved = darkModeRadios.find((radio) => radio.checked).value;
      servicesEl.value = listToLines(stored[GX_STORAGE_KEYS.services]);
      customEl.value = listToLines(stored[GX_STORAGE_KEYS.custom]);
      permalinkToggle.checked = Boolean(stored[GX_STORAGE_KEYS.enablePermalink]);
      senderLabelToggle.checked = Boolean(stored[GX_STORAGE_KEYS.enableSenderLabel]);
      savedSnapshot = currentSnapshot();
      updateDirtyState();
    }
  );
}

function persist(values, onSuccess, onError) {
  chrome.storage.sync.set(values, () => {
    const error = chrome.runtime.lastError;
    if (error) {
      setStatus(t('saveFailed', [error.message]), { isError: true, sticky: true });
      if (onError) onError();
      return;
    }
    if (onSuccess) onSuccess();
  });
}

// Toggles persist immediately so the feature reacts without needing Save.
// On failure the switch flips back so it never shows a state that isn't stored.
function bindToggle(toggle, key) {
  toggle.addEventListener('change', () => {
    const checked = toggle.checked;
    persist({ [key]: checked }, null, () => {
      toggle.checked = !checked;
    });
  });
}
bindToggle(permalinkToggle, GX_STORAGE_KEYS.enablePermalink);
bindToggle(senderLabelToggle, GX_STORAGE_KEYS.enableSenderLabel);

function setDarkModeRadio(value) {
  const mode = GX_DARK_MODES.includes(value) ? value : GX_DEFAULT_DARK_MODE;
  for (const radio of darkModeRadios) radio.checked = radio.value === mode;
}

// Like the toggles, the mode persists on change and reverts if storing fails.
let darkModeSaved = GX_DEFAULT_DARK_MODE;
for (const radio of darkModeRadios) {
  radio.addEventListener('change', () => {
    if (!radio.checked) return;
    const previous = darkModeSaved;
    darkModeSaved = radio.value;
    persist({ [GX_STORAGE_KEYS.darkMode]: radio.value }, null, () => {
      darkModeSaved = previous;
      setDarkModeRadio(previous);
    });
  });
}

function save() {
  const services = linesToList(servicesEl.value);
  const custom = linesToList(customEl.value);
  persist(
    { [GX_STORAGE_KEYS.services]: services, [GX_STORAGE_KEYS.custom]: custom },
    () => {
      // Show the normalised lists so the user sees exactly what is stored.
      servicesEl.value = listToLines(services);
      customEl.value = listToLines(custom);
      savedSnapshot = currentSnapshot();
      saveBtn.disabled = true;
      setStatus(t('saved'));
    }
  );
}

servicesEl.addEventListener('input', updateDirtyState);
customEl.addEventListener('input', updateDirtyState);
saveBtn.addEventListener('click', save);

// Ctrl/Cmd+S saves from inside either textarea.
document.addEventListener('keydown', (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
    event.preventDefault();
    if (!saveBtn.disabled) save();
  }
});

document.getElementById('reset-services').addEventListener('click', () => {
  servicesEl.value = listToLines(GX_DEFAULT_EXCLUDE_SERVICES);
  updateDirtyState();
});

localize();
load();
