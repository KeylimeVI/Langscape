import type { TranslationCatalog } from "../types";

export const ro: TranslationCatalog = {
  // Common
  "common.cancel": "Anulează",
  "common.ok": "OK",
  "common.continue": "Continuă",
  "common.save": "Salvează",
  "common.delete": "Șterge",
  "common.remove": "Elimină",
  "common.insert": "Inserează",
  "common.search": "Caută",
  "common.settings": "Setări",
  "common.advanced": "Avansat",
  "common.retry": "Reîncearcă",
  "common.back": "Înapoi",
  "common.checking": "Se verifică…",
  "common.notFound": "negăsit",

  // Commands
  "commands.insertFontSpan": "Inserează text cu font personalizat",
  "commands.insertSyntaxTree": "Inserează arbore sintactic",
  "commands.mergeTableCells": "Îmbină celulele tabelului",
  "commands.splitTableCell": "Scindează celula îmbinată",
  "commands.rescanFonts": "Rescanează fonturile din seif",
  "commands.createStarterVault": "Creează seif de pornire",
  "commands.openSettings": "Deschide setările",
  "commands.createSoundChangeFile": "Creează fișier de schimbări fonetice",
  "commands.createRecipe": "Creează rețetă",

  // Context menus
  "menus.syntaxTree": "Arbore sintactic",
  "menus.newLexurgyFile": "Fișier Lexurgy nou",
  "menus.newRecipe": "Rețetă nouă",
  "menus.mergeCells": "Îmbină celulele",
  "menus.splitCells": "Scindează celulele",

  // Notices & desktop defaults
  "notices.openMarkdownForFont":
    "Deschide o notă Markdown pentru a insera text cu font personalizat.",
  "notices.noFontsLoaded":
    "Nu este încărcat niciun font. Plasează un fișier de font oriunde în seif.",
  "notices.openMarkdownForTree":
    "Deschide o notă Markdown pentru a insera un arbore sintactic.",
  "notices.loadedFontsOne": "Langscape a încărcat 1 font.",
  "notices.loadedFontsMany": "Langscape a încărcat {count} fonturi.",
  "notices.createStarterVaultFailed":
    "Nu s-a putut crea seiful de pornire: {error}",
  "notices.createFileFailed": "Nu s-a putut crea fișierul .{extension}: {error}",
  "desktop.defaultSoundChangeFileName": "Schimbări fonetice",
  "desktop.defaultRecipeFileName": "Rețetă",

  // Settings
  "settings.fonts.heading": "Fonturi",
  "settings.fonts.vaultFontsName": "Fonturi din seif",
  "settings.fonts.vaultFontsDesc":
    "Fonturile sunt detectate oriunde în seif. Setează un alias scurt pentru a folosi {nickname: text} în note.",
  "settings.fonts.rescan": "Rescanează",
  "settings.fonts.discoveredName": "Fonturi detectate",
  "settings.fonts.loadedOne": "1 font încărcat.",
  "settings.fonts.loadedMany": "Fonturi încărcate: {count}.",
  "settings.fonts.empty":
    "Nu s-au găsit fonturi. Plasează un fișier .ttf/.otf/.woff/.woff2 oriunde în seif, apoi apasă „Rescanează”.",
  "settings.fonts.sourceVault": "seif",
  "settings.fonts.sourceWeb": "web",
  "settings.fonts.loadError": "Nu s-a putut încărca fontul: {error}",
  "settings.fonts.setNicknameAria": "Setează aliasul fontului",
  "settings.fonts.moreOptionsAria": "Mai multe opțiuni pentru {name}",
  "settings.fonts.disableHeaderBold": "Dezactivează aldinele în anteturi",
  "settings.fonts.deleteFontAria": "Șterge fontul",
  "settings.fonts.removeFontAria": "Elimină fontul",
  "settings.fonts.nicknameModalTitle": "Alias de font",
  "settings.fonts.nicknameModalDesc":
    "Un cod scurt pentru {nickname: text}. Folosește litere, cifre, linii de subliniere sau cratime; lasă gol pentru a folosi numele fontului.",
  "settings.fonts.nicknameInvalid":
    "Aliasurile pot conține doar litere, cifre, linii de subliniere și cratime.",
  "settings.fonts.nicknameInUse": "Acest alias de font este deja folosit.",
  "settings.fonts.deleteConfirmTitle": "Ștergi „{name}”?",
  "settings.fonts.removeConfirmTitle": "Elimini „{name}”?",
  "settings.fonts.deleteConfirmBody":
    "Aceasta mută „{path}” în coșul de gunoi.",
  "settings.fonts.removeConfirmBody":
    "Aceasta elimină intrarea fontului din setările Langscape.",
  "settings.fonts.deletedNotice": "„{name}” a fost șters.",
  "settings.fonts.removedNotice": "„{name}” a fost eliminat.",
  "settings.fonts.deleteFailedNotice": "Nu s-a putut șterge fontul: {error}",
  "settings.lexurgy.heading": "Lexurgy",
  "settings.lexurgy.statusName": "Stare Lexurgy",
  "settings.lexurgy.openReleases": "Deschide versiunile oficiale Lexurgy",
  "settings.lexurgy.testButton": "Testează",
  "settings.lexurgy.testSuccess": "Lexurgy funcționează ({version}).",
  "settings.lexurgy.testFailed": "Testul Lexurgy a eșuat: {error}",
  "settings.lexurgy.javaPathName": "Cale Java",
  "settings.lexurgy.javaPathDesc":
    "Dacă lași gol, se folosește JAVA_HOME sau java din PATH.",
  "settings.lexurgy.lexurgyPathName": "Cale Lexurgy",
  "settings.lexurgy.lexurgyPathDesc": "Dosar de instalare, script bin sau .jar.",
  "settings.lexurgy.thirdPartyName": "Notificare terță parte",
  "settings.lexurgy.thirdPartyDesc":
    "Lexurgy este un program separat sub licență GPL-3.0 și nu este inclus în Langscape.",
  "settings.lexurgy.desktopOnly":
    "Lexurgy și rețetele de schimbări fonetice sunt disponibile doar pe desktop.",
  "settings.lexurgy.getJava": "Descarcă Java",

  // Fonts
  "fonts.picker.title": "Inserează text cu font personalizat",
  "fonts.picker.desc":
    "Alege un font din seiful tău. Sintaxa inserată funcționează în Previzualizare live, Vizualizare de citire și HTML exportat.",
  "fonts.picker.filterPlaceholder": "Filtrează fonturile…",
  "fonts.picker.noMatches": "Niciun font nu corespunde căutării.",
  "fonts.picker.empty":
    "Nu s-au găsit fonturi încă. Plasează un fișier .ttf/.otf/.woff/.woff2 oriunde în seif.",
  "fonts.picker.vaultFont": "font din seif",
  "fonts.picker.webFont": "font web",
  "fonts.render.editPlaceholderTitle": "Editează textul în {name}",
  "fonts.render.typeToPreview": "Tastează pentru previzualizare…",
  "fonts.manager.fileNotFound":
    "Fișierul fontului personalizat nu a fost găsit: {path}",
  "fonts.manager.couldNotRead": "Nu s-a putut citi {path}: {error}",
  "fonts.manager.sourceUnreadable": "Sursa fontului nu a putut fi citită.",
  "fonts.manager.unknownError": "Eroare de font necunoscută",

  // Path picker
  "pathPicker.noMatches": "Nicio potrivire",
  "pathPicker.create": "Creează „{path}”",

  // Syntax trees
  "tree.addChildNode": "Adaugă nod copil",
  "tree.addSubtext": "Adaugă subtext",
  "tree.editSubtext": "Editează subtext",
  "tree.addNodeSubtextAria": "Adaugă subtext la nod",
  "tree.editNodeSubtextAria": "Editează subtextul nodului",
  "tree.subtextPlaceholder": "trăsătură",
  "tree.deleteNode": "Șterge nodul",
  "tree.deleteTree": "Șterge arborele",
  "tree.alignLeft": "Aliniază arborele la stânga",
  "tree.alignCenter": "Centrează arborele",
  "tree.confirmDeleteTitle": "Ștergi subarborele?",
  "tree.thisNode": "acest nod",
  "tree.confirmDeleteBodyOne": "Ștergi „{label}” și 1 descendent?",
  "tree.confirmDeleteBodyMany": "Ștergi „{label}” și toți descendenții ({count})?",
  "tree.drag.hint": "Plasează pe o etichetă sau pe un marcaj lateral",
  "tree.drag.child": "Adaugă ca ultim copil",
  "tree.drag.before": "Inserează înainte",
  "tree.drag.after": "Inserează după",

  // Tables
  "table.error.cursorNotInTable":
    "Plasează mai întâi cursorul într-un tabel Markdown.",
  "table.error.selectionOutsideTable":
    "Selecția trebuie să rămână în interiorul unui singur tabel Markdown.",
  "table.error.selectAtLeastTwo":
    "Selectează cel puțin două celule pentru a le îmbina.",
  "table.error.notMerged": "Această celulă nu este îmbinată.",
  "table.error.noCellLeft": "Nu există nicio celulă în stânga.",
  "table.error.noCellRight": "Nu există nicio celulă în dreapta.",
  "table.error.noCellUp": "Nu există nicio celulă deasupra.",
  "table.error.noCellDown": "Nu există nicio celulă dedesubt.",

  // Sound changes & test bench
  "soundchange.viewTitle": "Schimbări fonetice",
  "soundchange.notChecked": "Neverificat",
  "soundchange.resizerAria": "Redimensionează bancul de testare",
  "soundchange.resizerTitle":
    "Trage pentru a redimensiona bancul de testare · dublu clic pentru resetare",
  "soundchange.compiles": "Compilează",
  "soundchange.validLexurgy": "Fișier Lexurgy valid",
  "soundchange.errorStatus": "Eroare",
  "soundchange.errorStatusLine": "Eroare · linia {line}",
  "soundchange.invalidFile": "Fișier Lexurgy nevalid",
  "soundchange.lineLabel": "Linia {line}",
  "soundchange.lineError": "Linia {line}: {message}",
  "soundchange.clickToJumpError": "Fă clic pentru a sări la eroare",
  "soundchange.testBench": "Banc de testare",
  "soundchange.runAria": "Aplică schimbările fonetice cuvintelor de test",
  "soundchange.run": "Rulează",
  "soundchange.running": "Se rulează…",
  "soundchange.docsAria": "Deschide documentația Lexurgy",
  "soundchange.docs": "Documentație",
  "soundchange.openDocsFailed":
    "Nu s-a putut deschide fila „Documentație Lexurgy”.",
  "soundchange.words": "Cuvinte",
  "soundchange.fromRule": "De la regula",
  "soundchange.allRules": "Toate regulile",
  "soundchange.stopBefore": "Oprește înainte de",
  "soundchange.endOfFile": "Sfârșitul fișierului",
  "soundchange.traceAppliedRules": "Urmărește regulile aplicate",
  "soundchange.checkingLexurgy": "Se verifică Lexurgy…",
  "soundchange.lexurgyReady": "Lexurgy pregătit",
  "soundchange.lexurgyReadyVersion": "Lexurgy pregătit · {version}",
  "soundchange.lexurgyNotFound": "Lexurgy nu a fost găsit",
  "soundchange.lexurgyUnavailable": "Lexurgy indisponibil",
  "soundchange.enterWordError": "Introdu cel puțin un cuvânt de testat.",
  "soundchange.tooManyWordsError":
    "Prea multe cuvinte ({count}); bancul de testare este limitat la {max}.",
  "soundchange.emptyFileError": "Fișierul de schimbări fonetice este gol.",
  "soundchange.lexurgyRequired": "Este necesar Lexurgy",
  "soundchange.whatIsLexurgy": "Ce este Lexurgy?",
  "soundchange.tableInput": "Intrare",
  "soundchange.tableOutput": "Ieșire",
  "soundchange.tableTrace": "Urmărire",
  "soundchange.showTraceForAria": "Afișează urmărirea pentru {word}",
  "soundchange.noTraceCollected":
    "Nu a fost colectată nicio urmărire pentru această rulare. Rulează din nou cu opțiunea „Urmărește regulile aplicate” activată.",
  "soundchange.noRulesChanged":
    "Nicio regulă nu a modificat cuvintele selectate.",
  "soundchange.scrollTraceLeft": "Derulează urmărirea la stânga",
  "soundchange.scrollTraceRight": "Derulează urmărirea la dreapta",
  "soundchange.traceTableAria":
    "Tabel de urmărire; derulează lateral pentru a vedea mai multe cuvinte",
  "soundchange.traceTableTitle":
    "Derulează lateral pentru a vedea mai multe cuvinte",
  "soundchange.tableIteration": "Iterație",

  // Lexurgy docs & environment
  "lexurgy.setupHint":
    "Descarcă și extrage manual CLI-ul oficial Lexurgy, apoi setează calea Lexurgy în setările Langscape sau adaugă lexurgy în PATH.",
  "lexurgy.docs.title": "Documentație Lexurgy",
  "lexurgy.docs.contents": "Cuprins",
  "lexurgy.docs.jumpToSection": "Sari la secțiune",
  "lexurgy.docs.viewOnline": "Vezi online",
  "lexurgy.docs.loading": "Se încarcă documentația Lexurgy…",
  "lexurgy.docs.loadFailed":
    "Nu s-a putut încărca documentația Lexurgy. Verifică conexiunea, încearcă din nou sau folosește „Vezi online”.",
  "lexurgy.docs.inputWords": "Cuvinte de intrare",
  "lexurgy.docs.examplesUnavailable":
    "Exemplele nu sunt disponibile în această filă. ",
  "lexurgy.docs.viewInteractiveOnline": "Vezi exemplele interactive online",
  "lexurgy.docs.noArticle": "Manualul oficial nu a returnat niciun articol.",
  "lexurgy.error.desktopOnly": "Lexurgy este disponibil doar pe desktop.",
  "lexurgy.error.javaNotFound":
    "Java nu a fost găsit. Lexurgy recomandă Java 17 sau o versiune mai nouă. Instalează un JRE, apoi setează calea acestuia în setările Langscape (sau adaugă java în PATH).",
  "lexurgy.error.configuredPathUnusable":
    "Calea Lexurgy configurată nu poate fi utilizată: {path}",
  "lexurgy.error.notFound":
    "Lexurgy nu a fost găsit. Descarcă și extrage CLI-ul oficial separat sau indică o instalare existentă în setările Langscape.",
  "lexurgy.error.notInstalled": "Lexurgy nu este instalat.",
  "lexurgy.error.notInstalledHint":
    "Lexurgy nu este instalat. Descarcă-l separat, apoi configurează-i calea în setările Langscape.",
  "lexurgy.error.serverStopped": "Serverul Lexurgy a fost oprit.",
  "lexurgy.error.startTimeout":
    "Lexurgy nu a pornit în {seconds} s. Verifică căile Java și Lexurgy în setările Langscape.",
  "lexurgy.error.responseTimeout":
    "Lexurgy nu a răspuns în {seconds} s. Procesul a fost repornit.",
  "lexurgy.error.unexpectedApplyResponse":
    "Lexurgy a returnat un răspuns neașteptat la o cerere de aplicare.",
  "lexurgy.error.writeFailed": "Nu s-a putut scrie către Lexurgy: {error}",
  "lexurgy.error.exitedUnexpectedly":
    "Procesul Lexurgy s-a oprit neașteptat ({reason}). Verifică dacă Java și Lexurgy sunt instalate corect.",
  "lexurgy.error.unknownReason": "motiv necunoscut",
  "lexurgy.error.commandNotFound":
    "Nu s-a găsit „{command}”. Instalează Lexurgy sau setează căile Java/Lexurgy în setări.",
  "lexurgy.error.couldNotStart":
    "Nu s-a putut porni Lexurgy ({command}): {error}",
  "lexurgy.error.unknownProtocolError": "Eroare Lexurgy necunoscută",
  "lexurgy.install.onPath": "Lexurgy în PATH ({path})",
  "lexurgy.install.existing": "Lexurgy existent",
  "lexurgy.install.existingVersion": "Lexurgy existent {version}",
  "lexurgy.install.jar": "Fișier .jar Lexurgy ({path})",
  "lexurgy.install.executable": "Executabil Lexurgy ({path})",

  // Recipes
  "recipe.title": "Rețetă de schimbări fonetice",
  "recipe.subtitle":
    "Aplică o succesiune ordonată de schimbări fonetice unei proprietăți din notele tale cu cuvinte.",
  "recipe.settingsAria": "Setările rețetei",
  "recipe.section.inputTitle": "Intrare",
  "recipe.section.inputHint":
    "Alege un dosar, apoi transformă titlurile notelor sau o proprietate text.",
  "recipe.inputFolder": "Dosar de intrare",
  "recipe.chooseInputFolder": "Alege dosarul de intrare",
  "recipe.property": "Proprietate",
  "recipe.section.changesTitle": "Schimbări fonetice",
  "recipe.section.changesHint":
    "Fișierele rulează de sus în jos. Fiecare pas poate omite reguli individuale.",
  "recipe.addSoundChangesButton": "Adaugă schimbări fonetice…",
  "recipe.addSoundChangesTitle": "Adaugă schimbări fonetice",
  "recipe.section.outputTitle": "Ieșire",
  "recipe.section.outputHint":
    "Scrie copii ale notelor potrivite într-un dosar separat. Fiecare rulare înlocuiește notele de ieșire cu același nume de fișier.",
  "recipe.outputFolder": "Dosar de ieșire",
  "recipe.chooseOutputFolder": "Alege dosarul de ieșire",
  "recipe.runButton": "Rulează rețeta",
  "recipe.recovery.title": "Această rețetă nu a putut fi citită",
  "recipe.recovery.desc":
    "Fișierele de rețetă folosesc JSON, nu YAML. Corectează sursa de mai jos sau golește-o pentru a o lua de la capăt. Nimic nu se salvează până nu aplici o sursă lizibilă.",
  "recipe.recovery.sourceAria": "Sursa rețetei",
  "recipe.recovery.applySource": "Aplică sursa",
  "recipe.vaultRoot": "Rădăcina seifului (/)",
  "recipe.chooseFolder": "Alege dosarul…",
  "recipe.folderAriaValue": "{label}: {path}",
  "recipe.searchFoldersOrNew": "Caută dosare sau tastează o cale nouă…",
  "recipe.searchFolders": "Caută dosare…",
  "recipe.searchLscFiles": "Caută fișiere .lsc…",
  "recipe.choosePropertyOption": "Alege titlul sau o proprietate…",
  "recipe.noteTitleOption": "Titlul notei (nume de fișier)",
  "recipe.hint.titleTarget":
    "Modifică numele de fișier al fiecărei copii, nu conținutul acesteia.",
  "recipe.hint.findingProperties": "Se caută proprietățile text…",
  "recipe.hint.propertyUnavailable":
    "„{property}” nu este disponibilă în acest dosar.",
  "recipe.hint.noPropertiesFound":
    "Nu s-au găsit proprietăți text nevide în notele din acest dosar.",
  "recipe.hint.chooseInputForProperties":
    "Alege un dosar de intrare pentru a-i vedea proprietățile text.",
  "recipe.hint.addLscToRun":
    "Adaugă cel puțin un fișier .lsc pentru a rula rețeta.",
  "recipe.moveChangeUp": "Mută {path} (pasul {step}) mai sus",
  "recipe.moveChangeDown": "Mută {path} (pasul {step}) mai jos",
  "recipe.removeChange": "Elimină {path} (pasul {step})",
  "recipe.rulesSkipped": " · omise: {count}",
  "recipe.readingRules": "Se citesc regulile…",
  "recipe.uncheckRuleHint":
    "Debifează o regulă pentru a o omite în acest pas.",
  "recipe.noNamedRules": "Nu s-au găsit reguli denumite în acest fișier.",
  "recipe.savedRulesMissing":
    "Regulile salvate nu mai pot fi găsite: {rules}.",
  "recipe.clearMissingRules": "Șterge regulile lipsă",
  "recipe.blocker.chooseInput": "Alege un dosar de intrare.",
  "recipe.blocker.findingProperties": "Se caută proprietățile…",
  "recipe.blocker.couldNotReadProperties":
    "Nu s-au putut citi proprietățile din dosarul de intrare.",
  "recipe.blocker.chooseProperty":
    "Alege titlul notei sau o proprietate text.",
  "recipe.blocker.addChange": "Adaugă un fișier de schimbări fonetice.",
  "recipe.blocker.chooseOutput": "Alege un dosar de ieșire.",
  "recipe.blocker.sameFolders":
    "Alege un dosar de ieșire diferit de dosarul de intrare.",
  "recipe.status.running": "Se rulează rețeta…",
  "recipe.status.waiting": "Se așteaptă rularea anterioară…",
  "recipe.status.ready": "Gata de rulare.",
  "recipe.result.wroteOne": "S-a scris 1 notă.",
  "recipe.result.wroteMany": "Note scrise: {count}.",
  "recipe.result.wroteOneWithSkipped": "S-a scris 1 notă · omise: {skipped}.",
  "recipe.result.wroteManyWithSkipped":
    "Note scrise: {count} · omise: {skipped}.",
  "recipe.error.noLscFiles": "Nu s-au găsit fișiere .lsc în seif.",
  "recipe.error.lscNotFound":
    "Acest fișier de schimbări fonetice nu a putut fi găsit.",
  "recipe.error.chooseFolders":
    "Alege un dosar de intrare și unul de ieșire înainte de a rula rețeta.",
  "recipe.error.chooseProperty":
    "Alege titlul notei sau o proprietate text din frontmatter înainte de a rula rețeta.",
  "recipe.error.addChange":
    "Adaugă un fișier de schimbări fonetice înainte de a rula rețeta.",
  "recipe.error.differentFolders":
    "Dosarul de intrare și cel de ieșire ale rețetei trebuie să fie diferite.",
  "recipe.error.lscMissing": "Fișierul de schimbări fonetice (.lsc) nu a fost găsit.",
  "recipe.error.lexurgyResultCount":
    "Lexurgy nu a returnat câte un rezultat text pentru fiecare element de intrare ({count}).",
  "recipe.error.inputFolderMissing": "Dosarul de intrare „{path}” nu există.",
  "recipe.error.invalidVaultPath": "Cale de seif nevalidă: „{path}”.",
  "recipe.error.outputFolderOccupied":
    "Calea dosarului de ieșire „{path}” este ocupată de un fișier.",
  "recipe.error.duplicateOutput":
    "Mai mult de o notă de intrare ar crea „{path}”.",
  "recipe.error.outputNotOrdinaryFile":
    "Calea de ieșire „{path}” nu este un fișier obișnuit; rețeta nu o va înlocui.",
  "recipe.error.outputNotWritableNote":
    "Calea de ieșire „{path}” există deja, dar nu este o notă Markdown în care se poate scrie.",
  "recipe.error.invalidTitleEmpty":
    "Titlu de notă nevalid {title}: este gol sau conține doar spații albe.",
  "recipe.error.invalidTitleDot":
    "Titlu de notă nevalid {title}: începe cu un punct, pe care Obsidian îl tratează ca fișier ascuns.",
  "recipe.error.invalidTitleIllegalChar":
    "Titlu de notă nevalid {title}: conține un caracter nepermis în numele de fișiere.",
  "recipe.error.invalidTitleReserved":
    "Titlu de notă nevalid {title}: este un nume de dispozitiv rezervat.",
  "recipe.error.invalidTitleTooLong":
    "Titlu de notă nevalid {title}: numele fișierului depășește 255 de octeți.",
  "recipe.error.yamlLocateFailed":
    "Nu s-a putut localiza valoarea YAML selectată.",
  "recipe.error.yamlAnchorReferenced":
    "Valoarea YAML selectată este o ancoră folosită în altă parte a notei.",
  "recipe.error.yamlReplaceFailed":
    "Nu s-a putut înlocui în siguranță textul YAML selectat.",
  "recipe.error.folderIsLink":
    "Dosarul „{path}” este o legătură. Alege în schimb locația sa originală.",
  "recipe.error.folderOccupied":
    "Calea dosarului „{path}” este ocupată de un fișier.",
  "recipe.error.folderNestedVault":
    "Dosarul „{path}” aparține unui alt seif Obsidian.",
  "recipe.error.disabledRuleNotFound":
    "Regula dezactivată „{name}” nu a fost găsită.",
  "recipe.error.ambiguousRuleBody":
    "Nu se poate identifica corpul regulii „{name}” la linia {line}.",
  "recipe.error.invalidJson": "JSON de rețetă nevalid: {error}",
  "recipe.error.expectedObject": "Rețetă nevalidă: se aștepta un obiect JSON.",
  "recipe.error.invalidTarget":
    'Rețetă nevalidă: dacă target este setat, trebuie să fie "title".',
  "recipe.error.invalidFolders":
    'Rețetă nevalidă: inputFolder și outputFolder trebuie să fie căi ("/" pentru rădăcina seifului) sau null.',
  "recipe.error.invalidProperty": "Rețetă nevalidă: property trebuie să fie text.",
  "recipe.error.invalidChanges":
    "Rețetă nevalidă: changes trebuie să fie un array.",
  "recipe.error.invalidChangeItem":
    "Rețetă nevalidă: modificarea {index} necesită o cale de fișier și un array disabledRules cu nume de reguli.",

  // Starter vault / demo
  "demo.noticeDesktop":
    "Seiful de pornire Langscape a fost creat. Deschide Demo.recipe și apasă „Rulează rețeta”.",
  "demo.noticeMobile":
    "Seiful de pornire Langscape a fost creat. Încearcă notele demonstrative cu fonturi și arbori sintactici.",
  "demo.tree.heading": "Arbori sintactici",
  "demo.tree.intro": "Un arbore ocupă propria sa linie Markdown:",
  "demo.tree.desktopTip":
    "Fonturile se afișează în interiorul etichetelor nodurilor. Mută cursorul peste un nod pentru controalele de adăugare și ștergere, fă clic pe o etichetă pentru a o redenumi, trage un nod pentru a-i muta subarborele și folosește comutatorul din dreapta sus pentru a alinia arborele.",
  "demo.tree.mobileTip":
    "Fonturile se afișează în interiorul etichetelor nodurilor. Comută la Vizualizare de citire pentru a vedea arborele randat.",
  "demo.font.heading": "Sisteme de scriere personalizate",
  "demo.font.intro1":
    "Langscape încarcă orice fișier `.ttf`, `.otf`, `.woff` sau `.woff2` din seif și îi atribuie o familie CSS.",
  "demo.font.intro2":
    "Folosește sintaxa inline de mai jos în Previzualizare live sau Vizualizare de citire:",
  "demo.font.rendersAs":
    "`{Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}` se afișează ca {Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}.",
  "demo.font.frontmatterIntro":
    "Pentru a seta un font pentru o întreagă notă, folosește frontmatter:",
  "demo.font.commandTip":
    "Încearcă comanda **Langscape: {command}** pentru a alege un font vizual.",
  "demo.readme.heading": "Demo Langscape",
  "demo.readme.intro":
    "Acest dosar a fost creat prin comanda **Langscape: {command}**.",
  "demo.readme.recipeItem":
    "- `Recipes/Demo.recipe` — aplică schimbările Lexurgy proprietății `word`.",
  "demo.readme.protoItem":
    "- `Words/Proto` — câte o notă pentru fiecare proto-cuvânt, cu frontmatter `word:`.",
  "demo.readme.changesItem": "- `Changes/Demo.lsc` — schimbări fonetice Lexurgy.",
  "demo.readme.fontFileItem":
    "- `Fonts/NotoSansGothic-Regular.ttf` — un font OFL folosit de demonstrația de fonturi.",
  "demo.readme.fontDemoItem":
    "- `Notes/Font demo.md` — exemple inline `{nickname: text}`.",
  "demo.readme.treeDemoItem":
    "- `Notes/Tree demo.md` — un arbore sintactic cu un font în eticheta unui nod.",
  "demo.readme.runTip":
    "Deschide rețeta și apasă **{runButton}**. Copiile apar în `Words/Modern`; notele proto rămân neatinse.",
  "demo.readme.installTip":
    "Instalează CLI-ul oficial Lexurgy separat, apoi adaugă-l în PATH sau configurează-l în setările Langscape.",
  "demo.proto.apaDesc":
    "O proto-formă reconstruită folosită de rețeta demonstrativă.",
};
