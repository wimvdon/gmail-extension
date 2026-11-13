// Shared constants. Loaded by the content scripts, the popup and the service
// worker so storage keys and defaults live in exactly one place.
const GX_STORAGE_KEYS = {
  services: 'favicon_exclude_services',
  custom: 'favicon_exclude_custom',
  enablePermalink: 'enable_permalink',
  enableSenderLabel: 'enable_sender_label',
  darkMode: 'dark_mode',
};

// Feature toggles default to on, so existing users keep both features.
const GX_DEFAULT_ENABLED = {
  [GX_STORAGE_KEYS.enablePermalink]: true,
  [GX_STORAGE_KEYS.enableSenderLabel]: true,
};

// Dark mode: 'auto' follows the device's light/dark setting, 'off' leaves
// Gmail as it is.
const GX_DEFAULT_DARK_MODE = 'auto';

// Version 1.3 stored 'system' or 'dark'; both now mean 'auto'.
function gxNormaliseDarkMode(value) {
  return value === 'off' ? 'off' : 'auto';
}

// Common free/shared email providers. Their favicon is the provider's, not the
// sender's, so showing it would be misleading — excluded by default.
const GX_DEFAULT_EXCLUDE_SERVICES = [
  'gmail.com',
  'googlemail.com',
  'hotmail.com',
  'hotmail.be',
  'hotmail.fr',
  'outlook.com',
  'outlook.be',
  'live.com',
  'live.be',
  'yahoo.com',
  'yahoo.fr',
  'yahoo.be',
  'yahoo.co.uk',
  'icloud.com',
  'me.com',
  'mac.com',
  'protonmail.com',
  'proton.me',
  'tutanota.com',
  'zoho.com',
  'msn.com',
];
