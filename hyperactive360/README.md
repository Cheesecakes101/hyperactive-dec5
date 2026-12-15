# HyperActive 360 website (conversion rebuild, Dec 2026)

Static site: `index.html` (classes, families, prices, booking form), `groups.html` (schools, corporate, birthdays), `privacy.html`.

- Settings: `assets/config.js` (Apps Script URL, WhatsApp number, Meta Pixel ID, GA4 ID, opening date).
- Leads go to the Google Sheet "HyperActive 360 — Website leads" through the same Apps Script web app as the sign-up pages (`apps-script/Code.gs`, `form: 'site'`).
- Ad-matched headlines: add `?a=parents` (gym, resolution, parents, beginners, desk, friends, runners, waitlist) to an ad link, or set Meta URL parameters to `utm_source=meta&utm_medium=paid&utm_campaign={{campaign.name}}&utm_content={{ad.name}}` and name ads with the angle code (ANG1–ANG6).
- Events sent (GA4 / dataLayer, Meta in brackets): `cta_clicked`, `whatsapp_clicked` (Contact), `form_started`, `generate_lead` (Lead, with value in AED).
