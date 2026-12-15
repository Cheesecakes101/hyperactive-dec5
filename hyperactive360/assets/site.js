(function () {
  'use strict';
  var C = window.HA_CONFIG || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var preOpen = Date.now() < new Date(C.OPENS || 0).getTime();

  /* ---------- Tracking (loads only when an ID is set in config.js) ---------- */
  if (C.META_PIXEL_ID) {
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', C.META_PIXEL_ID); fbq('track', 'PageView');
  }
  if (C.GA4_ID) {
    var g = document.createElement('script'); g.async = true; g.src = 'https://www.googletagmanager.com/gtag/js?id=' + C.GA4_ID; document.head.appendChild(g);
    window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date()); gtag('config', C.GA4_ID);
  }
  function track(name, props, metaEvent, metaProps) {
    props = props || {};
    try { if (window.gtag) gtag('event', name, props); } catch (e) {}
    try { if (window.fbq && metaEvent) fbq('track', metaEvent, metaProps || {}); } catch (e) {}
    window.dataLayer = window.dataLayer || []; dataLayer.push(Object.assign({ event: name }, props));
  }

  /* ---------- Where did this visitor come from? (saved with the lead) ---------- */
  var qs = new URLSearchParams(location.search);
  var KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid', 'a'];
  var src = {};
  try { src = JSON.parse(sessionStorage.getItem('ha_src') || '{}'); } catch (e) {}
  KEYS.forEach(function (k) { if (qs.get(k)) src[k] = qs.get(k).slice(0, 150); });
  if (!src.referrer && document.referrer && document.referrer.indexOf(location.host) < 0) src.referrer = document.referrer.slice(0, 200);
  if (!src.landing) src.landing = location.pathname + location.search.slice(0, 200);
  try { sessionStorage.setItem('ha_src', JSON.stringify(src)); } catch (e) {}

  /* ---------- Match the hero to the ad they clicked ---------- */
  // Use ?a=parents (etc.) in the ad link, or put the ad name in utm_content (e.g. "ANG3-PARENTS static a").
  var ANGLES = {
    gym: { t: 'Hate the gym? <span class="grad">Same.</span>' },
    resolution: { t: 'A resolution you’ll <span class="grad">actually keep.</span>', s: 'Most January resolutions die because the gym is boring. Ours is a game. The floor and walls light up and react to every move, and two coaches turn it into a full-body workout you’ll look forward to.' },
    parents: { t: 'The weekend plan where <span class="grad">you play too.</span>', s: 'Most kids’ activities in Dubai, you sit and watch. Not here. Our coaches turn a full-body workout into a game for the whole family, and nobody checks a phone for an hour. Ages 6+.', cta: 'Book a family session · AED 249', plan: 'family', people: '4', b: 'Family of four is AED 249.' },
    beginners: { t: 'Never trained? <span class="grad">Perfect.</span>', s: 'Our two coaches have more than 60 years’ experience between them, and they love getting everyday people moving. They set every game to your level. No mirrors, no judging. You just play.' },
    desk: { t: 'Desk all day? <span class="grad">Swap the scroll for a game.</span>', s: 'The most fun hour of your week is a real functional workout that plays like a game. Wednesday evening classes in Al Quoz.', slot: 'Wed evening' },
    friends: { t: 'Skip brunch. <span class="grad">Compete instead.</span>', s: 'Bring your friends and compete as a team in an arena that lights up with every move. A real workout, and a lot of laughing. Weekend mornings in Al Quoz.', people: '3', b: 'AED 59 each for your first session.' },
    runners: { t: 'Cross-training that <span class="grad">feels like a game.</span>', s: 'Add sprints, agility and reaction games on a lit-up floor, coached by trainers with 60+ years’ experience. Indoors and air-conditioned.' },
    waitlist: { t: 'Back 1 January. <span class="grad">Get first pick.</span>', s: 'We put the fun in functional. Join the opening list: the first 40 get first pick of opening-week slots and the AED 59 intro session.' }
  };
  function detectAngle() {
    var raw = ((src.a || '') + ' ' + (src.utm_content || '') + ' ' + (src.utm_campaign || '')).toLowerCase();
    var map = [['parent', 'parents'], ['ang3', 'parents'], ['famil', 'parents'], ['resolution', 'resolution'], ['ang2', 'resolution'],
      ['beginner', 'beginners'], ['ang4', 'beginners'], ['desk', 'desk'], ['ang5', 'desk'], ['friend', 'friends'], ['ang6', 'friends'],
      ['runner', 'runners'], ['ang7', 'runners'], ['gymhater', 'gym'], ['ang1', 'gym'], ['gym', 'gym'], ['wait', 'waitlist']];
    for (var i = 0; i < map.length; i++) if (raw.indexOf(map[i][0]) >= 0) return map[i][1];
    return '';
  }
  var angle = detectAngle(), A = ANGLES[angle];
  if (A && $('#h-title')) {
    $('#h-title').innerHTML = A.t;
    if (A.s) $('#h-sub').textContent = A.s;
    if (A.cta) $('#h-cta-label').textContent = A.cta;
    if (A.plan) $('#h-cta').dataset.plan = A.plan;
    if (A.people) $('#h-cta').dataset.people = A.people;
    if (A.slot) $('#h-cta').dataset.slot = A.slot;
    if (A.b && $('#b-title')) $('#b-title').textContent = A.b;
    // preset the form for this visitor
    setTimeout(function () { preset({ plan: A.plan, people: A.people, slot: A.slot }); }, 0);
  }

  /* ---------- Before / after opening day ---------- */
  $$('[data-pre]').forEach(function (el) { el.hidden = !preOpen; });
  $$('[data-post]').forEach(function (el) { el.hidden = preOpen; });
  if (!preOpen) {
    $$('#f-submit [data-cta-label]').forEach(function (el) { el.textContent = 'Book my AED 59 session'; });
    if ($('#h-micro')) $('#h-micro').textContent = 'No payment needed to book. We confirm your slot on WhatsApp.';
  }

  /* ---------- WhatsApp links ---------- */
  function waLink(text) { return 'https://wa.me/' + C.WHATSAPP + '?text=' + encodeURIComponent(text); }
  var waDefault = document.body.dataset.wa || 'Hi HyperActive 360! I’d like to book a session.';
  $$('[data-wa]').forEach(function (a) {
    a.href = waLink(waDefault); a.target = '_blank'; a.rel = 'noopener';
    a.addEventListener('click', function () { track('whatsapp_clicked', { location: a.dataset.wa }, 'Contact'); });
  });

  /* ---------- CTA clicks preset the form ---------- */
  var planSel = $('#f-plan');
  function preset(o) {
    if (!o) return;
    if (o.plan && planSel && planSel.querySelector('option[value="' + o.plan + '"]')) planSel.value = o.plan;
    if (o.people) { var r = $('input[name=people][value="' + o.people + '"]'); if (r) r.checked = true; }
    if (o.slot) { var c = $('input[name=slots][value="' + o.slot + '"]'); if (c) c.checked = true; }
    if (o.kind) { var k = $('#f-kind'); if (k && k.querySelector('option[value="' + o.kind + '"]')) k.value = o.kind; }
    updateSubmit();
  }
  var LABELS = { intro: 'Reserve my AED 59 spot', family: 'Reserve our family session', dropin: 'Reserve my drop-in', pack5: 'Get my 5 sessions', pack10: 'Get my 10 sessions', info: 'Send me the details' };
  function updateSubmit() {
    var b = $('#f-submit [data-cta-label]'); if (!b || !planSel) return;
    var t = LABELS[planSel.value] || LABELS.intro;
    if (!preOpen) t = t.replace('Reserve', 'Book');
    b.textContent = t;
  }
  if (planSel) planSel.addEventListener('change', updateSubmit);
  $$('[data-cta]').forEach(function (a) {
    a.addEventListener('click', function () {
      track('cta_clicked', { location: a.dataset.cta, plan: a.dataset.plan || '' });
      preset({ plan: a.dataset.plan, people: a.dataset.people, slot: a.dataset.slot, kind: a.dataset.kind });
    });
  });

  var HASHKIND = { '#schools': 'school', '#corporate': 'corporate', '#parties': 'party' };
  if (HASHKIND[location.hash]) setTimeout(function () { preset({ kind: HASHKIND[location.hash] }); }, 0);

  /* ---------- Sticky bar hides when the form is on screen ---------- */
  var sticky = $('#sticky'), book = $('#book');
  if (sticky && book && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { sticky.classList.toggle('hide', es[0].isIntersecting); }, { threshold: 0.15 }).observe(book);
  }

  /* ---------- Lazy-play the reactions video ---------- */
  $$('video[preload=none]').forEach(function (v) {
    if (!('IntersectionObserver' in window)) return;
    new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) v.play().catch(function () {}); else v.pause(); }); }).observe(v);
  });

  /* ---------- Lead form ---------- */
  var form = $('#lead'); if (!form) return;
  var started = false;
  form.addEventListener('input', function () { if (!started) { started = true; track('form_started', { form: form.dataset.form || 'booking' }); } });

  var PRICES = { intro: 59, family: 249, dropin: 120, pack5: 450, pack10: 800 };
  function val(n) { var el = form.elements[n]; return el ? String(el.value || '').trim() : ''; }
  function checked(n) { return $$('input[name="' + n + '"]:checked', form).map(function (i) { return i.value; }); }
  function showErr(msg, el) {
    var e = $('#f-err'); e.textContent = msg; e.hidden = false;
    $$('[aria-invalid]', form).forEach(function (x) { x.removeAttribute('aria-invalid'); });
    if (el) { el.setAttribute('aria-invalid', 'true'); el.focus(); }
  }
  function timed(url, opts, ms) {
    var ac = new AbortController(), t = setTimeout(function () { ac.abort(); }, ms);
    return fetch(url, Object.assign({}, opts, { signal: ac.signal })).finally(function () { clearTimeout(t); });
  }

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (val('website')) return; // bot trap
    var name = val('name'), phone = val('phone'), email = val('email');
    var digits = phone.replace(/\D/g, '');
    if (name.length < 2) return showErr('Please add your name.', form.elements.name);
    if (digits.length < 9 || digits.length > 15) return showErr('Please add your WhatsApp number, e.g. +971 50 123 4567.', form.elements.phone);
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showErr('That email doesn’t look right. You can also leave it empty.', form.elements.email);
    $('#f-err').hidden = true;

    var kind = form.dataset.form || 'booking';
    var data = {
      form: 'site', kind: kind, name: name, phone: phone, email: email,
      plan: val('plan') || val('kind'), slots: checked('slots').join(', '), people: (checked('people')[0] || val('people')),
      org: val('org'), date: val('date'), message: val('message'),
      angle: angle, page: location.pathname
    };
    KEYS.concat(['referrer', 'landing']).forEach(function (k) { if (src[k]) data[k] = src[k]; });

    var btn = $('#f-submit'); btn.setAttribute('aria-busy', 'true');
    var label = btn.querySelector('[data-cta-label]'), old = label.textContent; label.textContent = 'Sending…';

    send(data).then(function (ok) {
      var value = PRICES[data.plan] || 0;
      track('generate_lead', { form: kind, plan: data.plan, value: value, currency: 'AED', angle: angle || 'none' }, 'Lead', { content_name: data.plan, value: value, currency: 'AED' });
      done(data, ok);
    }).finally(function () { btn.removeAttribute('aria-busy'); label.textContent = old; });
  });

  function send(data) {
    if (!C.API) return Promise.resolve(false);
    return timed(C.API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data) }, 12000)
      .then(function (r) { return r.json(); })
      .then(function (j) { return !!(j && j.ok); })
      .catch(function () {
        // Fallback for browsers that block the POST redirect.
        var q = new URLSearchParams(Object.assign({ action: 'site' }, data)).toString();
        return timed(C.API + '?' + q, {}, 15000).then(function (r) { return r.json(); }).then(function (j) { return !!(j && j.ok); }).catch(function () { return false; });
      });
  }

  var PLAN_TXT = { intro: 'my AED 59 first session', family: 'a family session (AED 249)', dropin: 'a drop-in (AED 120)', pack5: 'the 5-session pack (AED 450)', pack10: 'the 10-session pack (AED 800)', info: 'more details', school: 'a school session', corporate: 'a corporate team event', party: 'a birthday / private group' };
  function done(d, saved) {
    var first = d.name.split(' ')[0];
    var msg = 'Hi HyperActive 360! I’m ' + d.name + '. I’d like ' + (PLAN_TXT[d.plan] || 'to book') +
      (d.people ? ' for ' + d.people + (d.people === '1' ? ' person' : ' people') : '') +
      (d.slots ? '. Slots that suit me: ' + d.slots : '') + (d.org ? '. Organisation: ' + d.org : '') + (d.date ? '. Date: ' + d.date : '') + '.';
    var wv = $('#done-waiver'); if (wv) { if (C.WAIVER_URL) wv.href = C.WAIVER_URL; else wv.closest('li').hidden = true; }
    $('#done-wa').href = waLink(msg); $('#done-wa').target = '_blank'; $('#done-wa').rel = 'noopener';
    $('#done-title').textContent = saved ? 'Thanks, ' + first + '! You’re on the list.' : 'Almost there, ' + first + '. Tap below to send it on WhatsApp.';
    form.hidden = true; $('#done').hidden = false;
    $('#done').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
})();
