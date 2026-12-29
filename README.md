# Mono website

Static site: `index.html` (landing + waitlist), `privacy.html`, `remove-account.html`,
`style.css`, `waitlist.js`, `fonts/` (Assistant, SIL Open Font License, same files as the app).

## Waitlist (Firestore, project mono-e46cb)
- `waitlist.js` writes straight to Firestore's REST API. No API key needed.
- Firestore > Rules must hold the `waitlist` block from `firestore.rules`.
- Sign-ups appear in Firestore > Data > `waitlist`. The form can't reach Firestore from the claude.ai preview, only from the real site.

## Publish on GitHub Pages (free)
1. New public repo (for example `mono-site`), upload every file in this folder.
2. Repo Settings > Pages > Deploy from branch `main`, folder `/ (root)`.
3. The site is at `https://<user>.github.io/mono-site/`.
4. Later, custom domain: Settings > Pages > Custom domain, plus DNS records at the registrar.

## Play Console
- Privacy policy URL: `.../privacy.html`
- Data deletion URL: `.../remove-account.html`
