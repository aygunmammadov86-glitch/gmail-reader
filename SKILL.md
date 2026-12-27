---
name: gmail-reader
description: List Gmail inbox or search results and read full message bodies via DOM selectors in an authenticated Gmail tab. Use when a browser-capable agent needs to read Gmail messages without Gmail API setup.
---

# gmail-reader

Reads Gmail messages by driving an already-open, logged-in Gmail tab's DOM.
This file is written in Claude Agent Skills format; platform compatibility notes are in `README.md`.

## Prerequisites
- The user is logged into `https://mail.google.com` in the browser controlled by the agent.
- You can execute JavaScript in that tab (e.g. DevTools console or a browser-agent evaluate tool).
- Do NOT assume Kimi-specific tools (`run_saved_skill`, `evaluate`) exist. Load and run `scripts/gmail-dom.js` in the page context instead.

## How to run
1. Open or focus `https://mail.google.com/mail/u/0/#inbox` and wait until inbox rows (`tr.zA`) render.
2. Inject `scripts/gmail-dom.js` into the page (it defines `window.gmailReader`).
3. List messages (inbox or search query):
   ```js
   await window.gmailReader.list({ query: 'is:unread', max: 10 });
   ```
   Returns `{ mode: 'list', count, items: [{ index, from, subject, snippet, date, unread }] }`.
4. Read a specific message by its `index` from the latest visible list/search results:
   ```js
   await window.gmailReader.read({ index: 0 });
   ```
   Returns `{ mode: 'read', subject, fromEmail, fromName, date, body }` (`body` truncated to 15,000 chars).

## Important behavior & limits
- Reading a message clicks it open and **may mark it as read** in Gmail. Warn the user if this matters.
- Always run `list` right before `read` so `index` refers to the currently visible rows (Gmail keeps hidden cached views in the DOM; only rows with `offsetParent !== null` are used).
- UI language does not matter: selectors rely on CSS classes, not button labels (Gmail's UI text was verified on a non-English locale).
- DOM classes (`.zA`, `.bqe`, `.a3s`) are obfuscated by Google and can change without notice; if results come back empty, re-inspect the inbox DOM rather than blindly retrying.

## Selector reference (verified)
- Rows: `tr.zA` (visible filter: `offsetParent !== null`), unread class: `zE`
- Sender: `.zF` (`name` attribute or innerText)
- Subject: `.bqe` (list), `h2.hP` (opened message)
- Snippet: `.y2`, date: `span[title]` or `.bq3` (list), `.g3[title]` (opened message)
- Sender email (opened): `.gD` `email` attribute
- Message body (opened): visible `.a3s.aiL` / `.a3s`
