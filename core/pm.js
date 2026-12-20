/* =====================================================================
   WSK · Budget & To-Do — shared core (sign-in, module page, every module)
     texts of the sign-in and module pages in 8 languages · the session
     Excel: a module's own Excel or the merge Excel (all modules in one file)
       read  -> the hidden data sheets (WSK_BUDGET_DATA… / WSK_TODO_DATA…) go back to the modules
       merge -> every module builds its own sheets (a hidden frame of the module page), here they become one file
     [CLEAN CACHE] / sign-out · install icon
   Everything this site keeps starts with wskp_ (localStorage, sessionStorage, IndexedDB).
   window.WSKP
   ===================================================================== */
(function () {
  'use strict';
  var ME = document.currentScript;
  var ROOT = ME && ME.src ? ME.src.replace(/core\/pm\.js(\?.*)?$/, '') : './';
  var K = { session: 'wskp_session', lang: 'wskp_lang', budget: 'wskp_budget', todo: 'wskp_todo' };
  var IDB_TODO = 'wskp_todo';
  var LANGS = ['hr', 'en', 'nl', 'pl', 'pt', 'et', 'es', 'it'];
  var NAMES = { hr: 'Hrvatski', en: 'English', nl: 'Nederlands', pl: 'Polski', pt: 'Português', et: 'Eesti', es: 'Español', it: 'Italiano' };
  var MODULES = [
    { id: 'budget', href: 'budget/index.html', name: 'BUDGET', tag: 'WSK_BUDGET_DATA', app: 'wsk-budget', data: '_budget' },
    { id: 'todo', href: 'todo/index.html', name: 'TO-DO', tag: 'WSK_TODO_DATA', app: 'wsk-todo', data: '_todo' }
  ];

  var TXT = {
    hr: {
      sub: 'Budžet i zadaci na jednom mjestu. Podaci ostaju u ovom pregledniku.', name: 'Ime', name_ph: 'npr. Marko',
      excel: 'Excel (nije obavezno)', pick: '[ODABERI EXCEL]', clear: 'makni', enter: 'PRIJAVA →',
      excel_hint: 'Merge Excel sa stranice modula ili Excel jednog modula. Zamjenjuje te podatke na ovom uređaju.',
      err_name: 'Upiši ime.', f_none: 'U ovom Excelu nema podataka iz Budgeta ni To-Do.', f_err: 'Ne mogu pročitati ovu datoteku. Odaberi .xlsx.',
      n_budget: 'unosi: {n}', n_todo: 'zadaci: {n}', reading: 'Čitam…',
      repl_t: 'Zamijeniti podatke?', repl_q: 'Excel zamjenjuje podatke na ovom uređaju: {list}.', repl_ok: 'Zamijeni', cancel: 'Odustani',
      modules: 'Moduli', merge: '[PREUZMI MERGE EXCEL]', merge_hint: 'Svi moduli u jednom Excelu. Učitaj ga kod prijave, i na drugom uređaju.',
      merging: 'Slažem Excel…', merged: 'Spremljeno: {f}', merge_err: 'Excel nije složen: {e}', loaded: 'Učitano: {list}',
      inst: 'Instaliraj aplikaciju', ios_t: 'Instalacija na iPhone', ios_1: 'U Safariju dodirni Dijeli (kvadrat sa strelicom).', ios_2: 'Odaberi "Dodaj na početni zaslon".', close: 'Zatvori'
    },
    en: {
      sub: 'Budget and tasks in one place. Data stays in this browser.', name: 'Name', name_ph: 'e.g. Mark',
      excel: 'Excel (optional)', pick: '[CHOOSE EXCEL]', clear: 'remove', enter: 'SIGN IN →',
      excel_hint: 'The merge Excel from the module page, or the Excel of one module. It replaces that data on this device.',
      err_name: 'Type a name.', f_none: 'This Excel holds no Budget or To-Do data.', f_err: "Can't read this file. Choose an .xlsx.",
      n_budget: 'entries: {n}', n_todo: 'tasks: {n}', reading: 'Reading…',
      repl_t: 'Replace the data?', repl_q: 'The Excel replaces the data on this device: {list}.', repl_ok: 'Replace', cancel: 'Cancel',
      modules: 'Modules', merge: '[DOWNLOAD MERGE EXCEL]', merge_hint: 'Every module in one Excel. Load it at sign-in, on another device too.',
      merging: 'Building the Excel…', merged: 'Saved: {f}', merge_err: 'Excel not built: {e}', loaded: 'Loaded: {list}',
      inst: 'Install the app', ios_t: 'Install on iPhone', ios_1: 'In Safari tap Share (the square with the arrow).', ios_2: 'Choose "Add to Home Screen".', close: 'Close'
    },
    nl: {
      sub: 'Budget en taken op één plek. De gegevens blijven in deze browser.', name: 'Naam', name_ph: 'bijv. Mark',
      excel: 'Excel (niet verplicht)', pick: '[KIES EXCEL]', clear: 'weghalen', enter: 'INLOGGEN →',
      excel_hint: 'De merge-Excel van de modulepagina of de Excel van één module. Vervangt die gegevens op dit apparaat.',
      err_name: 'Typ een naam.', f_none: 'Deze Excel bevat geen gegevens van Budget of To-Do.', f_err: 'Kan dit bestand niet lezen. Kies een .xlsx.',
      n_budget: 'posten: {n}', n_todo: 'taken: {n}', reading: 'Lezen…',
      repl_t: 'Gegevens vervangen?', repl_q: 'De Excel vervangt de gegevens op dit apparaat: {list}.', repl_ok: 'Vervangen', cancel: 'Annuleren',
      modules: 'Modules', merge: '[MERGE-EXCEL DOWNLOADEN]', merge_hint: 'Alle modules in één Excel. Laad hem bij het inloggen, ook op een ander apparaat.',
      merging: 'Excel wordt gemaakt…', merged: 'Opgeslagen: {f}', merge_err: 'Excel niet gemaakt: {e}', loaded: 'Geladen: {list}',
      inst: 'App installeren', ios_t: 'Installeren op iPhone', ios_1: 'Tik in Safari op Deel (vierkant met pijl).', ios_2: 'Kies "Zet op beginscherm".', close: 'Sluiten'
    },
    pl: {
      sub: 'Budżet i zadania w jednym miejscu. Dane zostają w tej przeglądarce.', name: 'Imię', name_ph: 'np. Marek',
      excel: 'Excel (opcjonalnie)', pick: '[WYBIERZ EXCEL]', clear: 'usuń', enter: 'ZALOGUJ →',
      excel_hint: 'Plik merge Excel ze strony modułów albo Excel jednego modułu. Zastępuje te dane na tym urządzeniu.',
      err_name: 'Wpisz imię.', f_none: 'Ten Excel nie zawiera danych z Budżetu ani To-Do.', f_err: 'Nie mogę odczytać tego pliku. Wybierz .xlsx.',
      n_budget: 'wpisy: {n}', n_todo: 'zadania: {n}', reading: 'Czytam…',
      repl_t: 'Zastąpić dane?', repl_q: 'Excel zastępuje dane na tym urządzeniu: {list}.', repl_ok: 'Zastąp', cancel: 'Anuluj',
      modules: 'Moduły', merge: '[POBIERZ MERGE EXCEL]', merge_hint: 'Wszystkie moduły w jednym Excelu. Wczytaj go przy logowaniu, także na innym urządzeniu.',
      merging: 'Tworzę Excel…', merged: 'Zapisano: {f}', merge_err: 'Excel nie powstał: {e}', loaded: 'Wczytano: {list}',
      inst: 'Zainstaluj aplikację', ios_t: 'Instalacja na iPhonie', ios_1: 'W Safari dotknij Udostępnij (kwadrat ze strzałką).', ios_2: 'Wybierz „Do ekranu początkowego”.', close: 'Zamknij'
    },
    pt: {
      sub: 'Orçamento e tarefas num só lugar. Os dados ficam neste navegador.', name: 'Nome', name_ph: 'ex. Marco',
      excel: 'Excel (opcional)', pick: '[ESCOLHER EXCEL]', clear: 'remover', enter: 'ENTRAR →',
      excel_hint: 'O Excel merge da página dos módulos ou o Excel de um módulo. Substitui esses dados neste dispositivo.',
      err_name: 'Escreve um nome.', f_none: 'Este Excel não tem dados do Budget nem do To-Do.', f_err: 'Não consigo ler este ficheiro. Escolhe um .xlsx.',
      n_budget: 'registos: {n}', n_todo: 'tarefas: {n}', reading: 'A ler…',
      repl_t: 'Substituir os dados?', repl_q: 'O Excel substitui os dados neste dispositivo: {list}.', repl_ok: 'Substituir', cancel: 'Cancelar',
      modules: 'Módulos', merge: '[DESCARREGAR EXCEL MERGE]', merge_hint: 'Todos os módulos num só Excel. Carrega-o ao entrar, também noutro dispositivo.',
      merging: 'A criar o Excel…', merged: 'Guardado: {f}', merge_err: 'Excel não criado: {e}', loaded: 'Carregado: {list}',
      inst: 'Instalar a app', ios_t: 'Instalar no iPhone', ios_1: 'No Safari toca em Partilhar (o quadrado com a seta).', ios_2: 'Escolhe "Adicionar ao ecrã principal".', close: 'Fechar'
    },
    et: {
      sub: 'Eelarve ja ülesanded ühes kohas. Andmed jäävad sellesse brauserisse.', name: 'Nimi', name_ph: 'nt Mark',
      excel: 'Excel (pole kohustuslik)', pick: '[VALI EXCEL]', clear: 'eemalda', enter: 'LOGI SISSE →',
      excel_hint: 'Moodulite lehe merge-Excel või ühe mooduli Excel. Asendab need andmed selles seadmes.',
      err_name: 'Kirjuta nimi.', f_none: 'Selles Excelis pole Budgeti ega To-Do andmeid.', f_err: 'Ei saa seda faili lugeda. Vali .xlsx.',
      n_budget: 'kirjeid: {n}', n_todo: 'ülesandeid: {n}', reading: 'Loen…',
      repl_t: 'Asendada andmed?', repl_q: 'Excel asendab andmed selles seadmes: {list}.', repl_ok: 'Asenda', cancel: 'Loobu',
      modules: 'Moodulid', merge: '[LAADI ALLA MERGE-EXCEL]', merge_hint: 'Kõik moodulid ühes Excelis. Laadi see sisselogimisel, ka teises seadmes.',
      merging: 'Koostan Exceli…', merged: 'Salvestatud: {f}', merge_err: 'Excel jäi koostamata: {e}', loaded: 'Laaditud: {list}',
      inst: 'Paigalda rakendus', ios_t: 'Paigaldus iPhone’i', ios_1: 'Puuduta Safaris Jaga (ruut noolega).', ios_2: 'Vali „Lisa avakuvale”.', close: 'Sulge'
    },
    es: {
      sub: 'Presupuesto y tareas en un solo lugar. Los datos se quedan en este navegador.', name: 'Nombre', name_ph: 'p. ej. Marco',
      excel: 'Excel (opcional)', pick: '[ELEGIR EXCEL]', clear: 'quitar', enter: 'ENTRAR →',
      excel_hint: 'El Excel merge de la página de módulos o el Excel de un módulo. Sustituye esos datos en este dispositivo.',
      err_name: 'Escribe un nombre.', f_none: 'Este Excel no tiene datos de Budget ni de To-Do.', f_err: 'No puedo leer este archivo. Elige un .xlsx.',
      n_budget: 'apuntes: {n}', n_todo: 'tareas: {n}', reading: 'Leyendo…',
      repl_t: '¿Sustituir los datos?', repl_q: 'El Excel sustituye los datos en este dispositivo: {list}.', repl_ok: 'Sustituir', cancel: 'Cancelar',
      modules: 'Módulos', merge: '[DESCARGAR EXCEL MERGE]', merge_hint: 'Todos los módulos en un Excel. Cárgalo al entrar, también en otro dispositivo.',
      merging: 'Creando el Excel…', merged: 'Guardado: {f}', merge_err: 'Excel no creado: {e}', loaded: 'Cargado: {list}',
      inst: 'Instalar la app', ios_t: 'Instalar en iPhone', ios_1: 'En Safari toca Compartir (el cuadrado con la flecha).', ios_2: 'Elige "Añadir a pantalla de inicio".', close: 'Cerrar'
    },
    it: {
      sub: 'Budget e attività in un unico posto. I dati restano in questo browser.', name: 'Nome', name_ph: 'es. Marco',
      excel: 'Excel (facoltativo)', pick: '[SCEGLI EXCEL]', clear: 'togli', enter: 'ACCEDI →',
      excel_hint: "L'Excel merge della pagina dei moduli o l'Excel di un modulo. Sostituisce quei dati su questo dispositivo.",
      err_name: 'Scrivi un nome.', f_none: 'Questo Excel non contiene dati di Budget né di To-Do.', f_err: 'Non riesco a leggere questo file. Scegli un .xlsx.',
      n_budget: 'voci: {n}', n_todo: 'attività: {n}', reading: 'Lettura…',
      repl_t: 'Sostituire i dati?', repl_q: "L'Excel sostituisce i dati su questo dispositivo: {list}.", repl_ok: 'Sostituisci', cancel: 'Annulla',
      modules: 'Moduli', merge: '[SCARICA EXCEL MERGE]', merge_hint: 'Tutti i moduli in un solo Excel. Caricalo all’accesso, anche su un altro dispositivo.',
      merging: 'Creo l’Excel…', merged: 'Salvato: {f}', merge_err: 'Excel non creato: {e}', loaded: 'Caricato: {list}',
      inst: "Installa l'app", ios_t: 'Installare su iPhone', ios_1: 'In Safari tocca Condividi (il quadrato con la freccia).', ios_2: 'Scegli "Aggiungi alla schermata Home".', close: 'Chiudi'
    }
  };

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function lang() {
    var l = lsGet(K.lang);
    if (LANGS.indexOf(l) > -1) return l;
    var n = String(navigator.language || 'en').slice(0, 2).toLowerCase();
    return LANGS.indexOf(n) > -1 ? n : 'en';
  }
  function setLang(l) { if (LANGS.indexOf(l) > -1) lsSet(K.lang, l); }
  function t(k, v) {
    var d = TXT[lang()] || TXT.en, s = d[k] != null ? d[k] : (TXT.en[k] != null ? TXT.en[k] : k);
    return v ? String(s).replace(/\{(\w+)\}/g, function (m, x) { return v[x] != null ? v[x] : m; }) : s;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- session: a name on this device ---------- */
  function session() { try { var s = JSON.parse(lsGet(K.session) || 'null'); return s && s.user ? s : null; } catch (e) { return null; } }
  function signIn(user) { lsSet(K.session, JSON.stringify({ user: String(user).slice(0, 40), at: Date.now() })); }

  /* ---------- To-Do attachments: the module keeps them in IndexedDB ---------- */
  function idb(mode, fn) {
    return new Promise(function (res, rej) {
      var r = indexedDB.open(IDB_TODO, 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('att', { keyPath: 'id' }); };
      r.onerror = function () { rej(r.error); };
      r.onsuccess = function () {
        var db = r.result, tx = db.transaction('att', mode), out = fn(tx.objectStore('att'));
        tx.oncomplete = function () { db.close(); res(out && 'result' in out ? out.result : undefined); };
        tx.onerror = tx.onabort = function () { db.close(); rej(tx.error); };
      };
    });
  }

  /* ---------- Excel in: the data sheets of every module found in the file ---------- */
  function readWorkbook(file) {
    return new Promise(function (res, rej) {
      if (typeof XLSX === 'undefined') { rej(new Error('XLSX')); return; }
      var rd = new FileReader();
      rd.onload = function () { try { res(XLSX.read(new Uint8Array(rd.result), { type: 'array' })); } catch (e) { rej(e); } };
      rd.onerror = function () { rej(rd.error); };
      rd.readAsArrayBuffer(file);
    });
  }
  function dataOf(wb) {
    var found = {};
    wb.SheetNames.forEach(function (n) {
      var ws = wb.Sheets[n], a1 = ws && ws.A1 ? String(ws.A1.v || '') : '';
      MODULES.forEach(function (m) {
        if (found[m.id] || a1.indexOf(m.tag) !== 0) return;
        try {
          var rows = XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: '' });
          var o = JSON.parse(rows.slice(1).map(function (r) { return String(r[0] == null ? '' : r[0]); }).join(''));
          if (o && o.app === m.app && o.data && typeof o.data === 'object') found[m.id] = o;
        } catch (e) { /* not readable: ignored */ }
      });
    });
    return found;
  }
  function count(id, o) {
    var d = o && o.data || {};
    if (id === 'budget') return (d.rows || []).length + (d.ents || []).length + (d.pays || []).length;
    return (d.tasks || []).length;
  }
  function list(found) {
    return MODULES.filter(function (m) { return found[m.id]; }).map(function (m) { return m.name + ' · ' + t('n_' + m.id, { n: count(m.id, found[m.id]) }); }).join(', ');
  }
  function stored() {                                    // what this device already holds
    var have = {};
    try { var b = JSON.parse(lsGet(K.budget) || 'null'); if (b && b.data) have.budget = b; } catch (e) { /* ignore */ }
    try { var d = JSON.parse(lsGet(K.todo) || 'null'); if (d && d.data) have.todo = d; } catch (e) { /* ignore */ }
    return have;
  }
  /* the data goes where each module reads it; the module checks it again when it opens */
  function apply(found) {
    var s = session(), jobs = [];
    if (found.budget) {
      var b = found.budget;
      lsSet(K.budget, JSON.stringify({ v: 1, started: b.started !== false, lang: lang(), name: s ? s.user : (b.name || ''), data: b.data, ui: {} }));
    }
    if (found.todo) {
      var o = found.todo;
      lsSet(K.todo, JSON.stringify({ v: 1, lang: lang(), data: o.data, ui: {} }));
      var files = o.files && typeof o.files === 'object' ? o.files : {};
      jobs.push(idb('readwrite', function (st) {
        st.clear();
        Object.keys(files).forEach(function (id) {
          var f = files[id];
          if (f && typeof f.data === 'string' && f.data.indexOf('data:') === 0) st.put({ id: id, name: String(f.name || 'file'), type: String(f.type || ''), data: f.data, w: +f.w || 0, h: +f.h || 0 });
        });
      }).catch(function () { /* no IndexedDB: the tasks are there, the pictures not */ }));
    }
    return Promise.all(jobs);
  }

  /* ---------- merge Excel: each module builds its own sheets in a hidden frame, here they become one file ---------- */
  function bookOf(m) {
    return new Promise(function (res, rej) {
      var f = document.createElement('iframe'), done = false;
      f.setAttribute('aria-hidden', 'true');
      f.tabIndex = -1;
      f.style.cssText = 'position:fixed;left:-9999px;top:0;width:400px;height:300px;border:0;opacity:0;pointer-events:none';
      function end(err, book) {
        if (done) return;
        done = true;
        window.removeEventListener('message', on);
        clearTimeout(tm);
        setTimeout(function () { f.remove(); }, 0);
        if (err) rej(err); else res(book);
      }
      function on(e) {
        if (e.source !== f.contentWindow || !e.data || e.data.wskp !== 'book' || e.data.app !== m.id) return;
        if (e.data.error) end(new Error(m.name + ': ' + e.data.error)); else end(null, e.data.book);
      }
      var tm = setTimeout(function () { end(new Error(m.name + ': timeout')); }, 30000);
      window.addEventListener('message', on);
      f.src = ROOT + m.href + '#wskp-export';
      document.body.appendChild(f);
    });
  }
  function today() { var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
  function quote(n) { return /^[A-Za-z_][A-Za-z0-9_.]*$/.test(n) ? n : "'" + n.replace(/'/g, "''") + "'"; }
  function buildMerged() {
    return Promise.all(MODULES.map(bookOf)).then(function (books) {
      var wb = XLSX.utils.book_new(), used = {}, hidden = [], tail = [], post = [];
      function unique(n, m) {
        var x = n.slice(0, 31);
        if (used[x.toLowerCase()]) x = (m.name.charAt(0) + m.name.slice(1).toLowerCase() + ' ' + n).slice(0, 31);
        for (var i = 2; used[x.toLowerCase()]; i++) x = x.slice(0, 28) + ' ' + i;
        used[x.toLowerCase()] = 1;
        return x;
      }
      books.forEach(function (b, i) {
        var m = MODULES[i], names = {};
        b.sheets.forEach(function (s) {
          if (s.data) { tail.push({ name: m.data, ws: s.ws }); names[s.name] = m.data; return; }
          names[s.name] = unique(s.name, m);
          XLSX.utils.book_append_sheet(wb, s.ws, names[s.name]);
          hidden.push(0);
        });
        (b.post || []).forEach(function (p) { post.push({ p: p, names: names }); });
      });
      tail.forEach(function (s) { used[s.name] = 1; XLSX.utils.book_append_sheet(wb, s.ws, s.name); hidden.push(1); });
      wb.Workbook = { Sheets: hidden.map(function (h) { return h ? { Hidden: 1 } : {}; }) };
      var bytes = XLSX.write(wb, { type: 'array', bookType: 'xlsx' });
      post.forEach(function (x) {
        var p = x.p, sheet = x.names[p.sheet], no = wb.SheetNames.indexOf(sheet) + 1;
        if (no < 1) return;
        try {
          if (p.kind === 'list') bytes = WSKX.list(bytes, no, p.sqref, quote(x.names[p.listSheet] || p.listSheet) + '!' + p.listRange);
          if (p.kind === 'pics' && p.pics && p.pics.length) bytes = WSKX.pictures(bytes, no, p.col, p.pics);
        } catch (e) { /* the sheet stays without it */ }
      });
      var name = 'WSK_merge_' + today() + '.xlsx';
      download(bytes, name);
      return name;
    });
  }
  function download(bytes, name) {
    var blob = new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name; a.style.display = 'none';
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }

  /* ---------- Excel post-steps (shared with the modules' own files): a list on a column, pictures on a sheet ---------- */
  var WSKX = {
    open: function (bytes) {
      var X = XLSX.CFB, cfb = X.read(new Uint8Array(bytes), { type: 'array' });
      var dec = function (c) { return new TextDecoder().decode(c instanceof Uint8Array ? c : new Uint8Array(c)); };
      return {
        cfb: cfb,
        get: function (p) { var i = cfb.FullPaths.findIndex(function (q) { return q.slice(-p.length) === p; }); return i < 0 ? null : { i: i, s: dec(cfb.FileIndex[i].content) }; },
        set: function (i, s) { cfb.FileIndex[i].content = new TextEncoder().encode(s); cfb.FileIndex[i].size = cfb.FileIndex[i].content.length; },
        add: function (p, data) { X.utils.cfb_add(cfb, p, typeof data === 'string' ? new TextEncoder().encode(data) : data); },
        write: function () { return X.write(cfb, { fileType: 'zip', type: 'array' }); }
      };
    },
    insert: function (xml, tag, names) {             // a sheet's child goes in its fixed place after </sheetData>
      var after = xml.indexOf('</sheetData>');
      var m = xml.slice(after).match(new RegExp('<(' + names + ')\\b|</worksheet>'));
      var at = after + m.index;
      return xml.slice(0, at) + tag + xml.slice(at);
    },
    list: function (bytes, sheetNo, sqref, formula) {
      var z = WSKX.open(bytes), sh = z.get('xl/worksheets/sheet' + sheetNo + '.xml');
      if (!sh) throw new Error('no sheet');
      var dv = '<dataValidations count="1"><dataValidation type="list" allowBlank="1" showErrorMessage="0" sqref="' + sqref + '"><formula1>' + esc(formula) + '</formula1></dataValidation></dataValidations>';
      z.set(sh.i, WSKX.insert(sh.s, dv, 'hyperlinks|printOptions|pageMargins|pageSetup|headerFooter|rowBreaks|colBreaks|customProperties|cellWatches|ignoredErrors|smartTags|drawing|legacyDrawing|picture|oleObjects|controls|webPublishItems|tableParts|extLst'));
      return z.write();
    },
    pictures: function (bytes, sheetNo, col, pics) {  // pics: [{ row, type, data (data: URL), name, w, h }]
      var z = WSKX.open(bytes), anchors = '', rels = '', D = 'drawingWskp' + sheetNo;
      pics.forEach(function (p, n) {
        var ext = /png/i.test(p.type) ? 'png' : 'jpeg', bin = atob(String(p.data).split(',')[1] || ''), u = new Uint8Array(bin.length);
        for (var k = 0; k < bin.length; k++) u[k] = bin.charCodeAt(k);
        z.add('xl/media/wskp' + sheetNo + '_' + (n + 1) + '.' + ext, u);
        var w0 = p.w || 140, h0 = p.h || 140, sc = Math.min(140 / w0, 140 / h0, 1), w = Math.max(1, Math.round(w0 * sc)), h = Math.max(1, Math.round(h0 * sc)), cx = w * 9525, cy = h * 9525;
        anchors += '<xdr:oneCellAnchor><xdr:from><xdr:col>' + col + '</xdr:col><xdr:colOff>38100</xdr:colOff><xdr:row>' + p.row + '</xdr:row><xdr:rowOff>38100</xdr:rowOff></xdr:from><xdr:ext cx="' + cx + '" cy="' + cy + '"/>' +
          '<xdr:pic><xdr:nvPicPr><xdr:cNvPr id="' + (n + 2) + '" name="Picture ' + (n + 1) + '" descr="' + esc(p.name) + '"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr>' +
          '<xdr:blipFill><a:blip r:embed="rId' + (n + 1) + '"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill>' +
          '<xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + cx + '" cy="' + cy + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor>';
        rels += '<Relationship Id="rId' + (n + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/wskp' + sheetNo + '_' + (n + 1) + '.' + ext + '"/>';
      });
      var X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
      z.add('xl/drawings/' + D + '.xml', X + '<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' + anchors + '</xdr:wsDr>');
      z.add('xl/drawings/_rels/' + D + '.xml.rels', X + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + rels + '</Relationships>');
      var rel = '<Relationship Id="rIdWskpDraw" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/' + D + '.xml"/>';
      var sr = z.get('xl/worksheets/_rels/sheet' + sheetNo + '.xml.rels');
      if (sr) z.set(sr.i, sr.s.replace('</Relationships>', rel + '</Relationships>'));
      else z.add('xl/worksheets/_rels/sheet' + sheetNo + '.xml.rels', X + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + rel + '</Relationships>');
      var sh = z.get('xl/worksheets/sheet' + sheetNo + '.xml');
      z.set(sh.i, WSKX.insert(sh.s, '<drawing r:id="rIdWskpDraw"/>', 'legacyDrawing|legacyDrawingHF|picture|oleObjects|controls|webPublishItems|tableParts|extLst'));
      var ct = z.get('[Content_Types].xml'), c = ct.s;
      if (!/Extension="png"/.test(c)) c = c.replace('<Default Extension="xml"', '<Default Extension="png" ContentType="image/png"/><Default Extension="xml"');
      if (!/Extension="jpeg"/.test(c)) c = c.replace('<Default Extension="xml"', '<Default Extension="jpeg" ContentType="image/jpeg"/><Default Extension="xml"');
      z.set(ct.i, c.replace('</Types>', '<Override PartName="/xl/drawings/' + D + '.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/></Types>'));
      return z.write();
    }
  };

  /* ---------- [CLEAN CACHE] and sign-out: everything this site keeps on the device ---------- */
  function wipe() {
    try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf('wskp_') === 0) localStorage.removeItem(k); }); } catch (e) { /* ignore */ }
    try { Object.keys(sessionStorage).forEach(function (k) { if (k.indexOf('wskp_') === 0) sessionStorage.removeItem(k); }); } catch (e) { /* ignore */ }
    return new Promise(function (res) {
      try {
        var r = indexedDB.deleteDatabase(IDB_TODO);
        r.onsuccess = r.onerror = r.onblocked = function () { res(); };
        setTimeout(res, 1500);
      } catch (e) { res(); }
    });
  }

  /* ---------- install icon ---------- */
  var bip = null, onInstall = [];
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); bip = e; onInstall.forEach(function (f) { f(); }); });
  window.addEventListener('appinstalled', function () { bip = null; onInstall.forEach(function (f) { f(); }); });
  function standalone() { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; }
  function isIOS() { return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
  var INSTALL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19"/><path d="M12 7v8M8.8 12l3.2 3.2 3.2-3.2M10.5 18.5h3"/></svg>';
  function installButton(btn) {
    function render() { btn.hidden = standalone() || !(bip || isIOS()); }
    btn.innerHTML = INSTALL;
    btn.setAttribute('aria-label', t('inst'));
    btn.title = t('inst');
    btn.addEventListener('click', function () {
      if (bip) { var p = bip; bip = null; p.prompt(); p.userChoice.then(render, render); return; }
      if (isIOS() && window.WSKMenu) WSKMenu.dialog({ title: t('ios_t'), text: '1. ' + t('ios_1') + '  2. ' + t('ios_2'), buttons: [{ label: t('close'), value: null }] });
    });
    onInstall.push(render);
    render();
  }

  /* service worker: offline + installable (secure addresses only: https, localhost) */
  if ('serviceWorker' in navigator && window.isSecureContext && !/#wskp-export$/.test(location.href)) {
    window.addEventListener('load', function () { navigator.serviceWorker.register(ROOT + 'sw.js').catch(function () { /* optional */ }); });
  }

  window.WSKP = {
    ROOT: ROOT, K: K, LANGS: LANGS, NAMES: NAMES, MODULES: MODULES, lang: lang, setLang: setLang, t: t, esc: esc,
    session: session, signIn: signIn, readWorkbook: readWorkbook, dataOf: dataOf, list: list, stored: stored, apply: apply,
    buildMerged: buildMerged, download: download, wipe: wipe, installButton: installButton, X: WSKX, today: today
  };
  window.WSKX = WSKX;
})();
