/* Prototype: «Промокоди і сертифікати» (account-promo.html).
   - ?state=no-certs | no-promo | empty | certs-off — the empty states and every certificate inactive, put on .acc as data-state
   - «Скопіювати»: the code goes to the clipboard, the control says «Скопійовано» for 2 s (Figma stub 993:5759);
     on a certificate the card also comes out of its pocket for a moment */
(function () {
  'use strict';
  var root = document.querySelector('.acc');
  if (!root) return;

  var state = new URLSearchParams(location.search).get('state');
  if (state === 'no-certs' || state === 'no-promo' || state === 'empty' || state === 'certs-off') root.dataset.state = state;

  // the current menu pill in view where the menu is a row of pills (≤1279px; the row scrolls sideways)
  var current = root.querySelector('.acc-nav [aria-current="page"]');
  if (current && window.matchMedia('(max-width: 1279px)').matches) {
    // centred in the part of the row clear of the pinned «Вихід» and its fade; if it is wider than that part
    // (on a phone), its right edge at the fade, so the cut falls at the screen's edge
    var nav = current.closest('.acc-nav');
    var exit = nav.querySelector('.acc-nav__exit');
    var cs = getComputedStyle(nav);
    var box = nav.getBoundingClientRect();
    var from = parseFloat(cs.paddingLeft);
    var exitW = exit && !exit.contains(current) ? exit.offsetWidth : 0;
    var r = current.getBoundingClientRect();
    var left = r.left - box.left + nav.scrollLeft;
    var place = function (fade) {
      var to = nav.clientWidth - parseFloat(cs.paddingRight) - (exitW ? exitW + fade : 0);
      nav.scrollLeft = r.width <= to - from ? left - from - (to - from - r.width) / 2 : left + r.width - to;
    };
    // the fade is 40px at the row's end and 72px before it (account.css): placed for 40, and if that is not the end, for 72
    place(40);
    if (nav.scrollLeft < nav.scrollWidth - nav.clientWidth - 1) place(72);
    // the row at its end: the fade narrows so it does not cover the last pill (account.css)
    var atEnd = function () { nav.classList.toggle('is-end', nav.scrollLeft >= nav.scrollWidth - nav.clientWidth - 1); };
    atEnd();
    nav.addEventListener('scroll', atEnd, { passive: true });
  }

  // punched holes: each one a little off its spot (up to ±3 pocket units), different on every load — a punch by hand
  function jitter() { return (Math.random() * 6 - 3).toFixed(1); }
  root.querySelectorAll('.acc-punch').forEach(function (el) {
    var cs = getComputedStyle(el);
    ['--h1x', '--h1y', '--h2x', '--h2y'].forEach(function (v) {
      el.style.setProperty(v, (parseFloat(cs.getPropertyValue(v)) + Number(jitter())).toFixed(1));
    });
  });

  var live = document.createElement('div');
  live.className = 'visually-hidden';
  live.setAttribute('aria-live', 'polite');
  live.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap';
  root.appendChild(live);

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).catch(function () { return legacy(text); });
    return legacy(text);
  }
  function legacy(text) {
    return new Promise(function (resolve) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (e) { /* nothing to do in a prototype */ }
      ta.remove();
      resolve();
    });
  }

  root.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-copy]');
    if (btn && !btn.disabled) {
      var label = btn.querySelector('.acc-copy-label');
      // the state flips even if the browser refused the clipboard (no permission, an iframe)
      copyText(btn.dataset.copy).catch(function () {}).then(function () {
        clearTimeout(btn._t);
        btn.classList.add('is-copied');
        if (label) label.textContent = 'Скопійовано';
        live.textContent = 'Код ' + btn.dataset.copy + ' скопійовано';
        // a certificate's copy: the card comes out of the pocket and, after a moment, goes back
        var cert = btn.closest('.acc-cert');
        if (cert) {
          clearTimeout(cert._t);
          cert.classList.add('is-lifted');
          cert._t = setTimeout(function () { cert.classList.remove('is-lifted'); }, 900);
        }
        btn._t = setTimeout(function () {
          btn.classList.remove('is-copied');
          if (label) label.textContent = 'Скопіювати';
        }, 2000);
      });
      return;
    }
    // no PDF behind the prototype
    if (e.target.closest('[data-pdf]')) e.preventDefault();
  });
})();
