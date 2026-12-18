import type { TranslationCatalog } from "../types";

export const it: TranslationCatalog = {
  // Common
  "common.cancel": "Annulla",
  "common.ok": "OK",
  "common.continue": "Continua",
  "common.save": "Salva",
  "common.delete": "Elimina",
  "common.remove": "Rimuovi",
  "common.insert": "Inserisci",
  "common.search": "Cerca",
  "common.settings": "Impostazioni",
  "common.advanced": "Avanzate",
  "common.retry": "Riprova",
  "common.back": "Indietro",
  "common.checking": "Controllo in corso…",
  "common.notFound": "non trovato",

  // Commands
  "commands.insertFontSpan": "Inserisci testo con font personalizzato",
  "commands.insertSyntaxTree": "Inserisci albero sintattico",
  "commands.mergeTableCells": "Unisci celle della tabella",
  "commands.splitTableCell": "Dividi cella della tabella unita",
  "commands.rescanFonts": "Riscansiona i font dell'archivio",
  "commands.createStarterVault": "Crea archivio iniziale",
  "commands.openSettings": "Apri impostazioni",
  "commands.createSoundChangeFile": "Crea file di mutamenti fonetici",
  "commands.createRecipe": "Crea ricetta",

  // Context menus
  "menus.syntaxTree": "Albero sintattico",
  "menus.newLexurgyFile": "Nuovo file Lexurgy",
  "menus.newRecipe": "Nuova ricetta",
  "menus.mergeCells": "Unisci celle",
  "menus.splitCells": "Dividi celle",

  // Notices & desktop defaults
  "notices.openMarkdownForFont":
    "Apri una nota Markdown per inserire testo con font personalizzato.",
  "notices.noFontsLoaded":
    "Nessun font caricato. Trascina un file font ovunque nell'archivio.",
  "notices.openMarkdownForTree":
    "Apri una nota Markdown per inserire un albero sintattico.",
  "notices.loadedFontsOne": "Langscape ha caricato 1 font.",
  "notices.loadedFontsMany": "Langscape ha caricato {count} font.",
  "notices.createStarterVaultFailed":
    "Impossibile creare l'archivio iniziale: {error}",
  "notices.createFileFailed": "Impossibile creare il file .{extension}: {error}",
  "desktop.defaultSoundChangeFileName": "Mutamenti fonetici",
  "desktop.defaultRecipeFileName": "Ricetta",

  // Settings
  "settings.fonts.heading": "Font",
  "settings.fonts.vaultFontsName": "Font dell'archivio",
  "settings.fonts.vaultFontsDesc":
    "I font vengono rilevati in tutto l'archivio. Imposta un alias breve per usare {nickname: text} nelle note.",
  "settings.fonts.rescan": "Riscansiona",
  "settings.fonts.discoveredName": "Font rilevati",
  "settings.fonts.loadedOne": "1 font caricato.",
  "settings.fonts.loadedMany": "{count} font caricati.",
  "settings.fonts.empty":
    "Nessun font trovato. Trascina un file .ttf/.otf/.woff/.woff2 ovunque nell'archivio, quindi premi Riscansiona.",
  "settings.fonts.sourceVault": "archivio",
  "settings.fonts.sourceWeb": "web",
  "settings.fonts.loadError": "Impossibile caricare il font: {error}",
  "settings.fonts.setNicknameAria": "Imposta alias del font",
  "settings.fonts.moreOptionsAria": "Altre opzioni per {name}",
  "settings.fonts.disableHeaderBold": "Disattiva grassetto nei titoli",
  "settings.fonts.deleteFontAria": "Elimina font",
  "settings.fonts.removeFontAria": "Rimuovi font",
  "settings.fonts.nicknameModalTitle": "Alias del font",
  "settings.fonts.nicknameModalDesc":
    "Un codice breve per {nickname: text}. Usa lettere, numeri, trattini bassi o trattini; lascia vuoto per usare il nome del font.",
  "settings.fonts.nicknameInvalid":
    "Gli alias possono contenere solo lettere, numeri, trattini bassi e trattini.",
  "settings.fonts.nicknameInUse": "Questo alias di font è già in uso.",
  "settings.fonts.deleteConfirmTitle": 'Eliminare "{name}"?',
  "settings.fonts.removeConfirmTitle": 'Rimuovere "{name}"?',
  "settings.fonts.deleteConfirmBody": 'Questo sposta "{path}" nel cestino.',
  "settings.fonts.removeConfirmBody":
    "Questo rimuove la voce del font dalle impostazioni di Langscape.",
  "settings.fonts.deletedNotice": 'Eliminato "{name}".',
  "settings.fonts.removedNotice": 'Rimosso "{name}".',
  "settings.fonts.deleteFailedNotice": "Impossibile eliminare il font: {error}",
  "settings.lexurgy.heading": "Lexurgy",
  "settings.lexurgy.statusName": "Stato di Lexurgy",
  "settings.lexurgy.openReleases": "Apri le versioni ufficiali di Lexurgy",
  "settings.lexurgy.testButton": "Testa",
  "settings.lexurgy.testSuccess": "Lexurgy funziona ({version}).",
  "settings.lexurgy.testFailed": "Test di Lexurgy non riuscito: {error}",
  "settings.lexurgy.javaPathName": "Percorso di Java",
  "settings.lexurgy.javaPathDesc": "Se vuoto, usa JAVA_HOME o java in PATH.",
  "settings.lexurgy.lexurgyPathName": "Percorso di Lexurgy",
  "settings.lexurgy.lexurgyPathDesc": "Directory di installazione, script bin o .jar.",
  "settings.lexurgy.thirdPartyName": "Avviso di terze parti",
  "settings.lexurgy.thirdPartyDesc":
    "Lexurgy è un programma GPL-3.0 separato e non è incluso in Langscape.",
  "settings.lexurgy.desktopOnly":
    "Lexurgy e le ricette di mutamenti fonetici sono disponibili solo su desktop.",
  "settings.lexurgy.getJava": "Scarica Java",

  // Fonts
  "fonts.picker.title": "Inserisci testo con font personalizzato",
  "fonts.picker.desc":
    "Scegli un font dal tuo archivio. La sintassi inserita funziona in Anteprima in tempo reale, Vista lettura e HTML esportato.",
  "fonts.picker.filterPlaceholder": "Filtra font…",
  "fonts.picker.noMatches": "Nessun font corrisponde a questa ricerca.",
  "fonts.picker.empty":
    "Nessun font ancora trovato. Trascina un file .ttf/.otf/.woff/.woff2 ovunque nell'archivio.",
  "fonts.picker.vaultFont": "font dell'archivio",
  "fonts.picker.webFont": "font web",
  "fonts.render.editPlaceholderTitle": "Modifica testo {name}",
  "fonts.render.typeToPreview": "Scrivi per l'anteprima…",
  "fonts.manager.fileNotFound": "File del font personalizzato non trovato: {path}",
  "fonts.manager.couldNotRead": "Impossibile leggere {path}: {error}",
  "fonts.manager.sourceUnreadable": "Impossibile leggere la sorgente del font.",
  "fonts.manager.unknownError": "Errore del font sconosciuto",

  // Path picker
  "pathPicker.noMatches": "Nessuna corrispondenza",
  "pathPicker.create": "Crea “{path}”",

  // Syntax trees
  "tree.addChildNode": "Aggiungi nodo figlio",
  "tree.addSubtext": "Aggiungi sottotesto",
  "tree.editSubtext": "Modifica sottotesto",
  "tree.addNodeSubtextAria": "Aggiungi sottotesto al nodo",
  "tree.editNodeSubtextAria": "Modifica sottotesto del nodo",
  "tree.subtextPlaceholder": "tratto",
  "tree.deleteNode": "Elimina nodo",
  "tree.deleteTree": "Elimina albero",
  "tree.alignLeft": "Allinea albero a sinistra",
  "tree.alignCenter": "Centra albero",
  "tree.confirmDeleteTitle": "Eliminare il sottoalbero?",
  "tree.thisNode": "questo nodo",
  "tree.confirmDeleteBodyOne": "Eliminare “{label}” e il suo discendente?",
  "tree.confirmDeleteBodyMany": "Eliminare “{label}” e i suoi {count} discendenti?",
  "tree.drag.hint": "Rilascia su un'etichetta o su un indicatore laterale",
  "tree.drag.child": "Aggiungi come ultimo figlio",
  "tree.drag.before": "Inserisci prima",
  "tree.drag.after": "Inserisci dopo",

  // Tables
  "table.error.cursorNotInTable": "Posiziona prima il cursore in una tabella Markdown.",
  "table.error.selectionOutsideTable":
    "La selezione deve rimanere all'interno di una sola tabella Markdown.",
  "table.error.selectAtLeastTwo": "Seleziona almeno due celle da unire.",
  "table.error.notMerged": "Questa cella non è unita.",
  "table.error.noCellLeft": "Non c'è nessuna cella a sinistra.",
  "table.error.noCellRight": "Non c'è nessuna cella a destra.",
  "table.error.noCellUp": "Non c'è nessuna cella sopra.",
  "table.error.noCellDown": "Non c'è nessuna cella sotto.",

  // Sound changes & test bench
  "soundchange.viewTitle": "Mutamenti fonetici",
  "soundchange.notChecked": "Non verificato",
  "soundchange.resizerAria": "Ridimensiona il banco di prova",
  "soundchange.resizerTitle":
    "Trascina per ridimensionare il banco di prova · doppio clic per ripristinare",
  "soundchange.compiles": "Compila",
  "soundchange.validLexurgy": "Lexurgy valido",
  "soundchange.errorStatus": "Errore",
  "soundchange.errorStatusLine": "Errore · riga {line}",
  "soundchange.invalidFile": "File Lexurgy non valido",
  "soundchange.lineLabel": "Riga {line}",
  "soundchange.lineError": "Riga {line}: {message}",
  "soundchange.clickToJumpError": "Clicca per andare all'errore",
  "soundchange.testBench": "Banco di prova",
  "soundchange.runAria": "Applica i mutamenti fonetici alle parole di prova",
  "soundchange.run": "Esegui",
  "soundchange.running": "Esecuzione…",
  "soundchange.docsAria": "Apri la documentazione di Lexurgy",
  "soundchange.docs": "Docs",
  "soundchange.openDocsFailed": "Impossibile aprire la scheda Documentazione Lexurgy.",
  "soundchange.words": "Parole",
  "soundchange.fromRule": "Dalla regola",
  "soundchange.allRules": "Tutte le regole",
  "soundchange.stopBefore": "Fermati prima di",
  "soundchange.endOfFile": "Fine del file",
  "soundchange.traceAppliedRules": "Traccia le regole applicate",
  "soundchange.checkingLexurgy": "Controllo di Lexurgy…",
  "soundchange.lexurgyReady": "Lexurgy pronto",
  "soundchange.lexurgyReadyVersion": "Lexurgy pronto · {version}",
  "soundchange.lexurgyNotFound": "Lexurgy non trovato",
  "soundchange.lexurgyUnavailable": "Lexurgy non disponibile",
  "soundchange.enterWordError": "Inserisci almeno una parola da testare.",
  "soundchange.tooManyWordsError":
    "Troppe parole ({count}); il banco di prova è limitato a {max}.",
  "soundchange.emptyFileError": "Il file dei mutamenti fonetici è vuoto.",
  "soundchange.lexurgyRequired": "Lexurgy è richiesto",
  "soundchange.whatIsLexurgy": "Cos'è Lexurgy?",
  "soundchange.tableInput": "Input",
  "soundchange.tableOutput": "Output",
  "soundchange.tableTrace": "Traccia",
  "soundchange.showTraceForAria": "Mostra la traccia per {word}",
  "soundchange.noTraceCollected":
    "Nessuna traccia raccolta per questa esecuzione. Esegui di nuovo con “Traccia le regole applicate” attivato.",
  "soundchange.noRulesChanged": "Nessuna regola ha modificato le parole selezionate.",
  "soundchange.scrollTraceLeft": "Scorri la traccia a sinistra",
  "soundchange.scrollTraceRight": "Scorri la traccia a destra",
  "soundchange.traceTableAria":
    "Tabella di traccia; scorri lateralmente per vedere altre parole",
  "soundchange.traceTableTitle": "Scorri lateralmente per vedere altre parole",
  "soundchange.tableIteration": "Iterazione",

  // Lexurgy docs & environment
  "lexurgy.setupHint":
    "Scarica ed estrai autonomamente la CLI ufficiale di Lexurgy, quindi imposta il percorso di Lexurgy nelle impostazioni di Langscape o aggiungi lexurgy a PATH.",
  "lexurgy.docs.title": "Documentazione Lexurgy",
  "lexurgy.docs.contents": "Indice",
  "lexurgy.docs.jumpToSection": "Vai alla sezione",
  "lexurgy.docs.viewOnline": "Visualizza online",
  "lexurgy.docs.loading": "Caricamento della documentazione di Lexurgy…",
  "lexurgy.docs.loadFailed":
    "Impossibile caricare la documentazione di Lexurgy. Controlla la connessione, riprova o usa Visualizza online.",
  "lexurgy.docs.inputWords": "Parole di input",
  "lexurgy.docs.examplesUnavailable": "Gli esempi non sono disponibili in questa scheda. ",
  "lexurgy.docs.viewInteractiveOnline": "Visualizza gli esempi interattivi online",
  "lexurgy.docs.noArticle": "Il manuale ufficiale non ha restituito alcun articolo.",
  "lexurgy.error.desktopOnly": "Lexurgy è disponibile solo su desktop.",
  "lexurgy.error.javaNotFound":
    "Java non trovato. Lexurgy consiglia Java 17 o successivo. Installa un JRE, quindi imposta il suo percorso nelle impostazioni di Langscape (o aggiungi java a PATH).",
  "lexurgy.error.configuredPathUnusable":
    "Il percorso configurato di Lexurgy non è utilizzabile: {path}",
  "lexurgy.error.notFound":
    "Lexurgy non trovato. Scarica ed estrai separatamente la CLI ufficiale, oppure indica a Langscape un'installazione esistente nelle impostazioni.",
  "lexurgy.error.notInstalled": "Lexurgy non è installato.",
  "lexurgy.error.notInstalledHint":
    "Lexurgy non è installato. Scaricalo separatamente, quindi configura il suo percorso nelle impostazioni di Langscape.",
  "lexurgy.error.serverStopped": "Il server di Lexurgy è stato arrestato.",
  "lexurgy.error.startTimeout":
    "Lexurgy non si è avviato entro {seconds} secondi. Controlla i percorsi di Java e Lexurgy nelle impostazioni di Langscape.",
  "lexurgy.error.responseTimeout":
    "Lexurgy ha impiegato più di {seconds} secondi per rispondere. Il processo è stato riavviato.",
  "lexurgy.error.unexpectedApplyResponse":
    "Lexurgy ha restituito una risposta imprevista a una richiesta di applicazione.",
  "lexurgy.error.writeFailed": "Impossibile scrivere verso Lexurgy: {error}",
  "lexurgy.error.exitedUnexpectedly":
    "Il processo Lexurgy è terminato in modo imprevisto ({reason}). Verifica che Java e Lexurgy siano installati correttamente.",
  "lexurgy.error.unknownReason": "sconosciuto",
  "lexurgy.error.commandNotFound":
    'Impossibile trovare "{command}". Installa Lexurgy o imposta i percorsi di Java/Lexurgy nelle impostazioni.',
  "lexurgy.error.couldNotStart": "Impossibile avviare Lexurgy ({command}): {error}",
  "lexurgy.error.unknownProtocolError": "Errore Lexurgy sconosciuto",
  "lexurgy.install.onPath": "Lexurgy in PATH ({path})",
  "lexurgy.install.existing": "Lexurgy esistente",
  "lexurgy.install.existingVersion": "Lexurgy esistente {version}",
  "lexurgy.install.jar": "Jar di Lexurgy ({path})",
  "lexurgy.install.executable": "Eseguibile di Lexurgy ({path})",

  // Recipes
  "recipe.title": "Ricetta di mutamenti fonetici",
  "recipe.subtitle":
    "Applica una serie ordinata di mutamenti fonetici a una proprietà delle tue note lessicali.",
  "recipe.settingsAria": "Impostazioni della ricetta",
  "recipe.section.inputTitle": "Input",
  "recipe.section.inputHint":
    "Scegli una cartella, quindi trasforma i titoli delle note o una proprietà testuale.",
  "recipe.inputFolder": "Cartella di input",
  "recipe.chooseInputFolder": "Scegli cartella di input",
  "recipe.property": "Proprietà",
  "recipe.section.changesTitle": "Mutamenti fonetici",
  "recipe.section.changesHint":
    "I file vengono eseguiti dall'alto verso il basso. Ogni passaggio può saltare singole regole.",
  "recipe.addSoundChangesButton": "Aggiungi mutamenti fonetici…",
  "recipe.addSoundChangesTitle": "Aggiungi mutamenti fonetici",
  "recipe.section.outputTitle": "Output",
  "recipe.section.outputHint":
    "Scrive copie delle note corrispondenti in una cartella separata. Ogni esecuzione sostituisce le note di output con gli stessi nomi di file.",
  "recipe.outputFolder": "Cartella di output",
  "recipe.chooseOutputFolder": "Scegli cartella di output",
  "recipe.runButton": "Esegui ricetta",
  "recipe.recovery.title": "Impossibile leggere questa ricetta",
  "recipe.recovery.desc":
    "I file di ricetta usano JSON, non YAML. Correggi il sorgente qui sotto o svuotalo per ricominciare. Nulla viene salvato finché non applichi un sorgente leggibile.",
  "recipe.recovery.sourceAria": "Sorgente della ricetta",
  "recipe.recovery.applySource": "Applica sorgente",
  "recipe.vaultRoot": "Radice dell'archivio (/)",
  "recipe.chooseFolder": "Scegli cartella…",
  "recipe.folderAriaValue": "{label}: {path}",
  "recipe.searchFoldersOrNew": "Cerca cartelle o digita un nuovo percorso…",
  "recipe.searchFolders": "Cerca cartelle…",
  "recipe.searchLscFiles": "Cerca file .lsc…",
  "recipe.choosePropertyOption": "Scegli titolo o proprietà…",
  "recipe.noteTitleOption": "Titolo della nota (nome file)",
  "recipe.hint.titleTarget":
    "Modifica il nome del file di ciascuna copia, non il suo contenuto.",
  "recipe.hint.findingProperties": "Ricerca delle proprietà testuali…",
  "recipe.hint.propertyUnavailable": "“{property}” non è disponibile in questa cartella.",
  "recipe.hint.noPropertiesFound":
    "Nessuna proprietà testuale non vuota trovata nelle note di questa cartella.",
  "recipe.hint.chooseInputForProperties":
    "Scegli una cartella di input per vederne le proprietà testuali.",
  "recipe.hint.addLscToRun": "Aggiungi almeno un file .lsc per eseguire la ricetta.",
  "recipe.moveChangeUp": "Sposta su {path} (passaggio {step})",
  "recipe.moveChangeDown": "Sposta giù {path} (passaggio {step})",
  "recipe.removeChange": "Rimuovi {path} (passaggio {step})",
  "recipe.rulesSkipped": " · {count} saltate",
  "recipe.readingRules": "Lettura delle regole…",
  "recipe.uncheckRuleHint": "Deseleziona una regola per saltarla in questo passaggio.",
  "recipe.noNamedRules": "Nessuna regola con nome trovata in questo file.",
  "recipe.savedRulesMissing": "Regole salvate non più trovate: {rules}.",
  "recipe.clearMissingRules": "Cancella regole mancanti",
  "recipe.blocker.chooseInput": "Scegli una cartella di input.",
  "recipe.blocker.findingProperties": "Ricerca delle proprietà…",
  "recipe.blocker.couldNotReadProperties":
    "Impossibile leggere le proprietà dalla cartella di input.",
  "recipe.blocker.chooseProperty":
    "Scegli il titolo della nota o una proprietà testuale.",
  "recipe.blocker.addChange": "Aggiungi un file di mutamenti fonetici.",
  "recipe.blocker.chooseOutput": "Scegli una cartella di output.",
  "recipe.blocker.sameFolders":
    "Scegli una cartella di output diversa dalla cartella di input.",
  "recipe.status.running": "Esecuzione della ricetta…",
  "recipe.status.waiting": "In attesa dell'esecuzione precedente…",
  "recipe.status.ready": "Pronta per l'esecuzione.",
  "recipe.result.wroteOne": "Scritta 1 nota.",
  "recipe.result.wroteMany": "Scritte {count} note.",
  "recipe.result.wroteOneWithSkipped": "Scritta 1 nota · {skipped} saltate.",
  "recipe.result.wroteManyWithSkipped": "Scritte {count} note · {skipped} saltate.",
  "recipe.error.noLscFiles": "Nessun file .lsc trovato nell'archivio.",
  "recipe.error.lscNotFound": "Impossibile trovare questo file di mutamenti fonetici.",
  "recipe.error.chooseFolders":
    "Scegli una cartella di input e una di output prima di eseguire la ricetta.",
  "recipe.error.chooseProperty":
    "Scegli il titolo della nota o una proprietà testuale nel frontmatter prima di eseguire la ricetta.",
  "recipe.error.addChange":
    "Aggiungi un file di mutamenti fonetici prima di eseguire la ricetta.",
  "recipe.error.differentFolders":
    "Le cartelle di input e di output della ricetta devono essere diverse.",
  "recipe.error.lscMissing": "File di mutamenti fonetici (.lsc) non trovato.",
  "recipe.error.lexurgyResultCount":
    "Lexurgy non ha restituito un risultato testuale per ciascuno dei {count} input.",
  "recipe.error.inputFolderMissing": 'La cartella di input "{path}" non esiste.',
  "recipe.error.invalidVaultPath": 'Percorso dell\'archivio non valido "{path}".',
  "recipe.error.outputFolderOccupied":
    'Il percorso della cartella di output "{path}" è occupato da un file.',
  "recipe.error.duplicateOutput": 'Più di una nota di input creerebbe "{path}".',
  "recipe.error.outputNotOrdinaryFile":
    'Il percorso di output "{path}" non è un file normale; la ricetta non lo sostituirà.',
  "recipe.error.outputNotWritableNote":
    'Il percorso di output "{path}" esiste già ma non è una nota Markdown scrivibile.',
  "recipe.error.invalidTitleEmpty":
    "Titolo della nota non valido {title}: è vuoto o contiene solo spazi.",
  "recipe.error.invalidTitleDot":
    "Titolo della nota non valido {title}: inizia con un punto, che Obsidian considera nascosto.",
  "recipe.error.invalidTitleIllegalChar":
    "Titolo della nota non valido {title}: contiene un carattere non consentito nei nomi di file.",
  "recipe.error.invalidTitleReserved":
    "Titolo della nota non valido {title}: è un nome di dispositivo riservato.",
  "recipe.error.invalidTitleTooLong":
    "Titolo della nota non valido {title}: il nome del file supera i 255 byte.",
  "recipe.error.yamlLocateFailed": "Impossibile individuare il valore YAML selezionato.",
  "recipe.error.yamlAnchorReferenced":
    "Il valore YAML selezionato è un'ancora usata altrove nella nota.",
  "recipe.error.yamlReplaceFailed":
    "Impossibile sostituire in sicurezza il testo YAML selezionato.",
  "recipe.error.folderIsLink":
    'La cartella "{path}" è un collegamento. Scegli invece la sua posizione originale.',
  "recipe.error.folderOccupied":
    'Il percorso della cartella "{path}" è occupato da un file.',
  "recipe.error.folderNestedVault":
    'La cartella "{path}" appartiene a un altro archivio di Obsidian.',
  "recipe.error.disabledRuleNotFound":
    'La regola disattivata "{name}" non è stata trovata.',
  "recipe.error.ambiguousRuleBody":
    'Impossibile identificare il corpo della regola "{name}" alla riga {line}.',
  "recipe.error.invalidJson": "JSON della ricetta non valido: {error}",
  "recipe.error.expectedObject": "Ricetta non valida: previsto un oggetto JSON.",
  "recipe.error.invalidTarget":
    'Ricetta non valida: se impostato, target deve essere "title".',
  "recipe.error.invalidFolders":
    'Ricetta non valida: inputFolder e outputFolder devono essere percorsi ("/" per la radice dell\'archivio) o null.',
  "recipe.error.invalidProperty": "Ricetta non valida: property deve essere testo.",
  "recipe.error.invalidChanges": "Ricetta non valida: changes deve essere un array.",
  "recipe.error.invalidChangeItem":
    "Ricetta non valida: il cambiamento {index} richiede un percorso file e un array disabledRules di nomi di regole.",

  // Starter vault / demo
  "demo.noticeDesktop":
    "Archivio iniziale di Langscape creato. Apri Demo.recipe e premi Esegui ricetta.",
  "demo.noticeMobile":
    "Archivio iniziale di Langscape creato. Prova le note dimostrative sui font e sugli alberi sintattici.",
  "demo.tree.heading": "Alberi sintattici",
  "demo.tree.intro": "Un albero risiede su una propria riga Markdown:",
  "demo.tree.desktopTip":
    "I font vengono renderizzati nelle etichette dei nodi. Passa il puntatore su un nodo per i controlli di aggiunta ed eliminazione, clicca su un'etichetta per rinominarla, trascina un nodo per spostarne il sottoalbero e usa il selettore in alto a destra per allineare l'albero.",
  "demo.tree.mobileTip":
    "I font vengono renderizzati nelle etichette dei nodi. Passa a Vista lettura per vedere l'albero renderizzato.",
  "demo.font.heading": "Sistemi di scrittura personalizzati",
  "demo.font.intro1":
    "Langscape carica qualsiasi file `.ttf`, `.otf`, `.woff` o `.woff2` nell'archivio e gli assegna una famiglia CSS.",
  "demo.font.intro2":
    "Usa la sintassi inline qui sotto in Anteprima in tempo reale o Vista lettura:",
  "demo.font.rendersAs":
    "`{Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}` viene reso come {Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}.",
  "demo.font.frontmatterIntro":
    "Per impostare un font per un'intera nota, usa il frontmatter:",
  "demo.font.commandTip":
    "Prova il comando **Langscape: {command}** per scegliere un font visivamente.",
  "demo.readme.heading": "Demo di Langscape",
  "demo.readme.intro":
    "Questa cartella è stata creata dal comando **Langscape: {command}**.",
  "demo.readme.recipeItem":
    "- `Recipes/Demo.recipe` — applica i mutamenti di Lexurgy alla proprietà `word`.",
  "demo.readme.protoItem":
    "- `Words/Proto` — una nota per proto-parola, con frontmatter `word:`.",
  "demo.readme.changesItem": "- `Changes/Demo.lsc` — mutamenti fonetici Lexurgy.",
  "demo.readme.fontFileItem":
    "- `Fonts/NotoSansGothic-Regular.ttf` — un font OFL usato dalla demo dei font.",
  "demo.readme.fontDemoItem":
    "- `Notes/Font demo.md` — esempi inline di `{nickname: text}`.",
  "demo.readme.treeDemoItem":
    "- `Notes/Tree demo.md` — un albero sintattico con un font dentro l'etichetta di un nodo.",
  "demo.readme.runTip":
    "Apri la ricetta e premi **{runButton}**. Le copie compaiono in `Words/Modern`; le note proto restano intatte.",
  "demo.readme.installTip":
    "Installa separatamente la CLI ufficiale di Lexurgy, quindi aggiungila a PATH o configurala nelle impostazioni di Langscape.",
  "demo.proto.apaDesc": "Una protoforma ricostruita usata dalla ricetta dimostrativa.",
};
