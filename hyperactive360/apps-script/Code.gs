/**
 * HyperActive 360 — Free session for Andrew and team
 * Registration API (Google Apps Script, deployed as a web app).
 *
 * GET  <exec url>           -> public status: first names, counts, day/time votes
 * POST <exec url> {name,email,phone,days,times} (Content-Type text/plain) -> register
 * GET  <exec url>?action=register&name=&email=&phone=&days=&times= -> same, fallback for browsers that block the POST
 *
 * Privacy: full name, email and phone are written only to the Google Sheet.
 * Responses only ever contain first names and counts.
 * The Sheet is created automatically on first run ("HyperActive — Andrew & team sign-ups").
 * (The earlier Ernan 5 Dec Sheet is kept as it was; this uses a new one.)
 */

const CONFIG = {
  CAPACITY: 40,                              // total spots
  MINIMUM: 0,                                // no minimum for this session
  DEADLINE: '2027-01-31T23:59:00+04:00',     // registrations close (Dubai time)
  SHEET_TITLE: 'HyperActive — Andrew & team sign-ups',
  SHEET_KEY: 'SHEET_ID_ANDREW',              // script property holding this Sheet's id
  DAYS: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  TIMES: ['Morning', 'Afternoon', 'Evening']
};

/** Run once from the editor: creates the Sheet and logs its link. */
function setup() {
  Logger.log('Sheet: ' + sheet_().getParent().getUrl());
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.action === 'freecount') return json_(freeCount_());     // free-session counter (numbers only)
  if (p.action === 'site') return json_(siteLead_(p));       // website lead, fallback when POST is blocked
  if (p.action === 'register') return json_(register_(p));   // fallback when POST is blocked
  return json_(status_(rows_(sheet_())));
}

function doPost(e) {
  let form = {};
  try { form = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) {}
  if (form.form === 'site') return json_(siteLead_(form));   // hyperactive360 website leads
  return json_(register_(form));
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function sheet_() {
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty(CONFIG.SHEET_KEY);
  let ss = null;
  if (id) { try { ss = SpreadsheetApp.openById(id); } catch (err) { ss = null; } }
  if (!ss) {
    ss = SpreadsheetApp.create(CONFIG.SHEET_TITLE);
    props.setProperty(CONFIG.SHEET_KEY, ss.getId());
  }
  const sh = ss.getSheets()[0];
  if (sh.getLastRow() === 0) {
    sh.setName('Registrations');
    sh.appendRow(['Registered at', 'Full name', 'Shown publicly as', 'Email', 'Phone', 'Days that work', 'Times that work']);
    sh.setFrozenRows(1);
    sh.getRange('A1:G1').setFontWeight('bold');
  }
  return sh;
}

function rows_(sh) {
  const n = sh.getLastRow();
  return n < 2 ? [] : sh.getRange(2, 1, n - 1, 7).getValues().filter(r => String(r[1]).trim() !== '');
}

function status_(rows) {
  const deadline = new Date(CONFIG.DEADLINE).getTime();
  const tally = (list, col) => {
    const out = {}; list.forEach(k => out[k] = 0);
    rows.forEach(r => String(r[col]).split(',').map(x => x.trim()).forEach(k => { if (k in out) out[k]++; }));
    return out;
  };
  return {
    days: tally(CONFIG.DAYS, 5),               // vote counts only, no names
    times: tally(CONFIG.TIMES, 6),
    names: rows.map(r => String(r[2])),        // public names only
    count: rows.length,
    capacity: CONFIG.CAPACITY,
    minimum: CONFIG.MINIMUM,
    deadline: CONFIG.DEADLINE,
    full: rows.length >= CONFIG.CAPACITY,
    closed: Date.now() > deadline || rows.length >= CONFIG.CAPACITY
  };
}

function clean_(v, max) {
  return String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, max);
}

// Stops a typed value from being read as a spreadsheet formula.
function safeCell_(v) {
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function publicName_(full) {
  const first = full.split(' ')[0] || '';
  return first.charAt(0).toUpperCase() + first.slice(1);
}

function register_(form) {
  const name = clean_(form.name, 80);
  const email = clean_(form.email, 120).toLowerCase();
  const phone = clean_(form.phone, 30);
  const digits = phone.replace(/\D/g, '');
  const pick = (v, list) => String(v == null ? '' : v).split(',').map(x => x.trim()).filter(x => list.indexOf(x) >= 0).join(', ');
  const days = pick(form.days, CONFIG.DAYS);
  const times = pick(form.times, CONFIG.TIMES);

  if (name.length < 2) return { ok: false, error: 'Please enter your full name.' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: 'Please enter a valid email address.' };
  if (digits.length < 7 || digits.length > 15) return { ok: false, error: 'Please enter a valid phone number.' };

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sh = sheet_();
    const rows = rows_(sh);
    const st = status_(rows);
    if (st.full) return { ok: false, error: 'Sorry, all ' + CONFIG.CAPACITY + ' spots are taken.', status: st };
    if (st.closed) return { ok: false, error: 'Registration has closed.', status: st };

    const dup = rows.some(r =>
      String(r[3]).toLowerCase() === email ||
      String(r[4]).replace(/\D/g, '').slice(-9) === digits.slice(-9));
    if (dup) return { ok: false, error: "You're already registered with this email or phone number.", status: st };

    const pub = publicName_(name);
    sh.appendRow([new Date(), safeCell_(name), safeCell_(pub), safeCell_(email), "'" + phone, days, times]);
    SpreadsheetApp.flush();
    return { ok: true, publicName: pub, status: status_(rows_(sh)) };
  } finally {
    lock.releaseLock();
  }
}

