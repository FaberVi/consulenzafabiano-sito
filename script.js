/* Sito vetrina — JavaScript vanilla.
   Tutto il comportamento interattivo è progressivo: senza JS la
   pagina resta leggibile, con navigazione, tab e FAQ utilizzabili. */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Dati di contatto da contatti.js ---------- */
  var C = window.SITE_CONTACTS || {};
  document.querySelectorAll('[data-contact]').forEach(function (el) {
    var key = el.getAttribute('data-contact');
    if (C[key]) el.textContent = C[key];
  });
  document.querySelectorAll('[data-contact-href]').forEach(function (el) {
    var key = el.getAttribute('data-contact-href');
    if (key === 'emailHref' && C.email) {
      el.setAttribute('href', 'mailto:' + C.email);
    } else if (C[key]) {
      el.setAttribute('href', C[key]);
    }
  });

  /* ---------- Anno automatico nel footer ---------- */
  var yearEl = document.getElementById('annoFooter');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Menu mobile ---------- */
  var navToggle = document.getElementById('navToggle');
  var mainNav = document.getElementById('menuPrincipale');
  function setMenu(open) {
    mainNav.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Chiudi menu' : 'Apri menu');
  }
  if (navToggle && mainNav) {
    navToggle.addEventListener('click', function () {
      setMenu(!mainNav.classList.contains('open'));
    });
    mainNav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mainNav.classList.contains('open')) {
        setMenu(false);
        navToggle.focus();
      }
    });
    var desktopNav = window.matchMedia('(min-width: 901px)');
    var onNavChange = function () { if (desktopNav.matches) setMenu(false); };
    if (desktopNav.addEventListener) desktopNav.addEventListener('change', onNavChange);
    else if (desktopNav.addListener) desktopNav.addListener(onNavChange);
  }

  /* ---------- Reveal on-scroll ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { revealIO.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('visible'); });
  }

  /* ---------- Contatori animati ---------- */
  var counters = document.querySelectorAll('[data-count]');
  function animateCount(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    if (reduceMotion.matches) { el.textContent = String(target); return; }
    var duration = 1400, t0 = null;
    function tick(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(tick);
    }
    el.textContent = '0';
    requestAnimationFrame(tick);
  }
  if ('IntersectionObserver' in window) {
    var countIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          countIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { countIO.observe(el); });
  }

  /* ---------- Parallax leggero sull'hero ---------- */
  var heroImg = document.getElementById('heroImg');
  if (heroImg && !reduceMotion.matches) {
    var ticking = false;
    heroImg.style.transform = 'scale(1.06)';
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = window.scrollY || window.pageYOffset;
        if (y < window.innerHeight) {
          heroImg.style.transform = 'translateY(' + Math.round(y * 0.18) + 'px) scale(1.06)';
        }
        ticking = false;
      });
    }, { passive: true });
  }

  /* ---------- Tab stagioni (pattern ARIA: attivazione automatica) ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  var panelsBySeason = {};
  document.querySelectorAll('[data-pannello]').forEach(function (p) {
    panelsBySeason[p.getAttribute('data-pannello')] = p;
  });
  function activateTab(tab, focus) {
    tabs.forEach(function (t) {
      var active = t === tab;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
      t.tabIndex = active ? 0 : -1;
      var panel = panelsBySeason[t.getAttribute('data-stagione')];
      if (panel) {
        panel.classList.toggle('is-active', active);
        if (active) {
          /* Riavvia l'animazione di ingresso del pannello. */
          panel.style.animation = 'none';
          void panel.offsetWidth;
          panel.style.animation = '';
        }
      }
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { activateTab(tab, false); });
    tab.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
      else if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (e.key === 'Home') next = tabs[0];
      else if (e.key === 'End') next = tabs[tabs.length - 1];
      if (next) {
        e.preventDefault();
        activateTab(next, true);
      }
    });
  });

  /* ---------- Checklist documenti ISEE ---------- */
  var boxes = Array.prototype.slice.call(document.querySelectorAll('.checklist-card input[type="checkbox"]'));
  var checklistResult = document.getElementById('checklistResult');
  var checklistMissing = document.getElementById('checklistMissing');
  var checklistBar = document.getElementById('checklistBar');
  function updateChecklist() {
    var done = boxes.filter(function (b) { return b.checked; }).length;
    var total = boxes.length;
    if (checklistBar) checklistBar.style.width = total ? Math.round((done / total) * 100) + '%' : '0';
    if (!checklistResult) return;
    if (done === total) {
      checklistResult.textContent = '✓ Ottimo: hai tutti i documenti (' + done + ' su ' + total + '). Possiamo fissare l’appuntamento!';
      if (checklistMissing) checklistMissing.textContent = '';
    } else {
      var missing = boxes.filter(function (b) { return !b.checked; })
        .map(function (b) { return b.getAttribute('data-doc'); });
      checklistResult.textContent = 'Documenti pronti: ' + done + ' su ' + total + '.';
      if (checklistMissing) {
        checklistMissing.textContent = 'Ti mancano ancora: ' + missing.join(' · ') + '.';
      }
    }
  }
  boxes.forEach(function (b) { b.addEventListener('change', updateChecklist); });
  updateChecklist();

  /* ---------- Modulo contatti: validazione e email preparata ---------- */
  var form = document.getElementById('contactForm');
  var formError = document.getElementById('formError');
  var formSuccess = document.getElementById('formSuccess');

  var fields = {
    nome: {
      el: document.getElementById('nome'),
      err: document.getElementById('errore-nome'),
      validate: function (v) { return v.trim() ? '' : 'Scrivi il tuo nome e cognome.'; }
    },
    telefono: {
      el: document.getElementById('telefono'),
      err: document.getElementById('errore-telefono'),
      validate: function (v) {
        var clean = v.replace(/[\s.\-()]/g, '');
        if (!v.trim()) return 'Lascia un numero di telefono per ricontattarti.';
        return /^\+?\d{6,15}$/.test(clean) ? '' : 'Il numero non sembra valido: controlla cifre e prefisso.';
      }
    },
    email: {
      el: document.getElementById('email'),
      err: document.getElementById('errore-email'),
      validate: function (v) {
        if (!v.trim()) return '';
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Controlla l’indirizzo email: manca qualcosa (es. nome@esempio.it).';
      }
    },
    tipo: {
      el: document.getElementById('tipo'),
      err: document.getElementById('errore-tipo'),
      validate: function (v) { return v ? '' : 'Scegli cosa ti serve dall’elenco.'; }
    },
    consenso: {
      el: document.getElementById('consenso'),
      err: document.getElementById('errore-consenso'),
      validate: function (v, el) { return el.checked ? '' : 'Accetta il consenso: senza, non possiamo ricontattarti.'; }
    }
  };

  function showFieldError(field, message) {
    if (field.err) {
      field.err.textContent = message;
      field.err.hidden = !message;
    }
    if (field.el) field.el.setAttribute('aria-invalid', message ? 'true' : 'false');
  }

  Object.keys(fields).forEach(function (key) {
    var field = fields[key];
    if (!field.el) return;
    var clear = function () { if (field.el.getAttribute('aria-invalid') === 'true') showFieldError(field, ''); };
    field.el.addEventListener('input', clear);
    field.el.addEventListener('change', clear);
  });

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var messages = [];
      var firstInvalid = null;

      Object.keys(fields).forEach(function (key) {
        var field = fields[key];
        var value = '';
        if (field.el) {
          value = field.el.type === 'checkbox' ? '' : field.el.value;
        }
        var message = field.validate(value, field.el);
        showFieldError(field, message);
        if (message) {
          messages.push(message);
          if (!firstInvalid) firstInvalid = field.el;
        }
      });

      if (messages.length) {
        formError.hidden = false;
        formError.textContent = 'Per favore correggi: ' + messages.join(' ');
        formSuccess.hidden = true;
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      formError.hidden = true;
      var nome = fields.nome.el.value.trim();
      var telefono = fields.telefono.el.value.trim();
      var email = fields.email.el.value.trim();
      var tipo = fields.tipo.el.value;
      var messaggio = document.getElementById('messaggio').value.trim();

      var subject = 'Richiesta dal sito — ' + tipo + ' (' + nome + ')';
      var body = 'Nome: ' + nome + '\n' +
                 'Telefono: ' + telefono + '\n' +
                 'Email: ' + (email || '(non indicata)') + '\n' +
                 'Richiesta: ' + tipo + '\n\n' +
                 'Messaggio:\n' + (messaggio || '(nessun messaggio)');
      var mailto = 'mailto:' + (C.email || 'info@tuodominio.it') +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(body);

      var fallback = document.getElementById('mailtoFallback');
      if (fallback) fallback.setAttribute('href', mailto);
      formSuccess.hidden = false;
      window.location.href = mailto;
    });
  }
})();
