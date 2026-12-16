/* PhotoPermis — script des pages secondaires (assistance, conditions, confidentialité, 404).
   Le Google tag et le Consent Mode sont initialisés dans le <head> de chaque page. */
(function () {
  'use strict';
  var d = document;
  d.documentElement.classList.add('js');

  /* Adresses construites en JS : évite toute réécriture des emails par les proxys */
  var DOMAIN = 'photopermis.fr';
  function email(user) { return user + '@' + DOMAIN; }

  /* 1. Liens vers l'app : document par défaut + paramètres d'annonce transmis */
  var APP = 'https://app.photopermis.fr/step1';
  var forward = [];
  try {
    new URLSearchParams(location.search).forEach(function (v, k) {
      if (k !== 'doc' && k !== 'dt') forward.push(encodeURIComponent(k) + '=' + encodeURIComponent(v));
    });
  } catch (e) {}
  d.querySelectorAll('a.js-cta').forEach(function (a) {
    var dt = a.getAttribute('data-dt') || 'Permis de conduire';
    a.href = APP + '?dt=' + encodeURIComponent(dt) + (forward.length ? '&' + forward.join('&') : '');
  });

  /* 2. Suivi des clics vers l'app (même événement que la page d'accueil) */
  d.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a.js-cta') : null;
    if (!a || typeof window.gtag !== 'function') return;
    var now = new Date();
    window.gtag('event', 'photo_cta_click', {
      event_category: 'PhotoPermis_Widget',
      event_label: a.getAttribute('data-dt') || 'Permis de conduire',
      cta_location: a.getAttribute('data-cta') || 'autre',
      heure_precise: now.getHours() + ':' + String(now.getMinutes()).padStart(2, '0') + ':' + String(now.getSeconds()).padStart(2, '0'),
      timestamp_iso: now.toISOString()
    });
  });

  /* 3. En-tête au scroll */
  var header = d.querySelector('.site-header');
  if (header) {
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* 4. Bandeau cookies (Consent Mode v2, même cookie que la page d'accueil) */
  var banner = d.getElementById('consent');
  function getConsent() { var m = d.cookie.match(/(?:^|;\s*)pp_consent=(granted|denied)/); return m ? m[1] : null; }
  function setConsent(v) {
    var domain = /(^|\.)photopermis\.fr$/.test(location.hostname) ? ';domain=.photopermis.fr' : '';
    d.cookie = 'pp_consent=' + v + ';max-age=15724800;path=/;SameSite=Lax' + domain + (location.protocol === 'https:' ? ';Secure' : '');
    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', { ad_storage: v, ad_user_data: v, ad_personalization: v, analytics_storage: v });
    }
  }
  if (banner) {
    if (!getConsent()) banner.hidden = false;
    banner.addEventListener('click', function (e) {
      var b = e.target.closest('[data-consent]');
      if (!b) return;
      setConsent(b.getAttribute('data-consent'));
      banner.hidden = true;
    });
    d.querySelectorAll('.js-cookie-settings').forEach(function (b) {
      b.addEventListener('click', function () { banner.hidden = false; });
    });
  }

  /* 5. Boutons « Copier » */
  function copyText(text, btn) {
    var done = function () {
      if (!btn) return;
      var label = btn.getAttribute('data-label') || btn.textContent;
      btn.setAttribute('data-label', label);
      btn.textContent = 'Copié';
      btn.classList.add('is-done');
      setTimeout(function () { btn.textContent = label; btn.classList.remove('is-done'); }, 1800);
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
    } else { fallbackCopy(text); done(); }
  }
  function fallbackCopy(text) {
    var t = d.createElement('textarea');
    t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
    d.body.appendChild(t); t.select();
    try { d.execCommand('copy'); } catch (e) {}
    d.body.removeChild(t);
  }
  d.querySelectorAll('[data-copy-user]').forEach(function (b) {
    b.addEventListener('click', function () { copyText(email(b.getAttribute('data-copy-user')), b); });
  });

  /* 6. Formulaire de contact : prépare l'email dans la messagerie du visiteur */
  var form = d.getElementById('contact-form');
  if (form) {
    var sent = d.getElementById('contact-sent');
    var lastMail = null;
    var messages = {
      valueMissing: 'Ce champ est obligatoire.',
      typeMismatch: 'Indiquez une adresse email valide, par exemple nom@exemple.fr.'
    };
    function showError(field) {
      var box = field.closest('.field');
      var err = box.querySelector('.field__error');
      var msg = field.validity.valid ? '' : (field.validity.typeMismatch ? messages.typeMismatch : messages.valueMissing);
      box.classList.toggle('is-error', !!msg);
      field.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (msg && !err) {
        err = d.createElement('p');
        err.className = 'field__error';
        err.id = field.id + '-error';
        box.appendChild(err);
        field.setAttribute('aria-describedby', err.id);
      }
      if (err) err.textContent = msg;
      return !msg;
    }
    var fields = form.querySelectorAll('input, select, textarea');
    fields.forEach(function (f) {
      f.addEventListener('blur', function () { if (f.value) showError(f); });
      f.addEventListener('input', function () { if (f.closest('.field').classList.contains('is-error')) showError(f); });
      f.addEventListener('change', function () { if (f.closest('.field').classList.contains('is-error')) showError(f); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      fields.forEach(function (f) { if (!showError(f) && !firstBad) firstBad = f; });
      if (firstBad) { firstBad.focus(); return; }

      var data = {
        name: form.elements.name.value.trim(),
        email: form.elements.email.value.trim(),
        subject: form.elements.subject.value,
        message: form.elements.message.value.trim()
      };
      var to = email(data.subject === 'Partenariat' ? 'contact' : 'support');
      var subject = '[PhotoPermis] ' + data.subject + ' – ' + data.name;
      var body = data.message + '\n\n—\nNom : ' + data.name + '\nEmail : ' + data.email;
      lastMail = { to: to, subject: subject, body: body };

      var q = 'subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      sent.querySelector('.js-to').textContent = to;
      sent.querySelector('.js-gmail').href = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(to) + '&su=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      sent.querySelector('.js-outlook').href = 'https://outlook.live.com/mail/0/deeplink/compose?to=' + encodeURIComponent(to) + '&' + q;

      if (typeof window.gtag === 'function') window.gtag('event', 'contact_email_prepare', { subject: data.subject });
      window.location.href = 'mailto:' + to + '?' + q;

      form.hidden = true;
      sent.hidden = false;
      sent.focus();
    });

    sent.querySelector('.js-copy-message').addEventListener('click', function (e) {
      if (!lastMail) return;
      copyText('À : ' + lastMail.to + '\nObjet : ' + lastMail.subject + '\n\n' + lastMail.body, e.currentTarget);
    });
    sent.querySelector('.js-edit').addEventListener('click', function () {
      sent.hidden = true;
      form.hidden = false;
      form.elements.message.focus();
    });
  }

  /* 7. Sommaire des pages légales : ouvert sur ordinateur, section active surlignée */
  var toc = d.querySelector('.toc details');
  if (toc) {
    var wide = window.matchMedia('(min-width: 961px)');
    var setOpen = function () { toc.open = wide.matches; };
    setOpen();
    if (wide.addEventListener) wide.addEventListener('change', setOpen);
    toc.addEventListener('click', function (e) {
      if (e.target.closest('a') && !wide.matches) toc.open = false;
    });
    var links = {};
    toc.querySelectorAll('a[href^="#"]').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
    if ('IntersectionObserver' in window) {
      var current = null;
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting && links[en.target.id]) {
            if (current) current.classList.remove('is-active');
            current = links[en.target.id];
            current.classList.add('is-active');
          }
        });
      }, { rootMargin: '-20% 0px -70% 0px' });
      Object.keys(links).forEach(function (id) { var s = d.getElementById(id); if (s) io.observe(s); });
    }
  }

  /* 8. Impression */
  d.querySelectorAll('[data-print]').forEach(function (b) {
    b.addEventListener('click', function () { window.print(); });
  });

  /* 9. Apparition douce */
  var items = d.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); ro.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    items.forEach(function (el) { ro.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* 10. Année */
  d.querySelectorAll('.js-year').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
