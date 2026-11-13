# Usage

Assumes the extension is installed and Gmail was reloaded afterwards (see [installation.md](installation.md)).

## Copy a permalink

1. Open an email in [mail.google.com](https://mail.google.com).
2. Right-click the text of the message.
3. Click **Copy permalink**. "Permalink copied" appears bottom-left.
4. Paste it anywhere with **Ctrl+V** (or **Cmd+V**).

The link looks like:

```text
https://mail.google.com/mail/?authuser=you%40example.com#all/FMfcgzQXJWDsKmPqLxRwbTnVcZsMhGpB
```

Behaviour to know:

- It opens the thread in the **same Google account** you copied it from, even with several accounts signed in.
- It only works for people who have that thread in their own mailbox; it does not share the email.
- It keeps working after the thread is archived or moved to another label.
- Right-clicking in the message **list** (not inside an open message) shows "Right-click inside an open email to copy its permalink".

## Sender domain labels

Works automatically. Each subject in the list, and the label strip of an open conversation, starts with a grey chip: favicon + domain.

- Subdomains collapse to the main domain: `news@mail.acme.com` → `acme.com`; `x@shop.example.co.uk` → `example.co.uk`.
- In a thread, the chip shows the first non-excluded participant, so a thread you started still shows the external party.
- No chip appears when every participant is excluded (e.g. only `gmail.com` addresses).
- A domain without a favicon shows text only.

## Dark mode

By default Gmail follows your device: dark when Windows, macOS or your phone is in dark mode, light otherwise, switching the moment you change the setting.

- If Gmail's own theme already matches (for example you picked **Dark** in Gmail and the device is dark), nothing changes: you see Gmail's real Dark theme.
- If it doesn't match, the extension converts the page. Photos, avatars and video keep their real colours.
- Gmail's native Dark theme looks a little better than the conversion. Set the theme you use most in Gmail (gear icon → **Theme**), and let the extension handle the other case.

## Settings

Click the extension icon (or **Extension options** on `chrome://extensions`). Settings are stored in your Chrome profile's sync storage and follow you to other computers signed in to the same Chrome profile.

### Permalink tab

One switch. Off removes **Copy permalink** from the right-click menu immediately.

### Sender labels tab

| Control | Effect |
|---|---|
| Switch | Turns chips on/off in all open Gmail tabs immediately |
| **Excluded email services** | Free/shared providers that never get a chip. Pre-filled with 21 domains (`gmail.com`, `outlook.com`, `yahoo.co.uk`, `proton.me`, …). **Reset to defaults** restores the list (then click **Save**). |
| **Excluded custom domains** | Your own additions, e.g. your company's domain |
| **Save** (or Ctrl/Cmd+S) | Stores both lists; enabled only when there are unsaved changes |

Input is forgiving: one entry per line, or separated by commas, semicolons or spaces. You may paste `jane@mycompany.com` or `https://mycompany.com/about`; only `mycompany.com` is kept, duplicates are dropped, and the box is rewritten with what was saved.

Excluding `example.com` hides chips for all its subdomains. Excluding `sub.example.com` hides only senders whose full domain is exactly that.

### Dark mode tab

| Choice | Effect |
|---|---|
| **Follow system** (default) | Dark when the device uses dark mode, light otherwise |
| **Always dark** | Dark regardless of the device |
| **Off** | Gmail's own theme, untouched |

## Troubleshooting

| Problem | Fix |
|---|---|
| **Copy permalink** missing from the menu | Check you are on `mail.google.com`; check the Permalink switch is on; reload Gmail with F5 |
| Clicking **Copy permalink** does nothing | The tab was open before installing or updating. Reload it with F5. |
| "Could not copy the permalink" | The browser refused clipboard access. Click inside the page once and retry. |
| No chips at all | Check the Sender labels switch; check the domain isn't in either exclusion list; reload Gmail |
| Chip shows the wrong company in a thread | Usually a thread with several external parties: the first non-excluded participant wins. Exclude the unwanted domain. |
| Gmail flashes light, then turns dark | First visit with that account, or you just changed Gmail's theme. The extension remembers the theme from then on. |
| Gmail doesn't follow the system | Check the Dark mode tab is on **Follow system**; check Chrome itself isn't forced to light or dark under Settings → Appearance → Mode |
| Something stopped working after a Gmail redesign | The extension depends on Gmail's page structure. Check the [issue tracker](https://github.com/impca201/gmail-extension/issues) and install the newest version. |

## Privacy

- **Copy permalink** reads the thread address and your account address from the page only to build the link; nothing is stored or sent.
- **Sender labels** load icons from `google.com/s2/favicons`, sending the bare domain (`acme.com`), never the email address.
- **Dark mode** reads only the colours of the page; it stores which theme Gmail used per account, locally in this browser.
- **Settings** are stored in Chrome sync storage.
