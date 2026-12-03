# HyperActive 360 · Free session for Ernan & friends (Sat 5 Dec)

Registration page with a live counter: 30 sign-ups unlock a private session with coaches Robert & Nur; 40 spots in total.

- **Live site:** https://ernan.manyadsouza.tech (GitHub Pages, `CNAME` file)
- **Frontend:** `index.html` (single file, no build step) + `coaches.jpg`
- **Backend:** `apps-script/Code.gs`, a Google Apps Script web app. Sign-ups are stored in a Google Sheet in the owner's Google Drive ("HyperActive 5 Dec — Registrations"), created automatically on first run.

## Privacy
The form collects full name, email and phone. Only first names and counts are ever returned by the API, so only first names appear on the page. Full details stay in the Sheet.

## Changing things
- Deadline / minimum / capacity: edit `CONFIG` at the top of `apps-script/Code.gs`, then in Apps Script: Deploy → Manage deployments → Edit → New version.
- Removing a registration: delete the row in the Sheet. The page updates within 10 seconds.
- API URL: the `API` constant in `index.html`.
