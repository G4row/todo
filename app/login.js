/* WSK · Budget & To-Do — sign-in: a name, and if wanted a merge Excel (or one module's Excel). */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var t = WSKP.t, esc = WSKP.esc;
  var pending = null, busy = false;
  if (WSKP.session()) { location.replace('hub.html'); return; }

  document.documentElement.lang = WSKP.lang();
  WSKRain.start($('rain'));
  document.addEventListener('wsk:themechange', function () { WSKRain.start($('rain')); });   // Matrix: rain · Graphite / Paper: none

  /* top right: install icon, [$], language, ≡ (Excel import, design) */
  WSKMenu.mount(null, { signIn: true, install: true, themes: true, importFile: choose, excelHint: t('excel_hint') });

  [].forEach.call(document.querySelectorAll('[data-i]'), function (el) { el.textContent = t(el.getAttribute('data-i')); });
  [].forEach.call(document.querySelectorAll('[data-i-ph]'), function (el) { el.placeholder = t(el.getAttribute('data-i-ph')); });

  function msg(s) { $('msg').textContent = s || ''; }
  function stat(text, sub, ok) {
    $('fileTxt').textContent = text || '';
    $('fileStat').classList.toggle('ok', !!ok);
    $('clear').hidden = !text;
    $('fileSub').hidden = !sub;
    $('fileSub').textContent = sub || '';
  }
  /* a file: what it holds for each module */
  function choose(f) {
    if (!f) return;
    pending = null;
    msg('');
    stat(f.name, t('reading'), false);
    WSKP.readWorkbook(f).then(function (wb) {
      var found = WSKP.dataOf(wb), list = WSKP.list(found);
      if (!list) { stat(f.name, t('f_none'), false); return; }
      pending = { file: f.name, found: found, list: list };
      stat(f.name, '✓ ' + list, true);
    }).catch(function () { stat(f.name, t('f_err'), false); });
  }
  $('pick').addEventListener('click', function () { $('file').value = ''; $('file').click(); });
  $('file').addEventListener('change', function () { choose($('file').files && $('file').files[0]); });
  $('clear').addEventListener('click', function () { pending = null; stat(''); });

  $('f').addEventListener('submit', function (e) {
    e.preventDefault();
    if (busy) return;
    var name = $('u').value.trim().replace(/\s+/g, ' ').slice(0, 40);
    if (!name) { msg(t('err_name')); $('u').focus(); return; }
    var go = function () {
      busy = true;
      WSKP.signIn(name);
      var p = pending ? WSKP.apply(pending.found) : Promise.resolve();
      p.then(function () { location.replace('hub.html'); }, function () { location.replace('hub.html'); });
    };
    if (!pending) { go(); return; }
    var have = WSKP.stored(), hit = Object.keys(pending.found).filter(function (k) { return have[k]; });
    if (!hit.length) { go(); return; }
    WSKMenu.dialog({ title: t('repl_t'), text: t('repl_q', { list: pending.list }), buttons: [
      { label: t('repl_ok'), value: 'ok', cls: 'primary' }, { label: t('cancel'), value: null }
    ] }).then(function (v) { if (v) go(); });
  });
  setTimeout(function () { $('u').focus(); }, 300);
})();
