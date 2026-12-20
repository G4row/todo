# WSK · Budget & To-Do

Statična stranica za GitHub Pages: prijava, stranica modula, **Budget** i **To-Do**. Radi i bez interneta (instalira se kao aplikacija), a podaci ostaju u pregledniku.

## Tok

1. **Prijava** (`index.html`): ime, a po želji i Excel.
   - Excel može biti merge Excel ili Excel jednog modula.
   - Zamjenjuje podatke modula koje sadrži, a prije toga pita.
2. **Moduli** (`hub.html`): ikone BUDGET i TO-DO, ispod gumb **[PREUZMI MERGE EXCEL]**.
3. **Modul**: izgleda i radi kao originalna stranica.
   - Gore desno je traka: ◂ moduli · ime · [$] · jezik · ≡.
   - U ≡ izborniku su Excel tog modula ([SAVE EXCEL] / [IMPORT EXCEL]), [RESET] modula, [CLEAN CACHE], dizajn i odjava.

Na prijavi i stranici modula ≡ izbornik radi s merge Excelom.

## Excel

| Datoteka | Listovi |
|---|---|
| Budget (vlastiti) | Log, Groups, Mjeseci, skriveni `_data` |
| To-Do (vlastiti) | Tasks, Attachments (slike u listu), skriveni `_data` |
| Merge | listovi oba modula + skriveni `_budget` i `_todo` |

- **Kod učitavanja** se čitaju skriveni listovi s podacima (prva ćelija `WSK_BUDGET_DATA…` / `WSK_TODO_DATA…`).
- **Gdje se učitava:** isti merge Excel ide kod prijave, u ≡ na stranici modula ili u modulu (svaki modul uzme svoj dio).
- **Kako nastaje merge Excel:** svaki modul složi svoje listove u skrivenom okviru (`#wskp-export`), a `core/pm.js` ih spoji. Padajući izbornik grupa (Log!I) i slike privitaka ostaju.

## Datoteke

| Datoteka | Što radi |
|---|---|
| `core/pm.js` | tekstovi prijave i stranice modula (8 jezika), prijava, čitanje i slaganje Excela, [CLEAN CACHE], ikona za instalaciju |
| `core/menu.js` | traka gore desno: [$] donacije, jezik, ≡ izbornik |
| `core/bridge.js` | spaja modul sa stranicom: prijava, jezik, traka, način za merge Excel |
| `core/design.js` | dizajn Matrix / Graphite / Paper |
| `budget/index.html`, `todo/index.html` | moduli (originali + 8 jezika) |
| `lib/xlsx.full.min.js` | SheetJS (Apache-2.0), jedna kopija za sve |
| `sw.js` | offline: nakon promjene bilo koje datoteke podigni `VERSION` |

- **Jezici:** HR, EN, NL, PL, PT, ET, ES, IT.
- **Što stranica sprema:** sve počinje s `wskp_`.
  - localStorage: `wskp_session`, `wskp_lang`, `wskp_budget`, `wskp_todo`.
  - IndexedDB: `wskp_todo` (privitci).
  - Zato se ne miješa s WSK Toolboxom na istoj domeni.
- **Stare samostalne stranice:** podaci iz WSK-budget.html i WSK-todo.html se ne prenose sami. Spremi Excel tamo i učitaj ga ovdje.
