# Gmail Extension

This guide shows you how to add Gmail Extension to Google Chrome on a Windows computer, so you can copy lasting links to your emails and see at a glance which company an email comes from.

---

## Contents

1. [What the extension does](#1-what-the-extension-does)
2. [What you need](#2-what-you-need)
3. [Install the extension](#3-install-the-extension)
4. [Copy a permalink](#4-copy-a-permalink)
5. [See who an email comes from](#5-see-who-an-email-comes-from)
6. [Change the settings](#6-change-the-settings)
7. [Install a new version](#7-install-a-new-version)
8. [Remove the extension](#8-remove-the-extension)
9. [Solve problems](#9-solve-problems)
10. [Privacy](#10-privacy)
11. [Help improve the extension](#11-help-improve-the-extension)
12. [Sources](#12-sources)

---

## 1. What the extension does

The extension adds two features to Gmail:

- **Copy permalink:** copy a link to an email that keeps working, even after the email is archived or moved to another label. A *permalink* ("permanent link") is a web address that always leads to the same email.
- **Sender domain labels:** show a small grey label with the sender's company name before each subject, for example `acme.com`. This part of an email address, after the `@`, is called the *domain*.

The extension follows the language of Chrome: **English**, **Dutch**, **French**, **German**, **Spanish** or **Italian**. In any other language it shows English.

---

## 2. What you need

- A computer with **Windows 10** or **Windows 11**.
- **Google Chrome**. Other browsers built on Chrome's technology, such as Microsoft Edge and Brave, also work, but this guide describes Chrome.
- A **Gmail** account, either a personal address or a work account.
- About **10 minutes**.

> **Android:** Chrome on Android phones and tablets does not support extensions, so this extension only works on a computer.

You don't need any technical knowledge.

---

## 3. Install the extension

An *extension* is a small add-on that gives Chrome extra features. Most extensions come from the Chrome Web Store. This one doesn't: you download it as a folder and point Chrome to that folder.

### Download the files

1. Open Chrome and go to [github.com/impca201/gmail-extension](https://github.com/impca201/gmail-extension). You see the project page with a list of files.
2. Click the green **Code** button above the list of files. A small menu opens.
3. Click **Download ZIP**. A *ZIP file* is a single file that holds a whole folder, packed together to make downloading easier. Chrome shows the download in the top-right corner of the window.
4. Click the **Downloads** icon (the arrow pointing down) in the top-right corner of Chrome, then click the folder icon next to `gmail-extension-main.zip`. File Explorer opens your **Downloads** folder with the file selected.
5. Right-click `gmail-extension-main.zip` and click **Extract All…**. A window opens that asks where to put the files.
6. Click **Browse…**, click **Documents** in the left column, and click **Select Folder**.
7. Click **Extract**. File Explorer opens **Documents**, where you now see a folder called `gmail-extension-main`.

> **Keep this folder.** Chrome loads the extension from it every time it starts. If you delete or move the folder, the extension stops working.

### Turn on Developer mode

1. In Chrome, click the **Extensions** button (the puzzle piece) to the right of the address bar. A list of your extensions opens.
2. Click **Manage Extensions** at the bottom of the list. The **Extensions** page opens.
3. In the top-right corner of the page, click the switch next to **Developer mode**. The switch turns blue, and a row of buttons appears at the top-left, starting with **Load unpacked**.

*Developer mode* sounds technical, but it only allows Chrome to install an extension from a folder on your computer. It changes nothing else.

### Add the extension to Chrome

1. On the **Extensions** page, click **Load unpacked**. A window opens to choose a folder.
2. Click **Documents** in the left column, then double-click the `gmail-extension-main` folder. You see files such as `manifest.json` and `README.md`. If you see another folder called `gmail-extension-main` instead, double-click that one too.
3. Click **Select Folder**. The window closes, and a card called **Gmail Extension** appears on the **Extensions** page.

### Put the icon next to the address bar

This makes the settings easy to reach.

1. Click the **Extensions** button (the puzzle piece) to the right of the address bar. A list of your extensions opens.
2. Click the pin icon next to **Gmail Extension**. The pin turns blue, and the extension's colourful **M** icon appears next to the address bar.

### Reload Gmail

If Gmail was already open, click in the Gmail tab and press **F5**. The page reloads. The extension only works in Gmail tabs that were opened or reloaded after you installed it.

---

## 4. Copy a permalink

The address of an email in Chrome's address bar contains the label you opened it from, such as *Inbox*. When the email is archived later, that address no longer leads to it. A permalink always does.

1. Go to [mail.google.com](https://mail.google.com) and click an email to open it. You see the full message.
2. Right-click the text of the message. Chrome's right-click menu opens.
3. Click **Copy permalink**. A dark message **Permalink copied** appears for a moment in the bottom-left corner of Gmail. The link is now on your *clipboard*, the place where Windows keeps what you copy.
4. Go to the place where you want the link, for example a chat or a document, click where the link should go, and press **Ctrl+V**. The link appears.

**Good to know**

- The link opens the email in the same Google account you copied it from, even when you're signed in to several accounts, such as a personal and a work account.
- The link only opens the email for people who also have it in their own mailbox. Sharing the link doesn't share the email.
- Do you see **Right-click inside an open email to copy its permalink**? Then you right-clicked in the list of emails. Open the email first, then try again.

---

## 5. See who an email comes from

This feature works by itself after installation.

1. Go to [mail.google.com](https://mail.google.com). Before the subject of each email you see a small grey label with a website icon and a domain, for example `acme.com`.
2. Click an email to open it. The same label appears at the top, next to the subject.

**Good to know**

- The label shows the company's main domain. An email from `news@mail.acme.com` shows `acme.com`.
- Emails from free email providers, such as `gmail.com`, `outlook.com` and `yahoo.com`, get no label. These addresses belong to individual people, so the provider's name wouldn't tell you anything about the sender.
- If a company's website has no icon, the label shows only the domain.

---

## 6. Change the settings

Your settings are saved in your Google account in Chrome, so they also apply on other computers where you're signed in to Chrome with the same account.

### Open the settings

1. Click the **Gmail Extension** icon next to the address bar. A small settings window opens with two tabs at the top: **Permalink** and **Sender labels**.

If you don't see the icon, first put it next to the address bar as described in [Put the icon next to the address bar](#put-the-icon-next-to-the-address-bar).

### Turn a feature on or off

1. Open the settings.
2. Click the **Permalink** tab or the **Sender labels** tab.
3. Click the switch at the top of the tab. A blue switch means the feature is on, a grey switch means it is off. The change applies right away; you don't need to save or reload Gmail.

### Hide the label for certain senders

Use this, for example, to hide the label for emails from your own company.

1. Open the settings and click the **Sender labels** tab.
2. Click in the box **Excluded custom domains**.
3. Type the domain, for example `mycompany.com`. To add more domains, press **Enter** after each one so every domain is on its own line. You can also paste a full email address such as `jane@mycompany.com`; the extension keeps only the domain.
4. Click **Save**. The word **Saved** appears next to the button, and the labels for these senders disappear from Gmail.

While you type, the text **Unsaved changes** reminds you to click **Save**. The **Save** button stays grey when there is nothing new to save.

### Show labels for a free email provider

1. Open the settings and click the **Sender labels** tab.
2. In the box **Excluded email services**, select the line with the provider, for example `outlook.com`, and press **Delete**.
3. Click **Save**. The word **Saved** appears.

To bring back the original list, click **Reset to defaults** and then **Save**.

---

## 7. Install a new version

1. Download the files as described in [Download the files](#download-the-files). In step 6, choose **Documents** again.
2. When Windows asks whether to replace the files, click **Replace the files in the destination**.
3. In Chrome, click the **Extensions** button (the puzzle piece) to the right of the address bar, then click **Manage Extensions**. The **Extensions** page opens.
4. On the **Gmail Extension** card, click the round arrow (reload). The card briefly flickers.
5. Click in your Gmail tab and press **F5**.

Your settings stay as they were.

---

## 8. Remove the extension

1. In Chrome, click the **Extensions** button (the puzzle piece) to the right of the address bar, then click **Manage Extensions**. The **Extensions** page opens.
2. On the **Gmail Extension** card, click **Remove**. A window asks for confirmation.
3. Click **Remove**. The card disappears.
4. Open File Explorer, go to **Documents**, right-click the `gmail-extension-main` folder and click the bin icon (**Delete**).

---

## 9. Solve problems

### "Copy permalink" is missing from the right-click menu

1. Check that you're in Gmail: the address bar starts with `mail.google.com`.
2. Open the settings, click the **Permalink** tab, and check that the switch is blue. If it's grey, click it.
3. Click in the Gmail tab and press **F5**.

### Nothing happens when I click "Copy permalink"

The Gmail tab was open before you installed or updated the extension. Click in the Gmail tab, press **F5**, and try again.

### I don't see any labels

1. Open the settings, click the **Sender labels** tab, and check that the switch is blue. If it's grey, click it.
2. Check that the domain isn't listed in **Excluded email services** or **Excluded custom domains**.
3. Click in the Gmail tab and press **F5**.

### It stopped working after Gmail changed

The extension reads how the Gmail page is built. When Google redesigns Gmail, a feature can stop working until the extension is updated. Check the [list of known problems](https://github.com/impca201/gmail-extension/issues) for news, then install the newest version as described in [Install a new version](#7-install-a-new-version).

---

## 10. Privacy

The extension works entirely inside Chrome on your computer. It has no server of its own and collects nothing.

- **Copy permalink** reads the email's address and your account's email address from the Gmail page, only to build the link. It doesn't store or send anything.
- **Sender domain labels** get website icons from Google's public icon service (`google.com/s2/favicons`). It sends only the domain, such as `acme.com`, never the full email address.
- **Settings** (the switches and your lists of domains) are saved in your Google account in Chrome. Nothing else is saved.

---

## 11. Help improve the extension

Found a problem, or have an idea? Report it on the [project page](https://github.com/impca201/gmail-extension/issues). Developers can also suggest changes through a pull request at [github.com/impca201/gmail-extension](https://github.com/impca201/gmail-extension).

Do you find the extension useful and want to say thanks?

[![Buy Me A Coffee](https://www.buymeacoffee.com/assets/img/custom_images/orange_img.png)](https://buymeacoffee.com/impca)

---

## 12. Sources

- Chrome for Developers, *Hello World extension: load an unpacked extension*: <https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-unpacked>
- Chrome Web Store Help, *Install and manage extensions*: <https://support.google.com/chrome_webstore/answer/2664769>
- Microsoft Support, *Zip and unzip files*: <https://support.microsoft.com/windows/zip-and-unzip-files-8d28fa72-f2f9-712f-67df-f80cf89fd4e5>
