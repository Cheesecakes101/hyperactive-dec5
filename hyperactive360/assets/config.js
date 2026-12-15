/* HyperActive 360 site settings. Edit these, commit, and GitHub Pages updates in about a minute. */
window.HA_CONFIG = {
  // Google Apps Script web app that saves form sign-ups into the Google Sheet.
  API: 'https://script.google.com/macros/s/AKfycbwjjz6YqpoF8OeB4taa_1Sq56j9CiOpYsRnyMNEApPSy2Kn3gv4InRIWJ3_Nv2BtlI3cg/exec',

  // WhatsApp number in international format, digits only.
  WHATSAPP: '971543544800',

  // Paste IDs here to switch tracking on. Leave empty ('') to keep it off.
  META_PIXEL_ID: '',     // Events Manager → Data sources → your pixel → 15-16 digit ID
  GA4_ID: '',            // Google Analytics → Admin → Data streams → "G-XXXXXXXXXX"

  // Digital waiver + session booking (current system). Shown after someone sends the form. Leave '' to hide.
  WAIVER_URL: 'https://hyperfit360.com/signup?source=trial',

  // Opening day (Dubai time). Before this, buttons say "Reserve"; after, "Book".
  OPENS: '2027-01-01T00:00:00+04:00'
};
