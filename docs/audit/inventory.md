# Inventory (gmail-extension)

## Screens
| Screen | File | Notes |
|---|---|---|
| Popup (3 tabs: Permalink, Sender labels, Dark mode) | `popup/popup.html`, `popup.js`, `popup.css` | Also the options page (`options_ui`, `open_in_tab:false`, manifest.json:63-65). Body fixed at 360 px (popup.css:58). |
| In-page toast `#gx-toast` | `content.js:120-136`, `favicon.css:34-65` | Injected into Gmail, `role=status`. |
| Sender chip `.gx-domain-label` | `favicon.js`, `favicon.css:4-25` | Injected in list rows and in the open conversation. |
| Context menu "Copy permalink" | `background.js:5-37` | Only on `https://mail.google.com/*`, created only while the toggle is on. |
| Toolbar badge "!" | `background.js:72-84` | Per tab, when the tab has no content script. |

## Messages
| Message | From -> to | Guard |
|---|---|---|
| `GET_LAST_MESSAGE_DATA` | background -> content (`tabs.sendMessage`) | `runtime.onMessage` receives only own-extension messages (no `externally_connectable`, no `onMessageExternal`). `sender` is not checked. |
| `NO_PERMALINK`, `COPY_TO_CLIPBOARD {url}` | background -> content | Same. `url` is built in `background.js:buildPermalink` from an email (encodeURIComponent) and a token that passed `isThreadToken`. |
| `{__autoDarkGmail:true, dark}` | window.postMessage between Google frames (vendor script) | Origin must contain `google.` or be opaque (`vendor/.../content.js:204-211`); payload is one boolean. |

## Storage (`chrome.storage.sync`, own extension only; no other area used)
| Key | Readers | Writers |
|---|---|---|
| `favicon_exclude_services` (string[]) | favicon.js, popup | popup |
| `favicon_exclude_custom` (string[]) | favicon.js, popup | popup |
| `enable_permalink` (bool) | background.js, popup | popup |
| `enable_sender_label` (bool) | favicon.js, popup | popup |
| `dark_mode` ('auto'/'off') | darkmode.js, popup | popup |

## Permissions
`contextMenus`, `clipboardWrite`, `storage`. No `host_permissions`, no `tabs`, no `scripting`. Content-script match patterns cover 12 Google origins (manifest.json:18-29); `all_frames`+`match_about_blank` on the first entry (manifest.json:37).

## Outbound requests
Only `https://www.google.com/s2/favicons?domain=<registrable domain>&sz=32` as an `<img>` from the Gmail page (favicon.js:117). No fetch/XHR/WebSocket anywhere. No env vars, secrets or build config.
