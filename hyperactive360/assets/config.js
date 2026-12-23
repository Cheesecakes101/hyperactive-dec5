/* HyperActive 360 site settings. Edit these, commit, and GitHub Pages updates in about a minute. */
window.HA_CONFIG = {
  // Google Apps Script web app that saves sign-ups into the Google Sheet "HyperActive 360 — Website leads".
  API: 'https://script.google.com/macros/s/AKfycbwjjz6YqpoF8OeB4taa_1Sq56j9CiOpYsRnyMNEApPSy2Kn3gv4InRIWJ3_Nv2BtlI3cg/exec',

  // WhatsApp number in international format, digits only.
  WHATSAPP: '971521148857',

  // Paste IDs here to switch tracking on. Leave empty ('') to keep it off.
  META_PIXEL_ID: '',     // Events Manager → Data sources → your pixel → 15-16 digit ID
  GA4_ID: '',            // Google Analytics → Admin → Data streams → "G-XXXXXXXXXX"

  // First session date. Change these two lines and every page updates.
  FIRST_SESSION_LABEL: 'Wednesday 6 January, 7pm',        // shown on the site
  FIRST_SESSION_DATE: '2027-01-06T19:00:00+04:00', // used for the "kids 6+" age check

  // Launch offer: the first N sign-ups get a free first session (friends they bring are free too).
  FREE_SPOTS: 40,

  // Digital waiver (current system). Shown after someone signs up. Leave '' to hide.
  WAIVER_URL: 'https://hyperfit360.com/signup?source=trial'
};
