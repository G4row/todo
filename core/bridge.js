/* =====================================================================
   WSK · Budget & To-Do — a module inside the site (budget/, todo/)
     not signed in -> sign-in · the site's language for the module
     the bar top right (◂ modules, chip, [$], language, ≡) with the module's own Excel and [RESET] in the ≡ menu
     #wskp-export (a hidden frame of the module page): the module builds its sheets for the merge Excel and sends them up
   The module registers at the end of its script:
     WSKP_EMBED.register({ save, importFile, reset, resetLabel, book, host })
   ===================================================================== */
(function () {
  'use strict';
  var ME = document.currentScript, app = ME.getAttribute('data-app');
  var root = ME.src.replace(/core\/bridge\.js(\?.*)?$/, '');
  var EXPORT = /#wskp-export$/.test(location.href);
  var sess = WSKP.session();
  if (!sess && !EXPORT) { location.replace(root + 'index.html'); return; }
  var M = WSKP.MODULES.filter(function (m) { return m.id === app; })[0] || { name: String(app || '').toUpperCase() };
  var html = document.documentElement;
  html.classList.add('wskp-embed');
  if (EXPORT) html.classList.add('wskp-export');
  /* the module's header keeps its title on the left and the bar on the right, in one row */
  var st = document.createElement('style');
  st.textContent = 'html.wskp-embed .topbar{flex-wrap:nowrap}html.wskp-embed .tb-left{flex:1 1 auto;min-width:0}' +
    'html.wskp-embed .who{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}html.wskp-embed #wskt-bar{flex:none}';
  (document.head || html).appendChild(st);

  function register(api) {
    if (EXPORT) {                                       // merge Excel: the sheets go to the page that asked
      var to = location.origin && location.origin !== 'null' ? location.origin : '*';
      new Promise(function (r) { if (document.readyState === 'complete') r(); else window.addEventListener('load', r); })   // the Excel library loads last
        .then(api.book).then(function (book) {
        parent.postMessage({ wskp: 'book', app: app, book: book }, to);
      }, function (e) {
        parent.postMessage({ wskp: 'book', app: app, error: String(e && e.message ? e.message : e) }, to);
      });
      return;
    }
    WSKMenu.mount(api.host || '#topbar', {
      user: sess.user, back: root + 'hub.html', themes: true, excelTitle: 'Excel · ' + M.name,
      save: api.save, importFile: api.importFile,
      extra: api.reset ? { title: M.name, items: [{ label: (typeof api.resetLabel === 'function' ? api.resetLabel() : api.resetLabel) || '[RESET]', run: api.reset }] } : null
    });
  }

  window.WSKP_EMBED = {
    app: app, user: sess ? sess.user : '', lang: WSKP.lang(), root: root, exportMode: EXPORT,
    introKey: 'wskp_intro_' + app, register: register
  };
})();
