import type { TranslationCatalog } from "../types";

export const cs: TranslationCatalog = {
  // Common
  "common.cancel": "Zrušit",
  "common.ok": "OK",
  "common.continue": "Pokračovat",
  "common.save": "Uložit",
  "common.delete": "Smazat",
  "common.remove": "Odebrat",
  "common.insert": "Vložit",
  "common.search": "Hledat",
  "common.settings": "Nastavení",
  "common.advanced": "Pokročilé",
  "common.retry": "Zkusit znovu",
  "common.back": "Zpět",
  "common.checking": "Kontroluje se…",
  "common.notFound": "nenalezeno",

  // Commands
  "commands.insertFontSpan": "Vložit text vlastním písmem",
  "commands.insertSyntaxTree": "Vložit syntaktický strom",
  "commands.mergeTableCells": "Sloučit buňky tabulky",
  "commands.splitTableCell": "Rozdělit sloučenou buňku tabulky",
  "commands.rescanFonts": "Znovu prohledat písma v trezoru",
  "commands.createStarterVault": "Vytvořit startovací trezor",
  "commands.openSettings": "Otevřít nastavení",
  "commands.createSoundChangeFile": "Vytvořit soubor hláskových změn",
  "commands.createRecipe": "Vytvořit recept",

  // Context menus
  "menus.syntaxTree": "Syntaktický strom",
  "menus.newLexurgyFile": "Nový soubor Lexurgy",
  "menus.newRecipe": "Nový recept",
  "menus.mergeCells": "Sloučit buňky",
  "menus.splitCells": "Rozdělit buňky",

  // Notices & desktop defaults
  "notices.openMarkdownForFont":
    "Chcete-li vložit text vlastním písmem, otevřete poznámku Markdown.",
  "notices.noFontsLoaded":
    "Nejsou načtena žádná písma. Vložte soubor písma kamkoli do trezoru.",
  "notices.openMarkdownForTree":
    "Chcete-li vložit syntaktický strom, otevřete poznámku Markdown.",
  "notices.loadedFontsOne": "Langscape načetl 1 písmo.",
  "notices.loadedFontsMany": "Langscape načetl písma: {count}.",
  "notices.createStarterVaultFailed":
    "Startovací trezor se nepodařilo vytvořit: {error}",
  "notices.createFileFailed": "Soubor .{extension} se nepodařilo vytvořit: {error}",
  "desktop.defaultSoundChangeFileName": "Hláskové změny",
  "desktop.defaultRecipeFileName": "Recept",

  // Settings
  "settings.fonts.heading": "Písma",
  "settings.fonts.vaultFontsName": "Písma v trezoru",
  "settings.fonts.vaultFontsDesc":
    "Písma se vyhledávají v celém trezoru. Nastavte krátký alias, abyste mohli v poznámkách používat {nickname: text}.",
  "settings.fonts.rescan": "Znovu prohledat",
  "settings.fonts.discoveredName": "Nalezená písma",
  "settings.fonts.loadedOne": "Načteno 1 písmo.",
  "settings.fonts.loadedMany": "Načteno písem: {count}.",
  "settings.fonts.empty":
    "Nebyla nalezena žádná písma. Vložte soubor .ttf/.otf/.woff/.woff2 kamkoli do trezoru a pak klikněte na „Znovu prohledat“.",
  "settings.fonts.sourceVault": "trezor",
  "settings.fonts.sourceWeb": "web",
  "settings.fonts.loadError": "Písmo se nepodařilo načíst: {error}",
  "settings.fonts.setNicknameAria": "Nastavit alias písma",
  "settings.fonts.moreOptionsAria": "Další možnosti pro {name}",
  "settings.fonts.disableHeaderBold": "Zakázat tučné písmo v nadpisech",
  "settings.fonts.deleteFontAria": "Smazat písmo",
  "settings.fonts.removeFontAria": "Odebrat písmo",
  "settings.fonts.nicknameModalTitle": "Alias písma",
  "settings.fonts.nicknameModalDesc":
    "Krátký kód pro {nickname: text}. Použijte písmena, číslice, podtržítka nebo pomlčky; ponecháte-li pole prázdné, použije se název písma.",
  "settings.fonts.nicknameInvalid":
    "Aliasy mohou obsahovat pouze písmena, číslice, podtržítka a pomlčky.",
  "settings.fonts.nicknameInUse": "Tento alias písma se již používá.",
  "settings.fonts.deleteConfirmTitle": "Smazat „{name}“?",
  "settings.fonts.removeConfirmTitle": "Odebrat „{name}“?",
  "settings.fonts.deleteConfirmBody": "Soubor „{path}“ bude přesunut do koše.",
  "settings.fonts.removeConfirmBody":
    "Tímto odeberete položku písma z nastavení Langscape.",
  "settings.fonts.deletedNotice": "Písmo „{name}“ bylo smazáno.",
  "settings.fonts.removedNotice": "Písmo „{name}“ bylo odebráno.",
  "settings.fonts.deleteFailedNotice": "Písmo se nepodařilo smazat: {error}",
  "settings.lexurgy.heading": "Lexurgy",
  "settings.lexurgy.statusName": "Stav Lexurgy",
  "settings.lexurgy.openReleases": "Otevřít oficiální vydání Lexurgy",
  "settings.lexurgy.testButton": "Otestovat",
  "settings.lexurgy.testSuccess": "Lexurgy funguje ({version}).",
  "settings.lexurgy.testFailed": "Test Lexurgy selhal: {error}",
  "settings.lexurgy.javaPathName": "Cesta k Java",
  "settings.lexurgy.javaPathDesc":
    "Prázdné pole použije JAVA_HOME nebo java v PATH.",
  "settings.lexurgy.lexurgyPathName": "Cesta k Lexurgy",
  "settings.lexurgy.lexurgyPathDesc": "Instalační složka, skript bin nebo .jar.",
  "settings.lexurgy.thirdPartyName": "Upozornění třetí strany",
  "settings.lexurgy.thirdPartyDesc":
    "Lexurgy je samostatný program pod licencí GPL-3.0 a není součástí Langscape.",
  "settings.lexurgy.desktopOnly":
    "Lexurgy a recepty hláskových změn jsou dostupné pouze na počítači.",
  "settings.lexurgy.getJava": "Získat Java",

  // Fonts
  "fonts.picker.title": "Vložit text vlastním písmem",
  "fonts.picker.desc":
    "Vyberte písmo ze svého trezoru. Vložená syntaxe funguje v Živém náhledu, v Zobrazení čtení i v exportovaném HTML.",
  "fonts.picker.filterPlaceholder": "Filtrovat písma…",
  "fonts.picker.noMatches": "Tomuto hledání neodpovídají žádná písma.",
  "fonts.picker.empty":
    "Zatím nebyla nalezena žádná písma. Vložte soubor .ttf/.otf/.woff/.woff2 kamkoli do trezoru.",
  "fonts.picker.vaultFont": "písmo trezoru",
  "fonts.picker.webFont": "webové písmo",
  "fonts.render.editPlaceholderTitle": "Upravit text písmem {name}",
  "fonts.render.typeToPreview": "Pište pro náhled…",
  "fonts.manager.fileNotFound": "Soubor vlastního písma nebyl nalezen: {path}",
  "fonts.manager.couldNotRead": "Nepodařilo se přečíst {path}: {error}",
  "fonts.manager.sourceUnreadable": "Zdroj písma se nepodařilo přečíst.",
  "fonts.manager.unknownError": "Neznámá chyba písma",

  // Path picker
  "pathPicker.noMatches": "Žádné shody",
  "pathPicker.create": "Vytvořit „{path}“",

  // Syntax trees
  "tree.addChildNode": "Přidat podřízený uzel",
  "tree.addSubtext": "Přidat podtext",
  "tree.editSubtext": "Upravit podtext",
  "tree.addNodeSubtextAria": "Přidat podtext uzlu",
  "tree.editNodeSubtextAria": "Upravit podtext uzlu",
  "tree.subtextPlaceholder": "rys",
  "tree.deleteNode": "Smazat uzel",
  "tree.deleteTree": "Smazat strom",
  "tree.alignLeft": "Zarovnat strom doleva",
  "tree.alignCenter": "Vystředit strom",
  "tree.confirmDeleteTitle": "Smazat podstrom?",
  "tree.thisNode": "tento uzel",
  "tree.confirmDeleteBodyOne": "Smazat „{label}“ a 1 potomka?",
  "tree.confirmDeleteBodyMany": "Smazat „{label}“ a všechny potomky ({count})?",
  "tree.drag.hint": "Přetáhněte na popisek nebo boční značku",
  "tree.drag.child": "Přidat jako posledního potomka",
  "tree.drag.before": "Vložit před",
  "tree.drag.after": "Vložit za",

  // Tables
  "table.error.cursorNotInTable": "Nejprve umístěte kurzor do tabulky Markdown.",
  "table.error.selectionOutsideTable":
    "Výběr musí zůstat uvnitř jedné tabulky Markdown.",
  "table.error.selectAtLeastTwo": "Vyberte alespoň dvě buňky ke sloučení.",
  "table.error.notMerged": "Tato buňka není sloučená.",
  "table.error.noCellLeft": "Vlevo není žádná buňka.",
  "table.error.noCellRight": "Vpravo není žádná buňka.",
  "table.error.noCellUp": "Nahoře není žádná buňka.",
  "table.error.noCellDown": "Dole není žádná buňka.",

  // Sound changes & test bench
  "soundchange.viewTitle": "Hláskové změny",
  "soundchange.notChecked": "Nezkontrolováno",
  "soundchange.resizerAria": "Změnit velikost testovacího panelu",
  "soundchange.resizerTitle":
    "Tažením změňte velikost testovacího panelu · dvojklikem ji obnovíte",
  "soundchange.compiles": "Kompiluje se",
  "soundchange.validLexurgy": "Platný soubor Lexurgy",
  "soundchange.errorStatus": "Chyba",
  "soundchange.errorStatusLine": "Chyba · řádek {line}",
  "soundchange.invalidFile": "Neplatný soubor Lexurgy",
  "soundchange.lineLabel": "Řádek {line}",
  "soundchange.lineError": "Řádek {line}: {message}",
  "soundchange.clickToJumpError": "Kliknutím přejdete na chybu",
  "soundchange.testBench": "Testovací panel",
  "soundchange.runAria": "Použít hláskové změny na testovací slova",
  "soundchange.run": "Spustit",
  "soundchange.running": "Spouští se…",
  "soundchange.docsAria": "Otevřít dokumentaci Lexurgy",
  "soundchange.docs": "Dokumentace",
  "soundchange.openDocsFailed": "Kartu Dokumentace Lexurgy se nepodařilo otevřít.",
  "soundchange.words": "Slova",
  "soundchange.fromRule": "Od pravidla",
  "soundchange.allRules": "Všechna pravidla",
  "soundchange.stopBefore": "Zastavit před",
  "soundchange.endOfFile": "Konec souboru",
  "soundchange.traceAppliedRules": "Trasovat použitá pravidla",
  "soundchange.checkingLexurgy": "Kontroluje se Lexurgy…",
  "soundchange.lexurgyReady": "Lexurgy připraveno",
  "soundchange.lexurgyReadyVersion": "Lexurgy připraveno · {version}",
  "soundchange.lexurgyNotFound": "Lexurgy nenalezeno",
  "soundchange.lexurgyUnavailable": "Lexurgy nedostupné",
  "soundchange.enterWordError": "Zadejte alespoň jedno slovo k otestování.",
  "soundchange.tooManyWordsError":
    "Příliš mnoho slov ({count}); testovací panel má limit {max}.",
  "soundchange.emptyFileError": "Soubor hláskových změn je prázdný.",
  "soundchange.lexurgyRequired": "Je vyžadováno Lexurgy",
  "soundchange.whatIsLexurgy": "Co je Lexurgy?",
  "soundchange.tableInput": "Vstup",
  "soundchange.tableOutput": "Výstup",
  "soundchange.tableTrace": "Trasování",
  "soundchange.showTraceForAria": "Zobrazit trasování pro {word}",
  "soundchange.noTraceCollected":
    "Pro toto spuštění nebylo zaznamenáno žádné trasování. Spusťte znovu se zapnutou volbou „Trasovat použitá pravidla“.",
  "soundchange.noRulesChanged": "Žádné pravidlo vybraná slova nezměnilo.",
  "soundchange.scrollTraceLeft": "Posunout trasování doleva",
  "soundchange.scrollTraceRight": "Posunout trasování doprava",
  "soundchange.traceTableAria":
    "Tabulka trasování; pro zobrazení dalších slov posouvejte do stran",
  "soundchange.traceTableTitle": "Pro zobrazení dalších slov posouvejte do stran",
  "soundchange.tableIteration": "Iterace",

  // Lexurgy docs & environment
  "lexurgy.setupHint":
    "Stáhněte a rozbalte oficiální CLI Lexurgy sami, poté nastavte cestu k Lexurgy v nastavení Langscape nebo přidejte lexurgy do PATH.",
  "lexurgy.docs.title": "Dokumentace Lexurgy",
  "lexurgy.docs.contents": "Obsah",
  "lexurgy.docs.jumpToSection": "Přejít na sekci",
  "lexurgy.docs.viewOnline": "Zobrazit online",
  "lexurgy.docs.loading": "Načítání dokumentace Lexurgy…",
  "lexurgy.docs.loadFailed":
    "Dokumentaci Lexurgy se nepodařilo načíst. Zkontrolujte připojení, zkuste to znovu nebo použijte „Zobrazit online“.",
  "lexurgy.docs.inputWords": "Vstupní slova",
  "lexurgy.docs.examplesUnavailable": "Ukázky nejsou na této kartě k dispozici. ",
  "lexurgy.docs.viewInteractiveOnline": "Zobrazit interaktivní ukázky online",
  "lexurgy.docs.noArticle": "Oficiální příručka nevrátila žádný článek.",
  "lexurgy.error.desktopOnly": "Lexurgy je dostupné pouze na počítači.",
  "lexurgy.error.javaNotFound":
    "Java nebyla nalezena. Lexurgy doporučuje Java 17 nebo novější. Nainstalujte JRE a poté nastavte jeho cestu v nastavení Langscape (nebo přidejte java do PATH).",
  "lexurgy.error.configuredPathUnusable":
    "Nastavená cesta k Lexurgy není použitelná: {path}",
  "lexurgy.error.notFound":
    "Lexurgy nebylo nalezeno. Stáhněte a rozbalte oficiální CLI zvlášť, nebo v nastavení Langscape uveďte cestu k existující instalaci.",
  "lexurgy.error.notInstalled": "Lexurgy není nainstalováno.",
  "lexurgy.error.notInstalledHint":
    "Lexurgy není nainstalováno. Stáhněte si ho zvlášť a poté nastavte jeho cestu v nastavení Langscape.",
  "lexurgy.error.serverStopped": "Server Lexurgy byl zastaven.",
  "lexurgy.error.startTimeout":
    "Lexurgy se nespustilo do {seconds} s. Zkontrolujte cesty k Java a Lexurgy v nastavení Langscape.",
  "lexurgy.error.responseTimeout":
    "Lexurgy neodpovědělo do {seconds} s. Proces byl restartován.",
  "lexurgy.error.unexpectedApplyResponse":
    "Lexurgy vrátilo neočekávanou odpověď na požadavek o použití pravidel.",
  "lexurgy.error.writeFailed": "Nepodařilo se zapsat do Lexurgy: {error}",
  "lexurgy.error.exitedUnexpectedly":
    "Proces Lexurgy byl neočekávaně ukončen ({reason}). Zkontrolujte, zda jsou Java a Lexurgy správně nainstalovány.",
  "lexurgy.error.unknownReason": "neznámý důvod",
  "lexurgy.error.commandNotFound":
    "Příkaz „{command}“ nebyl nalezen. Nainstalujte Lexurgy nebo nastavte cesty k Java/Lexurgy v nastavení.",
  "lexurgy.error.couldNotStart":
    "Lexurgy ({command}) se nepodařilo spustit: {error}",
  "lexurgy.error.unknownProtocolError": "Neznámá chyba Lexurgy",
  "lexurgy.install.onPath": "Lexurgy v PATH ({path})",
  "lexurgy.install.existing": "Existující Lexurgy",
  "lexurgy.install.existingVersion": "Existující Lexurgy {version}",
  "lexurgy.install.jar": "Soubor .jar Lexurgy ({path})",
  "lexurgy.install.executable": "Spustitelný soubor Lexurgy ({path})",

  // Recipes
  "recipe.title": "Recept hláskových změn",
  "recipe.subtitle":
    "Použijte seřazenou sadu hláskových změn na vybranou vlastnost poznámek se slovy.",
  "recipe.settingsAria": "Nastavení receptu",
  "recipe.section.inputTitle": "Vstup",
  "recipe.section.inputHint":
    "Vyberte složku a poté převeďte názvy poznámek nebo textovou vlastnost.",
  "recipe.inputFolder": "Vstupní složka",
  "recipe.chooseInputFolder": "Vybrat vstupní složku",
  "recipe.property": "Vlastnost",
  "recipe.section.changesTitle": "Hláskové změny",
  "recipe.section.changesHint":
    "Soubory se spouštějí shora dolů. V každém kroku lze přeskočit jednotlivá pravidla.",
  "recipe.addSoundChangesButton": "Přidat hláskové změny…",
  "recipe.addSoundChangesTitle": "Přidat hláskové změny",
  "recipe.section.outputTitle": "Výstup",
  "recipe.section.outputHint":
    "Zapisuje kopie odpovídajících poznámek do jiné složky. Každé spuštění nahradí výstupní poznámky se stejným názvem souboru.",
  "recipe.outputFolder": "Výstupní složka",
  "recipe.chooseOutputFolder": "Vybrat výstupní složku",
  "recipe.runButton": "Spustit recept",
  "recipe.recovery.title": "Tento recept se nepodařilo přečíst",
  "recipe.recovery.desc":
    "Soubory receptů používají JSON, nikoli YAML. Opravte zdrojový kód níže nebo ho vymažte a začněte znovu. Dokud nepoužijete čitelný zdroj, nic se neuloží.",
  "recipe.recovery.sourceAria": "Zdrojový kód receptu",
  "recipe.recovery.applySource": "Použít zdroj",
  "recipe.vaultRoot": "Kořen trezoru (/)",
  "recipe.chooseFolder": "Vybrat složku…",
  "recipe.folderAriaValue": "{label}: {path}",
  "recipe.searchFoldersOrNew": "Hledat složky nebo zadat novou cestu…",
  "recipe.searchFolders": "Hledat složky…",
  "recipe.searchLscFiles": "Hledat soubory .lsc…",
  "recipe.choosePropertyOption": "Vybrat název nebo vlastnost…",
  "recipe.noteTitleOption": "Název poznámky (název souboru)",
  "recipe.hint.titleTarget":
    "Změní název souboru každé kopie, nikoli její obsah.",
  "recipe.hint.findingProperties": "Vyhledávání textových vlastností…",
  "recipe.hint.propertyUnavailable":
    "Vlastnost „{property}“ není v této složce dostupná.",
  "recipe.hint.noPropertiesFound":
    "V poznámkách této složky nebyly nalezeny žádné neprázdné textové vlastnosti.",
  "recipe.hint.chooseInputForProperties":
    "Vyberte vstupní složku pro zobrazení jejích textových vlastností.",
  "recipe.hint.addLscToRun":
    "Pro spuštění receptu přidejte alespoň jeden soubor .lsc.",
  "recipe.moveChangeUp": "Posunout {path} (krok {step}) nahoru",
  "recipe.moveChangeDown": "Posunout {path} (krok {step}) dolů",
  "recipe.removeChange": "Odebrat {path} (krok {step})",
  "recipe.rulesSkipped": " · přeskočeno: {count}",
  "recipe.readingRules": "Načítání pravidel…",
  "recipe.uncheckRuleHint":
    "Zrušením zaškrtnutí pravidlo v tomto kroku přeskočíte.",
  "recipe.noNamedRules": "V tomto souboru nebyla nalezena žádná pojmenovaná pravidla.",
  "recipe.savedRulesMissing": "Uložená pravidla již nebyla nalezena: {rules}.",
  "recipe.clearMissingRules": "Vymazat chybějící pravidla",
  "recipe.blocker.chooseInput": "Vyberte vstupní složku.",
  "recipe.blocker.findingProperties": "Vyhledávání vlastností…",
  "recipe.blocker.couldNotReadProperties":
    "Vlastnosti ze vstupní složky se nepodařilo načíst.",
  "recipe.blocker.chooseProperty":
    "Vyberte název poznámky nebo textovou vlastnost.",
  "recipe.blocker.addChange": "Přidejte soubor hláskových změn.",
  "recipe.blocker.chooseOutput": "Vyberte výstupní složku.",
  "recipe.blocker.sameFolders":
    "Vyberte výstupní složku odlišnou od vstupní složky.",
  "recipe.status.running": "Spouštění receptu…",
  "recipe.status.waiting": "Čekání na předchozí spuštění…",
  "recipe.status.ready": "Připraveno ke spuštění.",
  "recipe.result.wroteOne": "Zapsána 1 poznámka.",
  "recipe.result.wroteMany": "Zapsáno poznámek: {count}.",
  "recipe.result.wroteOneWithSkipped": "Zapsána 1 poznámka · přeskočeno: {skipped}.",
  "recipe.result.wroteManyWithSkipped":
    "Zapsáno poznámek: {count} · přeskočeno: {skipped}.",
  "recipe.error.noLscFiles": "V trezoru nebyly nalezeny žádné soubory .lsc.",
  "recipe.error.lscNotFound": "Tento soubor hláskových změn nebyl nalezen.",
  "recipe.error.chooseFolders":
    "Před spuštěním receptu vyberte vstupní a výstupní složku.",
  "recipe.error.chooseProperty":
    "Před spuštěním receptu vyberte název poznámky nebo textovou vlastnost ve frontmatteru.",
  "recipe.error.addChange": "Před spuštěním receptu přidejte soubor hláskových změn.",
  "recipe.error.differentFolders":
    "Vstupní a výstupní složka receptu se musí lišit.",
  "recipe.error.lscMissing": "Soubor hláskových změn (.lsc) nebyl nalezen.",
  "recipe.error.lexurgyResultCount":
    "Lexurgy nevrátilo jeden textový výsledek pro každou ze vstupních položek ({count}).",
  "recipe.error.inputFolderMissing": "Vstupní složka „{path}“ neexistuje.",
  "recipe.error.invalidVaultPath": "Neplatná cesta v trezoru: „{path}“.",
  "recipe.error.outputFolderOccupied":
    "Cesta výstupní složky „{path}“ je obsazena souborem.",
  "recipe.error.duplicateOutput":
    "Více než jedna vstupní poznámka by vytvořila „{path}“.",
  "recipe.error.outputNotOrdinaryFile":
    "Výstupní cesta „{path}“ není běžný soubor; recept ji nenahradí.",
  "recipe.error.outputNotWritableNote":
    "Výstupní cesta „{path}“ již existuje, ale není zapisovatelnou poznámkou Markdown.",
  "recipe.error.invalidTitleEmpty":
    "Neplatný název poznámky {title}: je prázdný nebo obsahuje jen bílé znaky.",
  "recipe.error.invalidTitleDot":
    "Neplatný název poznámky {title}: začíná tečkou, kterou Obsidian považuje za skrytý soubor.",
  "recipe.error.invalidTitleIllegalChar":
    "Neplatný název poznámky {title}: obsahuje znak nepovolený v názvech souborů.",
  "recipe.error.invalidTitleReserved":
    "Neplatný název poznámky {title}: jedná se o vyhrazený název zařízení.",
  "recipe.error.invalidTitleTooLong":
    "Neplatný název poznámky {title}: název souboru přesahuje 255 bajtů.",
  "recipe.error.yamlLocateFailed":
    "Vybranou hodnotu YAML se nepodařilo najít.",
  "recipe.error.yamlAnchorReferenced":
    "Vybraná hodnota YAML je kotva používaná na jiném místě poznámky.",
  "recipe.error.yamlReplaceFailed":
    "Vybraný text YAML se nepodařilo bezpečně nahradit.",
  "recipe.error.folderIsLink":
    "Složka „{path}“ je odkaz. Vyberte místo toho její původní umístění.",
  "recipe.error.folderOccupied": "Cesta složky „{path}“ je obsazena souborem.",
  "recipe.error.folderNestedVault":
    "Složka „{path}“ patří do jiného trezoru Obsidian.",
  "recipe.error.disabledRuleNotFound":
    "Vypnuté pravidlo „{name}“ nebylo nalezeno.",
  "recipe.error.ambiguousRuleBody":
    "Nelze určit tělo pravidla „{name}“ na řádku {line}.",
  "recipe.error.invalidJson": "Neplatný JSON receptu: {error}",
  "recipe.error.expectedObject": "Neplatný recept: očekával se objekt JSON.",
  "recipe.error.invalidTarget":
    'Neplatný recept: pokud je target nastaveno, musí mít hodnotu "title".',
  "recipe.error.invalidFolders":
    'Neplatný recept: inputFolder a outputFolder musí být cesty ("/" pro kořen trezoru) nebo null.',
  "recipe.error.invalidProperty": "Neplatný recept: property musí být text.",
  "recipe.error.invalidChanges": "Neplatný recept: changes musí být pole.",
  "recipe.error.invalidChangeItem":
    "Neplatný recept: krok {index} vyžaduje cestu k souboru a pole disabledRules s názvy pravidel.",

  // Starter vault / demo
  "demo.noticeDesktop":
    "Startovací trezor Langscape byl vytvořen. Otevřete Demo.recipe a klikněte na „Spustit recept“.",
  "demo.noticeMobile":
    "Startovací trezor Langscape byl vytvořen. Vyzkoušejte ukázkové poznámky s písmy a syntaktickými stromy.",
  "demo.tree.heading": "Syntaktické stromy",
  "demo.tree.intro": "Strom zabírá vlastní řádek Markdown:",
  "demo.tree.desktopTip":
    "Písma se vykreslují uvnitř popisků uzlů. Najetím na uzel zobrazíte tlačítka pro přidání a smazání, kliknutím na popisek jej přejmenujete, přetažením uzlu přesunete jeho podstrom a přepínačem vpravo nahoře strom zarovnáte.",
  "demo.tree.mobileTip":
    "Písma se vykreslují uvnitř popisků uzlů. Chcete-li zobrazit vykreslený strom, přepněte na Zobrazení čtení.",
  "demo.font.heading": "Vlastní písmové systémy",
  "demo.font.intro1":
    "Langscape načte jakýkoli soubor `.ttf`, `.otf`, `.woff` nebo `.woff2` v trezoru a přiřadí mu rodinu CSS.",
  "demo.font.intro2":
    "Použijte níže uvedenou řádkovou syntaxi v Živém náhledu nebo Zobrazení čtení:",
  "demo.font.rendersAs":
    "`{Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}` se vykreslí jako {Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}.",
  "demo.font.frontmatterIntro":
    "Chcete-li nastavit písmo pro celou poznámku, použijte frontmatter:",
  "demo.font.commandTip":
    "Vyzkoušejte příkaz **Langscape: {command}**, kterým písmo vyberete vizuálně.",
  "demo.readme.heading": "Ukázka Langscape",
  "demo.readme.intro":
    "Tato složka byla vytvořena příkazem **Langscape: {command}**.",
  "demo.readme.recipeItem":
    "- `Recipes/Demo.recipe` — aplikuje změny Lexurgy na vlastnost `word`.",
  "demo.readme.protoItem":
    "- `Words/Proto` — jedna poznámka na každé praslovo s položkou `word:` ve frontmatteru.",
  "demo.readme.changesItem": "- `Changes/Demo.lsc` — hláskové změny Lexurgy.",
  "demo.readme.fontFileItem":
    "- `Fonts/NotoSansGothic-Regular.ttf` — písmo pod licencí OFL použité v ukázce písem.",
  "demo.readme.fontDemoItem":
    "- `Notes/Font demo.md` — řádkové ukázky `{nickname: text}`.",
  "demo.readme.treeDemoItem":
    "- `Notes/Tree demo.md` — syntaktický strom s písmem uvnitř popisku uzlu.",
  "demo.readme.runTip":
    "Otevřete recept a klikněte na **{runButton}**. Kopie se objeví v `Words/Modern`; původní poznámky s praslovy zůstanou nedotčeny.",
  "demo.readme.installTip":
    "Nainstalujte si oficiální CLI Lexurgy zvlášť a poté ho přidejte do PATH nebo nastavte v nastavení Langscape.",
  "demo.proto.apaDesc": "Rekonstruovaný pratvar použitý v ukázkovém receptu.",
};
