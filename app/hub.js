/* WSK · Budget & To-Do — the module page: the module icons and [DOWNLOAD MERGE EXCEL] (every module in one file). */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var t = WSKP.t, esc = WSKP.esc;
  var sess = WSKP.session();
  if (!sess) { location.replace('index.html'); return; }
  document.documentElement.lang = WSKP.lang();

  var ICON = {
    budget: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M15.6 8.6a4.6 4.6 0 1 0 0 6.8M7 10.8h6.5M7 13.3h6.5"/></svg>',
    todo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17"/><path d="M7 8.5l1.6 1.6L11.5 7M7 15l1.6 1.6 2.9-3.1M14 9h3.5M14 15.5h3.5"/></svg>'
  };
  /* opening a module from here plays its animation again */
  try { Object.keys(sessionStorage).forEach(function (k) { if (k.indexOf('wskp_intro_') === 0) sessionStorage.removeItem(k); }); } catch (e) { /* ignore */ }

  WSKMenu.mount('#tbRight', { user: sess.user, themes: true });
  [].forEach.call(document.querySelectorAll('[data-i]'), function (el) { el.textContent = t(el.getAttribute('data-i')); });
  [].forEach.call(document.querySelectorAll('[data-i-aria]'), function (el) { el.setAttribute('aria-label', t(el.getAttribute('data-i-aria'))); });

  $('apps').innerHTML = WSKP.MODULES.map(function (m) {
    return '<a class="app" href="' + m.href + '"><span class="app-i">' + ICON[m.id] + '</span><span class="app-n">' + esc(m.name) + '</span></a>';
  }).join('');

  var busy = false;
  $('merge').addEventListener('click', function () {
    if (busy) return;
    busy = true;
    $('merge').disabled = true;
    WSKMenu.toast(t('merging'));
    WSKP.buildMerged().then(function (f) { WSKMenu.toast(t('merged', { f: f })); }, function (e) {
      WSKMenu.toast(t('merge_err', { e: e && e.message ? e.message : e }), true);
    }).then(function () { busy = false; $('merge').disabled = false; });
  });
})();
