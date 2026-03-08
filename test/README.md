# impact.cc (Temporary Email)

A simple **Cloudflare Pages** friendly static site that lets users:

- ✅ Generate a **temporary email address** (via the 1secmail API)
- ✅ View an **inbox** (fetch incoming messages)
- ✅ Sign up / log in with a minimal local account system (stored in browser storage)
- ✅ Dark/black background with a purple floating 'snowflake' aesthetic

> This project is a starter template: once deployed, it works without any backend setup. It uses **1secmail** as the email provider.

---

## Files

- `index.html` — Static UI shell
- `css/styles.css` — Dark theme + floating circles animation
- `js/app.js` — Login flow + 1secmail API integration

---

## How to run locally (development)

1. Open a terminal and go to the project folder:

```powershell
cd "c:\Users\micha\Downloads\test"
```

2. Start a simple local server (any web server works). For example, with Python:

```powershell
python -m http.server 3000
```

3. Visit http://localhost:3000 in your browser.

---

## Deploy to Cloudflare Pages

1. Push this folder to a GitHub repository.
2. Go to https://pages.cloudflare.com and create a new project.
3. Connect your repository.
4. Use these build settings:

- **Framework preset**: None (Static Site)
- **Build command**: (leave blank)
- **Build output directory**: (leave blank)

5. After deploy, configure a custom domain (e.g., `impact.cc`) in Cloudflare Pages.

---

## How to use

1. Create an account (email + password). This is stored in your browser (localStorage).
2. Click **Generate** to create a temporary email address.
3. Send an email to that address from another email provider.
4. Click **Refresh** to load new messages.

---

## Notes & Limitations

- This uses **1secmail** as the backend for generating temporary inboxes.
- Messages are only stored by 1secmail and will disappear after a short time.
- The login system is intentionally lightweight and not secure; it is stored in browser storage.

---

## Custom Domain

To use `impact.cc`, you must:

1. Own the domain (register it with a DNS provider).
2. Add it in Cloudflare Pages > Custom domains.
3. Update DNS records as instructed by Cloudflare.

---

## Next improvements (optional)

- Replace local login with Cloudflare Workers + Durable Objects for real accounts.
- Add API authentication for a proper backend.
- Add email search / delete messages.
