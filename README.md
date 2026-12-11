# HyperActive 360 · Free session for Andrew & team

Sign-up page for a free HyperActive 360 session for Andrew Cook and his team, with coaches Robert & Nur. No date yet: each sign-up ticks the days and times that suit them, and the page shows the vote counts. Up to 20 spots.

(This repo previously hosted the Ernan & friends page for Sat 5 Dec; that version is in the git history, and its sign-ups stay in the "HyperActive 5 Dec — Registrations" Sheet.)

- **Live site:** see `CNAME` (GitHub Pages)
- **Frontend:** `index.html` (single file, no build step) + `coaches.jpg`
- **Backend:** `apps-script/Code.gs`, a Google Apps Script web app. Sign-ups go to the Google Sheet "HyperActive — Andrew & team sign-ups" in the owner's Drive.

## Privacy
The form collects full name, email, phone and preferred days/times. The API only returns first names and vote counts.

## Changing things
- **Set the date:** put it in the `DATE` constant near the top of the script in `index.html` (e.g. `'Saturday, 9 January, 10–10:45 am'`). The day/time picker and vote tiles then disappear.
- Deadline / capacity: edit `CONFIG` in `apps-script/Code.gs`, then in Apps Script: Deploy → Manage deployments → Edit → New version.
- Removing a sign-up: delete the row in the Sheet. The page updates within 10 seconds.
