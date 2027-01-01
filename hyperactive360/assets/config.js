/* HyperActive 360 site settings. Edit these, commit, and GitHub Pages updates in about a minute. */
window.HA_CONFIG = {
  // Google Apps Script web app that saves sign-ups into the Google Sheet "HyperActive 360 — Website leads".
  API: 'https://script.google.com/macros/s/AKfycbwebe0OqG-EKZ-Nb_NJ5R_kRzFn7T0cqgm-N-yKF1ZSqEEjsxG6oLBnNJLGpeFvPKZh/exec',

  // WhatsApp number in international format, digits only.
  WHATSAPP: '971521148857',

  // Paste IDs here to switch tracking on. Leave empty ('') to keep it off.
  META_PIXEL_ID: '',     // Events Manager → Data sources → your pixel → 15-16 digit ID
  GA4_ID: '',            // Google Analytics → Admin → Data streams → "G-XXXXXXXXXX"

  // First session date. Change these two lines and every page updates.
  FIRST_SESSION_LABEL: 'Saturday 9 January, 10am',        // shown on the site
  FIRST_SESSION_DATE: '2027-01-09T10:00:00+04:00', // fallback for the "kids 6+" age check

  // Class slots people pick on the free sign-up form (Dubai time). Past slots hide themselves.
  // To add or cancel a class, add or delete a line.
  SLOTS: [
    ['2027-01-09T10:00:00+04:00', 'Saturday 9 January, 10am'],
    ['2027-01-13T19:00:00+04:00', 'Wednesday 13 January, 7pm'],
    ['2027-01-16T10:00:00+04:00', 'Saturday 16 January, 10am'],
    ['2027-01-20T19:00:00+04:00', 'Wednesday 20 January, 7pm'],
    ['2027-01-23T10:00:00+04:00', 'Saturday 23 January, 10am'],
    ['2027-01-27T19:00:00+04:00', 'Wednesday 27 January, 7pm'],
    ['2027-01-30T10:00:00+04:00', 'Saturday 30 January, 10am']
  ],

  // Launch offer: the first N sign-ups get a free first session (friends they bring are free too).
  FREE_SPOTS: 40,

  // Digital waiver (current system). Shown after someone signs up. Leave '' to hide.
  WAIVER_URL: 'https://hyperfit360.com/signup?source=trial'
};
