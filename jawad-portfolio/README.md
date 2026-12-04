# Jawad Ali Khan: personal branding website

A multi-page personal site with a **live recruiter group chat**, built for Samsung Innovation Campus, Lab 2 (Personal Branding Website with Vibe Coding).

**Pages:** Home · Who I Am · My Skills · Projects · My Future Goal · Now · Chat · Owner dashboard

## Run it (3 steps)

You need **Node.js 18 or newer** (from https://nodejs.org, LTS version).

```bash
# 1. open a terminal inside this folder, then install:
npm install

# 2. create your settings file and set your owner password
#    Windows:   copy .env.example .env
#    Mac/Linux: cp .env.example .env
#    then open .env and change ADMIN_PASSWORD

# 3. start it
npm start
```

Open **http://localhost:3000** in your browser.
To test the chat as a recruiter and as yourself at the same time, open a second browser (or an incognito window).

> If you skip step 2, the server prints a temporary owner password in the terminal each time it starts.

## Using the chat

| Who | Where | What they can do |
|---|---|---|
| Recruiters | `/chat` | Join with name + company + email or phone (format-checked, no OTP). Post in the **Common room** and send **Private** messages to you. They see each other's name and company, but never contact details. |
| You (owner) | `/admin/login` → `/admin` | Reply with a **★ Owner** badge, private 1-to-1 replies, see every recruiter's contact details, **delete** any message, **ban** (optionally deleting their messages), unban, and **download all recruiters as CSV**. |

Messages and recruiters are saved in `data/db.json`, so they survive restarts. Delete that file to start fresh.

## Editing the content

- **All text** → `content/profile.js` (save and refresh the page).
- **LinkedIn / GitHub / resume link** → the `links` block at the top of `content/profile.js`. Empty links are hidden.
- **Images** → see `IMAGE_PROMPTS.md`. Drop files into `public/images/` with the names listed there.
- **Colours & fonts** → the top of `public/css/style.css` (`:root` variables).

## Folder map

```
server.js              web server + real-time chat
content/profile.js     ← your text lives here
src/                   chat storage, validation, owner login
views/                 page templates (EJS)
public/css, js, fonts  styles, browser scripts, bundled fonts (works offline)
public/images/         ← put your AI images here
data/db.json           chat data (auto-created)
```

## Tech stack

Node.js · Express · EJS templates · Socket.IO (real-time chat) · plain CSS (responsive, no framework) · JSON-file storage (no database to install).

## Putting it online later

It runs as-is on hosts like **Render** or **Railway**: start command `npm start`, and set `ADMIN_PASSWORD`, `SESSION_SECRET` and `NODE_ENV=production` as environment variables. Free plans often wipe files on redeploy, so for permanent chat history you'd move storage to a real database. Add OTP/email verification at the same time.
