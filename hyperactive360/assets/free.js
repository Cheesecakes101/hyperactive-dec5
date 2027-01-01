(function () {
  'use strict';
  var C = window.HA_CONFIG || {};
  var $ = function (s) { return document.querySelector(s); };
  var form = $('#free-form'); if (!form) return;
  var SPOTS = C.FREE_SPOTS || 40;

  function track(name, props, metaEvent, metaProps) {
    try { if (window.gtag) gtag('event', name, props || {}); } catch (e) {}
    try { if (window.fbq && metaEvent) fbq('track', metaEvent, metaProps || {}); } catch (e) {}
  }
  function timed(url, opts, ms) {
    var ac = new AbortController(), t = setTimeout(function () { ac.abort(); }, ms);
    return fetch(url, Object.assign({}, opts, { signal: ac.signal })).finally(function () { clearTimeout(t); });
  }

  /* ---- Invited by a friend? (link looks like free.html?ref=Sara) ---- */
  var qs = new URLSearchParams(location.search);
  var ref = (qs.get('ref') || '').replace(/[^\p{L}\p{N} .'-]/gu, '').trim().slice(0, 40);
  if (ref) {
    $('#invite').textContent = ref + ' invited you. Your first session is free too.';
    $('#invite').hidden = false;
    $('#go-label').textContent = 'Claim my free session';
  }

  /* ---- Birthday pickers ---- */
  var d = form.elements.bd, m = form.elements.bm, y = form.elements.by;
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  for (var i = 1; i <= 31; i++) d.add(new Option(i, i));
  MONTHS.forEach(function (n, i) { m.add(new Option(n, i + 1)); });
  var thisYear = new Date().getFullYear();
  for (var yr = thisYear - 5; yr >= thisYear - 95; yr--) y.add(new Option(yr, yr));

  var first = new Date(C.FIRST_SESSION_DATE || Date.now());

  /* ---- Session slots (from config.js SLOTS; past ones hidden) ---- */
  var grid = $('#slot-grid'), now = Date.now();
  var slots = (C.SLOTS || []).filter(function (s) { return new Date(s[0]).getTime() > now + 3 * 3600 * 1000; });
  if (!slots.length) { $('#slots').hidden = true; }
  slots.forEach(function (s, i) {
    var parts = s[1].split(', ');
    var lab = document.createElement('label'); lab.className = 'slot';
    var inp = document.createElement('input'); inp.type = 'radio'; inp.name = 'slot'; inp.value = s[1]; inp.dataset.when = s[0];
    var sp = document.createElement('span');
    var b = document.createElement('b'); b.textContent = parts[0];
    var sm = document.createElement('small'); sm.textContent = (parts[1] || '') + (i === 0 ? ' · first session' : '');
    sp.appendChild(b); sp.appendChild(sm); lab.appendChild(inp); lab.appendChild(sp); grid.appendChild(lab);
  });
  function chosenSlot() { var r = form.querySelector('input[name=slot]:checked'); return r || null; }
  grid.addEventListener('change', function () {
    var r = chosenSlot(); if (r) { first = new Date(r.dataset.when); $('#slots').removeAttribute('aria-invalid'); onBday(); }
  });
  function ageOn(bd, when) {
    var a = when.getFullYear() - bd.getFullYear();
    if (when.getMonth() < bd.getMonth() || (when.getMonth() === bd.getMonth() && when.getDate() < bd.getDate())) a--;
    return a;
  }
  function birthday() {
    if (!d.value || !m.value || !y.value) return null;
    var bd = new Date(+y.value, +m.value - 1, +d.value);
    if (bd.getMonth() !== +m.value - 1) return 'bad';           // e.g. 31 February
    return bd;
  }
  function onBday() {
    var bd = birthday();
    $('#age-note').hidden = !(bd && bd !== 'bad' && ageOn(bd, first) < 18);
  }
  [d, m, y].forEach(function (s) { s.addEventListener('change', onBday); });

  /* ---- Free spots left ---- */
  function showCount(taken) {
    if (typeof taken !== 'number') return;
    var left = Math.max(0, SPOTS - taken);
    $('#left').textContent = left;
    $('#taken').textContent = taken ? taken + ' claimed' : '';
    $('#meter').hidden = false;
    requestAnimationFrame(function () { $('#bar').style.width = Math.min(100, Math.round(taken / SPOTS * 100)) + '%'; });
    if (left === 0 && !ref) {
      $('#ft').textContent = 'Join the waitlist';
      $('#go-label').textContent = 'Join the waitlist';
      $('#left').parentNode.innerHTML = 'All ' + SPOTS + ' free spots are taken. Join the waitlist and we’ll message you.';
    }
  }
  if (C.API) timed(C.API + '?action=freecount&t=' + Date.now(), {}, 15000)
    .then(function (r) { return r.json(); }).then(function (j) { if (j && j.ok) showCount(j.count); }).catch(function () {});

  /* ---- Submit ---- */
  var started = false;
  form.addEventListener('input', function () { if (!started) { started = true; track('form_started', { form: 'free40' }); } });

  function err(msg, el) {
    var e = $('#err'); e.textContent = msg; e.hidden = false;
    Array.prototype.forEach.call(form.querySelectorAll('[aria-invalid]'), function (x) { x.removeAttribute('aria-invalid'); });
    if (el) { el.setAttribute('aria-invalid', 'true'); el.focus(); }
  }

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (form.elements.website.value) return;
    var name = form.elements.name.value.trim(), email = form.elements.email.value.trim(), phone = form.elements.phone.value.trim();
    var digits = phone.replace(/\D/g, ''), bd = birthday();
    if (name.length < 2) return err('Please add your full name.', form.elements.name);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return err('Please check your email address.', form.elements.email);
    if (digits.length < 9 || digits.length > 15) return err('Please add your WhatsApp number, e.g. +971 50 123 4567.', form.elements.phone);
    var slotEl = chosenSlot();
    if (slots.length && !slotEl) { $('#slots').setAttribute('aria-invalid', 'true'); return err('Please pick your session.', form.querySelector('input[name=slot]')); }
    if (!bd) return err('Please add your birthday.', !d.value ? d : !m.value ? m : y);
    if (bd === 'bad') return err('That date doesn’t exist. Please check the day and month.', d);
    if (ageOn(bd, first) < 6) return err('Sessions are for ages 6 and up.', y);
    $('#err').hidden = true;

    var src = {}; try { src = JSON.parse(sessionStorage.getItem('ha_src') || '{}'); } catch (e) {}
    var iso = bd.getFullYear() + '-' + String(bd.getMonth() + 1).padStart(2, '0') + '-' + String(bd.getDate()).padStart(2, '0');
    var data = { form: 'site', kind: 'free40', name: name, email: email, phone: phone, birthday: iso, ref: ref, page: location.pathname,
      date: slotEl ? slotEl.value : (C.FIRST_SESSION_LABEL || ''), slots: slotEl ? slotEl.value : '' };
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'referrer', 'landing'].forEach(function (k) { if (src[k]) data[k] = src[k]; });

    var btn = $('#go'), label = $('#go-label'), old = label.textContent;
    btn.setAttribute('aria-busy', 'true'); label.textContent = 'Saving your spot…';

    send(data).then(function (res) {
      if (res && res.ok === false && res.error) { err(res.error); return; }
      track('generate_lead', { form: 'free40', referred: ref ? 'yes' : 'no' }, 'Lead', { content_name: 'free40' });
      done(name, res && res.ok);
    }).finally(function () { btn.removeAttribute('aria-busy'); label.textContent = old; });
  });

  function send(data) {
    if (!C.API) return Promise.resolve(null);
    return timed(C.API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data) }, 12000)
      .then(function (r) { return r.json(); })
      .catch(function () {
        var q = new URLSearchParams(Object.assign({ action: 'site' }, data)).toString();
        return timed(C.API + '?' + q, {}, 15000).then(function (r) { return r.json(); }).catch(function () { return null; });
      });
  }

  function done(name, saved) {
    var firstName = name.split(' ')[0];
    var link = location.origin + location.pathname + '?ref=' + encodeURIComponent(firstName);
    $('#ok-title').textContent = saved ? 'See you there, ' + firstName + '!' : 'Almost there, ' + firstName + '.';
    if (!saved) {
      $('#ok-kicker').textContent = 'One more tap';
      var wa = 'https://wa.me/' + C.WHATSAPP + '?text=' + encodeURIComponent('Hi HyperActive 360! I’m ' + name + ' and I’d like my free first session. Email: ' + form.elements.email.value.trim());
      $('#share-wa').closest('li').insertAdjacentHTML('beforebegin', '<li><b>Send us your details</b><span>Our sign-up sheet didn’t answer. Tap below so we don’t miss you.</span><a class="btn" target="_blank" rel="noopener" href="' + wa + '">Send on WhatsApp</a></li>');
    }
    var slotEl = chosenSlot(); if (slotEl && $('#ok-slot')) $('#ok-slot').textContent = slotEl.value;
    var msg = 'I just got a free first session at HyperActive 360 in Al Quoz (immersive workout, Saturdays 10am and Wednesdays 7pm). Come with me, yours is free too: ' + link;
    $('#share-wa').href = 'https://wa.me/?text=' + encodeURIComponent(msg);
    $('#share-wa').addEventListener('click', function () { track('friend_invite', { method: 'whatsapp' }); });
    $('#copy').addEventListener('click', function () {
      (navigator.clipboard ? navigator.clipboard.writeText(link) : Promise.reject()).then(function () {
        $('#copy').textContent = 'Link copied ✓';
      }).catch(function () { $('#copy').textContent = link; });
      track('friend_invite', { method: 'copy' });
    });
    if (C.WAIVER_URL) $('#waiver').href = C.WAIVER_URL; else $('#waiver-step').hidden = true;
    form.hidden = true; $('#ok').hidden = false;
    $('#ok').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
})();
