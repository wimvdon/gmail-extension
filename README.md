# Gmail Extension

A small add-on for Google Chrome (and other Chromium browsers such as Microsoft Edge and Brave) that makes Gmail easier to use. It does two things:

1. **Copy permalink.** Copy a link to an email thread that keeps working, no matter which folder or label you opened it from.
2. **Sender domain labels.** Show a small label with the sender's website icon and domain name (for example `acme.com`) next to each conversation, so you can see at a glance which company an email comes from.

The extension is available in **English** and **Dutch**. It follows the language of your browser.

---

## Contents

- [What you need](#what-you-need)
- [Install the extension](#install-the-extension)
- [Copy a permalink](#copy-a-permalink)
- [Use sender domain labels](#use-sender-domain-labels)
- [Change the settings](#change-the-settings)
- [Update the extension](#update-the-extension)
- [Remove the extension](#remove-the-extension)
- [Troubleshooting](#troubleshooting)
- [Privacy](#privacy)
- [Contributing](#contributing)
- [Support](#support)

---

## What you need

- A computer with **Google Chrome**, **Microsoft Edge**, **Brave** or another Chromium-based browser.
- A **Gmail** account (a personal Gmail address or a Google Workspace work account).
- About **5 minutes** for the installation.

You do not need any programming knowledge.

---

## Install the extension

The extension is not in the Chrome Web Store. You install it from a folder on your computer. This is called "loading an unpacked extension", and Chrome fully supports it.

### Step 1: Download the files

1. Go to the project page: [github.com/impca201/gmail-extension](https://github.com/impca201/gmail-extension).
2. Click the green **Code** button near the top of the page.
3. Click **Download ZIP**. Your browser saves a file called `gmail-extension-main.zip`, usually in your **Downloads** folder.
4. Open your **Downloads** folder and find the ZIP file.
5. Unzip it:
   - **Windows:** right-click the file, choose **Extract All…**, then click **Extract**.
   - **Mac:** double-click the file.
6. You now have a folder called `gmail-extension-main`. Move it to a place where it can stay, such as your **Documents** folder.

> **Important:** do not delete or move this folder after installing. The browser loads the extension from it every time it starts.

**Using Git?** You can download the files with this command instead:

```bash
git clone https://github.com/impca201/gmail-extension.git
```

### Step 2: Open the extensions page

1. Open your browser.
2. Click the address bar at the top, where you normally type a website address.
3. Type the address for your browser and press **Enter**:
   - **Chrome:** `chrome://extensions`
   - **Edge:** `edge://extensions`
   - **Brave:** `brave://extensions`

### Step 3: Turn on Developer mode

1. Find the **Developer mode** switch:
   - **Chrome and Brave:** top-right corner of the page.
   - **Edge:** in the menu on the left side.
2. Click the switch so it turns **on** (blue). A row of extra buttons appears.

Developer mode only allows you to install extensions from a folder. It does not change anything else in your browser.

### Step 4: Load the extension

1. Click the **Load unpacked** button.
2. A window opens to choose a folder. Go to the `gmail-extension-main` folder from Step 1.
3. Open the folder once, so you can see the file `manifest.json` inside it.
4. Click **Select Folder** (Windows) or **Select** (Mac).

**Gmail Extension** now appears in your list of extensions.

### Step 5: Pin the extension (optional, recommended)

This puts the extension's icon next to the address bar, so you can open its settings quickly.

1. Click the **puzzle piece** icon to the right of the address bar.
2. Find **Gmail Extension** in the list.
3. Click the **pin** icon next to it.

### Step 6: Reload Gmail

If Gmail was already open, **reload every Gmail tab** (press **F5** on Windows, or **Cmd+R** on Mac). The extension only works in Gmail tabs that were opened or reloaded after the installation.

---

## Copy a permalink

The normal Gmail address in your address bar includes the folder you are in, for example `#inbox/…`. If you send that link to yourself or a colleague and the email is later moved or archived, the link stops working. A **permalink** ("permanent link") always opens the email, wherever it is.

1. Open [mail.google.com](https://mail.google.com).
2. Click an email to **open** it.
3. **Right-click** anywhere inside the email, for example on the text of the message.
4. In the menu that appears, click **Copy permalink**.
5. A message **"Permalink copied"** appears briefly in the bottom-left corner of Gmail.
6. Paste the link wherever you need it (for example in a chat, a task or a document) with **Ctrl+V** (Windows) or **Cmd+V** (Mac).

**Good to know**

- The link opens the email in the **same Google account** you copied it from. This also works if you are signed in to several accounts, such as a personal and a work account.
- The link only works for people who have access to that email in their own mailbox. Sharing a link does **not** share the email itself.
- If you see **"Right-click inside an open email to copy its permalink"**, you right-clicked in the inbox list. Open the email first, then try again.

---

## Use sender domain labels

This feature works automatically after installation. You don't have to do anything.

1. Open [mail.google.com](https://mail.google.com).
2. Look at your inbox. Before the subject of each conversation you'll see a small grey label with an icon and a domain name, for example `acme.com`.
3. Open a conversation. The same label appears at the top, as the first label next to the subject.

**Good to know**

- The label shows the company's main domain. An email from `news.mail.acme.com` is shown as `acme.com`.
- Emails from free email providers, such as **gmail.com**, **outlook.com** and **yahoo.com**, get **no** label. Their icon would only show the provider, not the person who sent the email.
- If a website has no icon, the label shows only the domain name.

---

## Change the settings

### Open the settings

1. Click the **Gmail Extension** icon next to the address bar. If you don't see it, first click the **puzzle piece** icon and choose **Gmail Extension** from the list.
2. A small settings window opens with two tabs: **Permalink** and **Sender labels**.

You can also open the same settings from the extensions page: click **Details** under Gmail Extension, then **Extension options**.

The settings window follows your browser's light or dark mode. Your settings sync automatically to other computers where you're signed in to the browser with the same account.

### Turn a feature on or off

1. Open the settings.
2. Click the **Permalink** or **Sender labels** tab.
3. Click the switch next to the feature name:
   - **Blue:** the feature is on.
   - **Grey:** the feature is off.

The change takes effect right away. You don't need to click Save or reload Gmail.

### Hide labels for specific domains

Use this when you don't want a label for certain senders, for example your own company.

1. Open the settings.
2. Click the **Sender labels** tab.
3. Click in the box **Excluded custom domains**.
4. Type one domain per line, for example:

   ```
   mycompany.com
   newsletter-service.com
   ```

   You can also paste a full email address (`jane@mycompany.com`) or a web address (`https://www.mycompany.com/contact`). The extension keeps only the domain.
5. Click **Save**, or press **Ctrl+S** (Windows) or **Cmd+S** (Mac).
6. The message **"Saved"** appears. The labels in Gmail update right away.

The **Save** button is grey when there is nothing new to save. **"Unsaved changes"** means you still need to click **Save**.

### Edit the list of email providers

The box **Excluded email services** contains the free email providers that don't get a label.

1. Open the settings and click the **Sender labels** tab.
2. Add or remove domains in the **Excluded email services** box, one per line.
3. Click **Save**.

To undo your changes to this list, click **Reset to defaults**, then click **Save**.

---

## Update the extension

When a new version is released:

1. Download the new files as in [Step 1](#step-1-download-the-files).
2. Replace the contents of your existing `gmail-extension-main` folder with the new files. Keep the folder in the same place.
3. Go to the extensions page (`chrome://extensions`).
4. Find **Gmail Extension** and click the **circular arrow** (reload) icon.
5. Reload your Gmail tabs.

Your settings are kept.

---

## Remove the extension

1. Go to the extensions page (`chrome://extensions`).
2. Find **Gmail Extension** and click **Remove**.
3. Click **Remove** again to confirm.
4. You can now delete the `gmail-extension-main` folder.

---

## Troubleshooting

**"Copy permalink" is missing from the right-click menu**

1. Make sure you are on `mail.google.com`.
2. Open the settings and check that the switch on the **Permalink** tab is **on** (blue).
3. Reload the Gmail tab.

**Nothing happens when I click "Copy permalink"**

The Gmail tab was probably open before you installed or updated the extension. Reload the tab and try again.

**I don't see any domain labels**

1. Open the settings and check that the switch on the **Sender labels** tab is **on** (blue).
2. Check that the domain is not in one of the two exclusion lists.
3. Reload the Gmail tab.

**The browser shows a "Disable developer mode extensions" warning**

Some browsers show this warning when they start. Click the **X** or **Cancel** to close it and keep the extension. Do not click **Disable**.

**It stopped working after a Gmail update**

The extension reads the structure of the Gmail page. When Google changes Gmail, a feature can break until the extension is updated. Check the [issues page](https://github.com/impca201/gmail-extension/issues) or report the problem there.

---

## Privacy

The extension runs entirely in your browser. It has no server of its own and collects nothing.

- **Copy permalink** reads the address of the open email and your account's email address from the Gmail page, only to build the link. It stores and sends nothing.
- **Sender domain labels** download website icons from Google's public icon service (`google.com/s2/favicons`), using only the sender's domain name, never the full email address.
- **Settings** (the on/off switches and your exclusion lists) are stored with your browser's sync, so they follow you to your other computers. Nothing else is saved.

---

## Contributing

Bug reports and improvements are welcome. If a Gmail update broke something, or you have an idea, open an issue or a pull request:

→ [github.com/impca201/gmail-extension](https://github.com/impca201/gmail-extension)

---

## Support

If this extension is useful to you and you'd like to say thanks:

[![Buy Me A Coffee](https://www.buymeacoffee.com/assets/img/custom_images/orange_img.png)](https://buymeacoffee.com/impca)