/* ================= HyperActive 360 website leads =================
 * Sent by https://hyperactive360.manyadsouza.tech (booking + group forms).
 * Saved to a separate Sheet, "HyperActive 360 — Website leads" (script property SHEET_ID_SITE).
 * Nothing is sent back except ok / error.
 */
const SITE = {
  SHEET_TITLE: 'HyperActive 360 — Website leads',
  SHEET_KEY: 'SHEET_ID_SITE',
  HEADERS: ['Received (Dubai)', 'Name', 'WhatsApp / phone', 'Email', 'Form', 'Wants', 'People', 'Slots', 'Organisation', 'Date wanted',
            'Ad angle', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'Referrer', 'Landing page', 'Status', 'Notes', 'Birthday', 'Referred by']
};

function siteSheet_() {
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty(SITE.SHEET_KEY), ss = null;
  if (id) { try { ss = SpreadsheetApp.openById(id); } catch (err) { ss = null; } }
  if (!ss) { ss = SpreadsheetApp.create(SITE.SHEET_TITLE); props.setProperty(SITE.SHEET_KEY, ss.getId()); }
  const sh = ss.getSheets()[0];
  if (sh.getLastRow() === 0) {
    sh.setName('Leads');
    sh.appendRow(SITE.HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, SITE.HEADERS.length).setFontWeight('bold');
  }
  return sh;
}

/** Run once from the editor to create the website-leads Sheet and log its link. */
function setupSite() { Logger.log('Website leads Sheet: ' + siteSheet_().getParent().getUrl()); }

function siteLead_(f) {
  const c = (k, n) => safeCell_(clean_(f[k], n || 150));
  const name = clean_(f.name, 80), phone = clean_(f.phone, 30), email = clean_(f.email, 120).toLowerCase();
  const digits = phone.replace(/\D/g, '');
  const kind = clean_(f.kind, 20);
  const bday = clean_(f.birthday, 10);
  if (clean_(f.website, 10)) return { ok: true };                       // bot trap: pretend success
  if (name.length < 2) return { ok: false, error: 'Please add your name.' };
  if (digits.length < 9 || digits.length > 15) return { ok: false, error: 'Please add a valid phone number.' };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: 'Please check your email.' };
  if (kind === 'free40') {
    if (!email) return { ok: false, error: 'Please add your email.' };
    if (!/^\d{4}-\d{2}-\d{2}$/.test(bday)) return { ok: false, error: 'Please add your birthday.' };
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sh = siteSheet_();
    if (kind === 'free40') {
      const n = sh.getLastRow();
      const rows = n < 2 ? [] : sh.getRange(2, 1, n - 1, 5).getValues();
      const dup = rows.some(r => String(r[4]) === 'free40' && (String(r[3]).toLowerCase() === email ||
        String(r[2]).replace(/\D/g, '').slice(-9) === digits.slice(-9)));
      if (dup) return { ok: false, error: "You're already signed up with this email or phone. We'll message you on WhatsApp." };
    }
    const when = Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyyy-MM-dd HH:mm');
    sh.appendRow([when, safeCell_(name), "'" + phone, safeCell_(email), kind, c('plan', 30), c('people', 10), c('slots', 80),
      c('org', 100), f.date ? "'" + c('date', 60) : '', c('angle', 30), c('utm_source'), c('utm_medium'), c('utm_campaign'), c('utm_content'), c('utm_term'),
      c('fbclid', 200), c('referrer', 200), c('landing', 200), 'New', '', bday ? "'" + bday : '', c('ref', 40)]);
    SpreadsheetApp.flush();
    return { ok: true };
  } finally {
    lock.releaseLock();
  }
}

/** Free first-session counter: sign-ups of kind free40 that were not invited by a friend. Returns a number only. */
function freeCount_() {
  const sh = siteSheet_();
  const n = sh.getLastRow();
  if (n < 2) return { ok: true, count: 0 };
  const rows = sh.getRange(2, 1, n - 1, 23).getValues();
  const count = rows.filter(r => String(r[4]) === 'free40' && !String(r[22]).trim()).length;
  return { ok: true, count: count };
}
