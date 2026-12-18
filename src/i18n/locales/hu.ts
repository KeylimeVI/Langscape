import type { TranslationCatalog } from "../types";

export const hu: TranslationCatalog = {
  // Common
  "common.cancel": "Mégse",
  "common.ok": "OK",
  "common.continue": "Folytatás",
  "common.save": "Mentés",
  "common.delete": "Törlés",
  "common.remove": "Eltávolítás",
  "common.insert": "Beszúrás",
  "common.search": "Keresés",
  "common.settings": "Beállítások",
  "common.advanced": "Speciális",
  "common.retry": "Újra",
  "common.back": "Vissza",
  "common.checking": "Ellenőrzés…",
  "common.notFound": "nem található",

  // Commands
  "commands.insertFontSpan": "Egyéni betűtípusú szöveg beszúrása",
  "commands.insertSyntaxTree": "Szintaxisfa beszúrása",
  "commands.mergeTableCells": "Táblázatcellák egyesítése",
  "commands.splitTableCell": "Egyesített táblázatcella felosztása",
  "commands.rescanFonts": "Széf betűtípusainak újrakeresése",
  "commands.createStarterVault": "Kezdő széf létrehozása",
  "commands.openSettings": "Beállítások megnyitása",
  "commands.createSoundChangeFile": "Hangváltozás-fájl létrehozása",
  "commands.createRecipe": "Recept létrehozása",

  // Context menus
  "menus.syntaxTree": "Szintaxisfa",
  "menus.newLexurgyFile": "Új Lexurgy-fájl",
  "menus.newRecipe": "Új recept",
  "menus.mergeCells": "Cellák egyesítése",
  "menus.splitCells": "Cellák felosztása",

  // Notices & desktop defaults
  "notices.openMarkdownForFont":
    "Nyisson meg egy Markdown-jegyzetet az egyéni betűtípusú szöveg beszúrásához.",
  "notices.noFontsLoaded":
    "Nincs betöltött betűtípus. Helyezzen el egy betűtípus-fájlt bárhol a széfben.",
  "notices.openMarkdownForTree":
    "Nyisson meg egy Markdown-jegyzetet a szintaxisfa beszúrásához.",
  "notices.loadedFontsOne": "A Langscape 1 betűtípust töltött be.",
  "notices.loadedFontsMany": "A Langscape {count} betűtípust töltött be.",
  "notices.createStarterVaultFailed":
    "Nem sikerült létrehozni a kezdő széfet: {error}",
  "notices.createFileFailed": "Nem sikerült .{extension} fájlt létrehozni: {error}",
  "desktop.defaultSoundChangeFileName": "Hangváltozások",
  "desktop.defaultRecipeFileName": "Recept",

  // Settings
  "settings.fonts.heading": "Betűtípusok",
  "settings.fonts.vaultFontsName": "Széf betűtípusai",
  "settings.fonts.vaultFontsDesc":
    "A rendszer a széf teljes területén megkeresi a betűtípusokat. Állítson be rövid nevet, hogy a jegyzetekben a {nickname: text} formát használhassa.",
  "settings.fonts.rescan": "Újrakeresés",
  "settings.fonts.discoveredName": "Felismert betűtípusok",
  "settings.fonts.loadedOne": "1 betűtípus betöltve.",
  "settings.fonts.loadedMany": "{count} betűtípus betöltve.",
  "settings.fonts.empty":
    "Nem találhatók betűtípusok. Helyezzen el egy .ttf/.otf/.woff/.woff2 fájlt bárhol a széfben, majd kattintson az „Újrakeresés” gombra.",
  "settings.fonts.sourceVault": "széf",
  "settings.fonts.sourceWeb": "web",
  "settings.fonts.loadError": "Nem sikerült betölteni a betűtípust: {error}",
  "settings.fonts.setNicknameAria": "Betűtípus rövid nevének beállítása",
  "settings.fonts.moreOptionsAria": "További beállítások: {name}",
  "settings.fonts.disableHeaderBold": "Félkövér tiltása a címsorokban",
  "settings.fonts.deleteFontAria": "Betűtípus törlése",
  "settings.fonts.removeFontAria": "Betűtípus eltávolítása",
  "settings.fonts.nicknameModalTitle": "Betűtípus rövid neve",
  "settings.fonts.nicknameModalDesc":
    "Rövid kód a {nickname: text} szintaxishoz. Használjon betűket, számokat, aláhúzásokat vagy kötőjeleket; hagyja üresen a betűtípus nevének használatához.",
  "settings.fonts.nicknameInvalid":
    "A rövid nevek csak betűket, számokat, aláhúzásokat és kötőjeleket tartalmazhatnak.",
  "settings.fonts.nicknameInUse": "Ez a rövid név már használatban van.",
  "settings.fonts.deleteConfirmTitle": "„{name}” törlése?",
  "settings.fonts.removeConfirmTitle": "„{name}” eltávolítása?",
  "settings.fonts.deleteConfirmBody":
    "Ez áthelyezi a kukába a következő fájlt: „{path}”.",
  "settings.fonts.removeConfirmBody":
    "Ez eltávolítja a betűtípus bejegyzését a Langscape beállításaiból.",
  "settings.fonts.deletedNotice": "„{name}” törölve.",
  "settings.fonts.removedNotice": "„{name}” eltávolítva.",
  "settings.fonts.deleteFailedNotice": "Nem sikerült törölni a betűtípust: {error}",
  "settings.lexurgy.heading": "Lexurgy",
  "settings.lexurgy.statusName": "Lexurgy állapota",
  "settings.lexurgy.openReleases": "Hivatalos Lexurgy kiadások megnyitása",
  "settings.lexurgy.testButton": "Tesztelés",
  "settings.lexurgy.testSuccess": "A Lexurgy működik ({version}).",
  "settings.lexurgy.testFailed": "A Lexurgy tesztje sikertelen: {error}",
  "settings.lexurgy.javaPathName": "Java elérési út",
  "settings.lexurgy.javaPathDesc":
    "Ha üres, a rendszer a JAVA_HOME változót vagy a PATH-ban lévő java programot használja.",
  "settings.lexurgy.lexurgyPathName": "Lexurgy elérési út",
  "settings.lexurgy.lexurgyPathDesc": "Telepítési mappa, bin szkript vagy .jar.",
  "settings.lexurgy.thirdPartyName": "Harmadik féltől származó szoftver",
  "settings.lexurgy.thirdPartyDesc":
    "A Lexurgy egy különálló, GPL-3.0 licencű program, és nem része a Langscape csomagnak.",
  "settings.lexurgy.desktopOnly":
    "A Lexurgy és a hangváltozás-receptek csak asztali környezetben érhetők el.",
  "settings.lexurgy.getJava": "Java letöltése",

  // Fonts
  "fonts.picker.title": "Egyéni betűtípusú szöveg beszúrása",
  "fonts.picker.desc":
    "Válasszon betűtípust a széfből. A beszúrt jelölés működik az Élő előnézetben, az Olvasási nézetben és az exportált HTML-ben is.",
  "fonts.picker.filterPlaceholder": "Betűtípusok szűrése…",
  "fonts.picker.noMatches": "Nincs a keresésnek megfelelő betűtípus.",
  "fonts.picker.empty":
    "Még nem találhatók betűtípusok. Helyezzen el egy .ttf/.otf/.woff/.woff2 fájlt bárhol a széfben.",
  "fonts.picker.vaultFont": "széf betűtípusa",
  "fonts.picker.webFont": "webes betűtípus",
  "fonts.render.editPlaceholderTitle": "{name} szöveg szerkesztése",
  "fonts.render.typeToPreview": "Írjon az előnézethez…",
  "fonts.manager.fileNotFound": "Az egyéni betűtípus fájlja nem található: {path}",
  "fonts.manager.couldNotRead": "Nem sikerült beolvasni a fájlt ({path}): {error}",
  "fonts.manager.sourceUnreadable": "A betűtípus forrása nem olvasható be.",
  "fonts.manager.unknownError": "Ismeretlen betűtípus-hiba",

  // Path picker
  "pathPicker.noMatches": "Nincs találat",
  "pathPicker.create": "„{path}” létrehozása",

  // Syntax trees
  "tree.addChildNode": "Gyermek csomópont hozzáadása",
  "tree.addSubtext": "Alszöveg hozzáadása",
  "tree.editSubtext": "Alszöveg szerkesztése",
  "tree.addNodeSubtextAria": "Csomópont alszövegének hozzáadása",
  "tree.editNodeSubtextAria": "Csomópont alszövegének szerkesztése",
  "tree.subtextPlaceholder": "jellemző",
  "tree.deleteNode": "Csomópont törlése",
  "tree.deleteTree": "Fa törlése",
  "tree.alignLeft": "Fa balra igazítása",
  "tree.alignCenter": "Fa középre igazítása",
  "tree.confirmDeleteTitle": "Részfa törlése?",
  "tree.thisNode": "ez a csomópont",
  "tree.confirmDeleteBodyOne": "„{label}” és 1 leszármazottjának törlése?",
  "tree.confirmDeleteBodyMany": "„{label}” és {count} leszármazottjának törlése?",
  "tree.drag.hint": "Ejtse egy címkére vagy egy oldalsó jelölőre",
  "tree.drag.child": "Hozzáadás utolsó gyermekként",
  "tree.drag.before": "Beszúrás elé",
  "tree.drag.after": "Beszúrás mögé",

  // Tables
  "table.error.cursorNotInTable":
    "Először helyezze a kurzort egy Markdown-táblázatba.",
  "table.error.selectionOutsideTable":
    "A kijelölésnek egyetlen Markdown-táblázaton belül kell maradnia.",
  "table.error.selectAtLeastTwo":
    "Jelöljön ki legalább két cellát az egyesítéshez.",
  "table.error.notMerged": "Ez a cella nincs egyesítve.",
  "table.error.noCellLeft": "Balra nincs cella.",
  "table.error.noCellRight": "Jobbra nincs cella.",
  "table.error.noCellUp": "Fölötte nincs cella.",
  "table.error.noCellDown": "Alatta nincs cella.",

  // Sound changes & test bench
  "soundchange.viewTitle": "Hangváltozások",
  "soundchange.notChecked": "Nincs ellenőrizve",
  "soundchange.resizerAria": "Tesztpad átméretezése",
  "soundchange.resizerTitle":
    "Húzza a tesztpad átméretezéséhez · dupla kattintás a visszaállításhoz",
  "soundchange.compiles": "Fordítható",
  "soundchange.validLexurgy": "Érvényes Lexurgy-fájl",
  "soundchange.errorStatus": "Hiba",
  "soundchange.errorStatusLine": "Hiba · {line}. sor",
  "soundchange.invalidFile": "Érvénytelen Lexurgy-fájl",
  "soundchange.lineLabel": "{line}. sor",
  "soundchange.lineError": "{line}. sor: {message}",
  "soundchange.clickToJumpError": "Kattintson a hibához ugráshoz",
  "soundchange.testBench": "Tesztpad",
  "soundchange.runAria": "Hangváltozások alkalmazása a tesztszavakra",
  "soundchange.run": "Futtatás",
  "soundchange.running": "Futás…",
  "soundchange.docsAria": "Lexurgy dokumentáció megnyitása",
  "soundchange.docs": "Dokumentáció",
  "soundchange.openDocsFailed":
    "Nem sikerült megnyitni a „Lexurgy dokumentáció” lapot.",
  "soundchange.words": "Szavak",
  "soundchange.fromRule": "Kezdő szabály",
  "soundchange.allRules": "Minden szabály",
  "soundchange.stopBefore": "Megállás előtte",
  "soundchange.endOfFile": "Fájl vége",
  "soundchange.traceAppliedRules": "Alkalmazott szabályok nyomkövetése",
  "soundchange.checkingLexurgy": "Lexurgy ellenőrzése…",
  "soundchange.lexurgyReady": "A Lexurgy készen áll",
  "soundchange.lexurgyReadyVersion": "A Lexurgy készen áll · {version}",
  "soundchange.lexurgyNotFound": "A Lexurgy nem található",
  "soundchange.lexurgyUnavailable": "A Lexurgy nem érhető el",
  "soundchange.enterWordError": "Adjon meg legalább egy tesztelendő szót.",
  "soundchange.tooManyWordsError":
    "Túl sok szó ({count}); a tesztpad legfeljebb {max} szót támogat.",
  "soundchange.emptyFileError": "A hangváltozás-fájl üres.",
  "soundchange.lexurgyRequired": "Lexurgy szükséges",
  "soundchange.whatIsLexurgy": "Mi az a Lexurgy?",
  "soundchange.tableInput": "Bemenet",
  "soundchange.tableOutput": "Kimenet",
  "soundchange.tableTrace": "Nyomkövetés",
  "soundchange.showTraceForAria": "Nyomkövetés megjelenítése ehhez: {word}",
  "soundchange.noTraceCollected":
    "Ehhez a futtatáshoz nem készült nyomkövetés. Futtassa újra az „Alkalmazott szabályok nyomkövetése” beállítással.",
  "soundchange.noRulesChanged":
    "Egyetlen szabály sem módosította a kiválasztott szavakat.",
  "soundchange.scrollTraceLeft": "Nyomkövetés görgetése balra",
  "soundchange.scrollTraceRight": "Nyomkövetés görgetése jobbra",
  "soundchange.traceTableAria":
    "Nyomkövetési táblázat; görgessen oldalra további szavak megtekintéséhez",
  "soundchange.traceTableTitle":
    "Görgessen oldalra további szavak megtekintéséhez",
  "soundchange.tableIteration": "Iteráció",

  // Lexurgy docs & environment
  "lexurgy.setupHint":
    "Töltse le és csomagolja ki önállóan a hivatalos Lexurgy CLI-t, majd adja meg a Lexurgy elérési útját a Langscape beállításaiban, vagy adja hozzá a lexurgy parancsot a PATH-hoz.",
  "lexurgy.docs.title": "Lexurgy dokumentáció",
  "lexurgy.docs.contents": "Tartalom",
  "lexurgy.docs.jumpToSection": "Ugrás szakaszhoz",
  "lexurgy.docs.viewOnline": "Megtekintés online",
  "lexurgy.docs.loading": "Lexurgy dokumentáció betöltése…",
  "lexurgy.docs.loadFailed":
    "Nem sikerült betölteni a Lexurgy dokumentációt. Ellenőrizze a kapcsolatot, próbálja újra, vagy használja a „Megtekintés online” gombot.",
  "lexurgy.docs.inputWords": "Bemeneti szavak",
  "lexurgy.docs.examplesUnavailable": "A példák ezen a lapon nem érhetők el. ",
  "lexurgy.docs.viewInteractiveOnline": "Interaktív példák megtekintése online",
  "lexurgy.docs.noArticle": "A hivatalos kézikönyv nem adott vissza cikket.",
  "lexurgy.error.desktopOnly": "A Lexurgy csak asztali környezetben érhető el.",
  "lexurgy.error.javaNotFound":
    "A Java nem található. A Lexurgy a Java 17 vagy újabb verziót ajánlja. Telepítsen egy JRE-t, majd állítsa be az elérési útját a Langscape beállításaiban (vagy adja hozzá a java parancsot a PATH-hoz).",
  "lexurgy.error.configuredPathUnusable":
    "A beállított Lexurgy elérési út nem használható: {path}",
  "lexurgy.error.notFound":
    "A Lexurgy nem található. Töltse le és csomagolja ki külön a hivatalos CLI-t, vagy adjon meg egy meglévő telepítést a Langscape beállításaiban.",
  "lexurgy.error.notInstalled": "A Lexurgy nincs telepítve.",
  "lexurgy.error.notInstalledHint":
    "A Lexurgy nincs telepítve. Töltse le külön, majd adja meg az elérési útját a Langscape beállításaiban.",
  "lexurgy.error.serverStopped": "A Lexurgy szerver leállt.",
  "lexurgy.error.startTimeout":
    "A Lexurgy nem indult el {seconds} másodpercen belül. Ellenőrizze a Java és a Lexurgy elérési útját a Langscape beállításaiban.",
  "lexurgy.error.responseTimeout":
    "A Lexurgy nem válaszolt {seconds} másodpercen belül. A folyamat újraindult.",
  "lexurgy.error.unexpectedApplyResponse":
    "A Lexurgy váratlan választ adott az alkalmazási kérésre.",
  "lexurgy.error.writeFailed": "Nem sikerült írni a Lexurgy felé: {error}",
  "lexurgy.error.exitedUnexpectedly":
    "A Lexurgy folyamata váratlanul leállt ({reason}). Ellenőrizze, hogy a Java és a Lexurgy megfelelően van-e telepítve.",
  "lexurgy.error.unknownReason": "ismeretlen ok",
  "lexurgy.error.commandNotFound":
    "Nem található a következő parancs: „{command}”. Telepítse a Lexurgy programot, vagy állítsa be a Java/Lexurgy elérési útját a beállításokban.",
  "lexurgy.error.couldNotStart":
    "Nem sikerült elindítani a Lexurgy programot ({command}): {error}",
  "lexurgy.error.unknownProtocolError": "Ismeretlen Lexurgy-hiba",
  "lexurgy.install.onPath": "Lexurgy a PATH-ban ({path})",
  "lexurgy.install.existing": "Meglévő Lexurgy",
  "lexurgy.install.existingVersion": "Meglévő Lexurgy {version}",
  "lexurgy.install.jar": "Lexurgy .jar ({path})",
  "lexurgy.install.executable": "Lexurgy futtatható fájl ({path})",

  // Recipes
  "recipe.title": "Hangváltozás-recept",
  "recipe.subtitle":
    "Alkalmazzon rendezett hangváltozás-sorozatot szójegyzetei egy tulajdonságára.",
  "recipe.settingsAria": "Recept beállításai",
  "recipe.section.inputTitle": "Bemenet",
  "recipe.section.inputHint":
    "Válasszon egy mappát, majd alakítsa át a jegyzetcímeket vagy egy szöveges tulajdonságot.",
  "recipe.inputFolder": "Bemeneti mappa",
  "recipe.chooseInputFolder": "Bemeneti mappa kiválasztása",
  "recipe.property": "Tulajdonság",
  "recipe.section.changesTitle": "Hangváltozások",
  "recipe.section.changesHint":
    "A fájlok fentről lefelé futnak. Minden lépésben kihagyhatók egyes szabályok.",
  "recipe.addSoundChangesButton": "Hangváltozások hozzáadása…",
  "recipe.addSoundChangesTitle": "Hangváltozások hozzáadása",
  "recipe.section.outputTitle": "Kimenet",
  "recipe.section.outputHint":
    "A megfelelő jegyzetek másolatait külön mappába írja. Minden futtatás felülírja az azonos nevű kimeneti jegyzeteket.",
  "recipe.outputFolder": "Kimeneti mappa",
  "recipe.chooseOutputFolder": "Kimeneti mappa kiválasztása",
  "recipe.runButton": "Recept futtatása",
  "recipe.recovery.title": "Ez a recept nem olvasható be",
  "recipe.recovery.desc":
    "A receptfájlok JSON formátumúak, nem YAML. Javítsa ki az alábbi forrást, vagy törölje az újrakezdéshez. Semmi nem mentődik el, amíg nem alkalmaz olvasható forrást.",
  "recipe.recovery.sourceAria": "Recept forrása",
  "recipe.recovery.applySource": "Forrás alkalmazása",
  "recipe.vaultRoot": "Széf gyökérkönyvtára (/)",
  "recipe.chooseFolder": "Mappa kiválasztása…",
  "recipe.folderAriaValue": "{label}: {path}",
  "recipe.searchFoldersOrNew": "Mappák keresése vagy új elérési út megadása…",
  "recipe.searchFolders": "Mappák keresése…",
  "recipe.searchLscFiles": ".lsc fájlok keresése…",
  "recipe.choosePropertyOption": "Cím vagy tulajdonság kiválasztása…",
  "recipe.noteTitleOption": "Jegyzetcím (fájlnév)",
  "recipe.hint.titleTarget":
    "Minden másolat fájlnevét módosítja, nem a tartalmát.",
  "recipe.hint.findingProperties": "Szöveges tulajdonságok keresése…",
  "recipe.hint.propertyUnavailable": "„{property}” nem érhető el ebben a mappában.",
  "recipe.hint.noPropertiesFound":
    "Nem találhatók nem üres szöveges tulajdonságok ennek a mappának a jegyzeteiben.",
  "recipe.hint.chooseInputForProperties":
    "Válasszon bemeneti mappát a szöveges tulajdonságok megtekintéséhez.",
  "recipe.hint.addLscToRun":
    "Adjon hozzá legalább egy .lsc fájlt a recept futtatásához.",
  "recipe.moveChangeUp": "{path} ({step}. lépés) mozgatása feljebb",
  "recipe.moveChangeDown": "{path} ({step}. lépés) mozgatása lejjebb",
  "recipe.removeChange": "{path} ({step}. lépés) eltávolítása",
  "recipe.rulesSkipped": " · {count} kihagyva",
  "recipe.readingRules": "Szabályok beolvasása…",
  "recipe.uncheckRuleHint":
    "Törölje a jelölést egy szabály kihagyásához ebben a lépésben.",
  "recipe.noNamedRules": "Nem találhatók elnevezett szabályok ebben a fájlban.",
  "recipe.savedRulesMissing": "A mentett szabályok már nem találhatók: {rules}.",
  "recipe.clearMissingRules": "Hiányzó szabályok törlése",
  "recipe.blocker.chooseInput": "Válasszon bemeneti mappát.",
  "recipe.blocker.findingProperties": "Tulajdonságok keresése…",
  "recipe.blocker.couldNotReadProperties":
    "Nem sikerült beolvasni a bemeneti mappa tulajdonságait.",
  "recipe.blocker.chooseProperty":
    "Válassza ki a jegyzetcímet vagy egy szöveges tulajdonságot.",
  "recipe.blocker.addChange": "Adjon hozzá egy hangváltozás-fájlt.",
  "recipe.blocker.chooseOutput": "Válasszon kimeneti mappát.",
  "recipe.blocker.sameFolders":
    "Válasszon a bemeneti mappától eltérő kimeneti mappát.",
  "recipe.status.running": "Recept futtatása…",
  "recipe.status.waiting": "Várakozás az előző futtatásra…",
  "recipe.status.ready": "Futtatásra kész.",
  "recipe.result.wroteOne": "1 jegyzet kiírva.",
  "recipe.result.wroteMany": "{count} jegyzet kiírva.",
  "recipe.result.wroteOneWithSkipped": "1 jegyzet kiírva · {skipped} kihagyva.",
  "recipe.result.wroteManyWithSkipped":
    "{count} jegyzet kiírva · {skipped} kihagyva.",
  "recipe.error.noLscFiles": "Nem találhatók .lsc fájlok a széfben.",
  "recipe.error.lscNotFound": "Ez a hangváltozás-fájl nem található.",
  "recipe.error.chooseFolders":
    "A recept futtatása előtt válasszon bemeneti és kimeneti mappát.",
  "recipe.error.chooseProperty":
    "A recept futtatása előtt válassza ki a jegyzetcímet vagy egy szöveges frontmatter tulajdonságot.",
  "recipe.error.addChange":
    "A recept futtatása előtt adjon hozzá egy hangváltozás-fájlt.",
  "recipe.error.differentFolders":
    "A recept bemeneti és kimeneti mappájának különböznie kell.",
  "recipe.error.lscMissing": "A hangváltozás-fájl (.lsc) nem található.",
  "recipe.error.lexurgyResultCount":
    "A Lexurgy nem adott vissza egy-egy szöveges eredményt minden bemenetre ({count}).",
  "recipe.error.inputFolderMissing":
    "A megadott bemeneti mappa nem létezik: „{path}”.",
  "recipe.error.invalidVaultPath": "Érvénytelen széfbeli elérési út: „{path}”.",
  "recipe.error.outputFolderOccupied":
    "A kimeneti mappa elérési útját egy fájl foglalja el: „{path}”.",
  "recipe.error.duplicateOutput":
    "Több bemeneti jegyzet is létrehozná ezt a kimenetet: „{path}”.",
  "recipe.error.outputNotOrdinaryFile":
    "Ez a kimeneti elérési út nem közönséges fájl („{path}”); a recept nem írja felül.",
  "recipe.error.outputNotWritableNote":
    "Ez a kimeneti elérési út már létezik, de nem írható Markdown-jegyzet: „{path}”.",
  "recipe.error.invalidTitleEmpty":
    "Érvénytelen jegyzetcím {title}: üres vagy csak szóközöket tartalmaz.",
  "recipe.error.invalidTitleDot":
    "Érvénytelen jegyzetcím {title}: ponttal kezdődik, amelyet az Obsidian rejtett fájlként kezel.",
  "recipe.error.invalidTitleIllegalChar":
    "Érvénytelen jegyzetcím {title}: fájlnevekben nem megengedett karaktert tartalmaz.",
  "recipe.error.invalidTitleReserved":
    "Érvénytelen jegyzetcím {title}: fenntartott eszköznév.",
  "recipe.error.invalidTitleTooLong":
    "Érvénytelen jegyzetcím {title}: a fájlnév meghaladja a 255 bájtot.",
  "recipe.error.yamlLocateFailed":
    "Nem sikerült megtalálni a kiválasztott YAML értéket.",
  "recipe.error.yamlAnchorReferenced":
    "A kiválasztott YAML érték egy olyan horgony, amelyet a jegyzet máshol is használ.",
  "recipe.error.yamlReplaceFailed":
    "Nem sikerült biztonságosan lecserélni a kiválasztott YAML szöveget.",
  "recipe.error.folderIsLink":
    "Ez a mappa hivatkozás: „{path}”. Válassza inkább az eredeti helyét.",
  "recipe.error.folderOccupied":
    "Ezt a mappaútvonalat egy fájl foglalja el: „{path}”.",
  "recipe.error.folderNestedVault":
    "Ez a mappa egy másik Obsidian-széfhez tartozik: „{path}”.",
  "recipe.error.disabledRuleNotFound":
    "A letiltott „{name}” szabály nem található.",
  "recipe.error.ambiguousRuleBody":
    "Nem azonosítható „{name}” szabály törzse ({line}. sor).",
  "recipe.error.invalidJson": "Érvénytelen recept JSON: {error}",
  "recipe.error.expectedObject": "Érvénytelen recept: JSON objektum szükséges.",
  "recipe.error.invalidTarget":
    'Érvénytelen recept: ha a target meg van adva, értékének "title" szövegnek kell lennie.',
  "recipe.error.invalidFolders":
    'Érvénytelen recept: az inputFolder és az outputFolder értékének elérési útnak ("/" a széf gyökérkönyvtárához) vagy null értéknek kell lennie.',
  "recipe.error.invalidProperty":
    "Érvénytelen recept: a property értékének szövegnek kell lennie.",
  "recipe.error.invalidChanges":
    "Érvénytelen recept: a changes értékének tömbnek kell lennie.",
  "recipe.error.invalidChangeItem":
    "Érvénytelen recept: a módosítási lépéshez ({index}) fájlútvonal és szabályneveket tartalmazó disabledRules tömb szükséges.",

  // Starter vault / demo
  "demo.noticeDesktop":
    "Létrejött a Langscape kezdő széf. Nyissa meg a Demo.recipe fájlt, és kattintson a „Recept futtatása” gombra.",
  "demo.noticeMobile":
    "Létrejött a Langscape kezdő széf. Próbálja ki a betűtípus- és szintaxisfa-demójegyzeteket.",
  "demo.tree.heading": "Szintaxisfák",
  "demo.tree.intro": "A fa külön Markdown-sorban áll:",
  "demo.tree.desktopTip":
    "A betűtípusok a csomópontok címkéin belül is megjelennek. Vigye az egérmutatót egy csomópont fölé a hozzáadási és törlési vezérlőkhöz, kattintson egy címkére az átnevezéshez, húzzon egy csomópontot a részfája áthelyezéséhez, és használja a jobb felső kapcsolót a fa igazításához.",
  "demo.tree.mobileTip":
    "A betűtípusok a csomópontok címkéin belül is megjelennek. A megjelenített fa megtekintéséhez váltson Olvasási nézetre.",
  "demo.font.heading": "Egyéni írásrendszerek",
  "demo.font.intro1":
    "A Langscape minden `.ttf`, `.otf`, `.woff` vagy `.woff2` fájlt betölt a széfből, és CSS betűcsaládot rendel hozzá.",
  "demo.font.intro2":
    "Használja az alábbi soron belüli szintaxist Élő előnézetben vagy Olvasási nézetben:",
  "demo.font.rendersAs":
    "A `{Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}` így jelenik meg: {Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}.",
  "demo.font.frontmatterIntro":
    "Ha egy teljes jegyzethez szeretne betűtípust beállítani, használjon frontmattert:",
  "demo.font.commandTip":
    "Próbálja ki a **Langscape: {command}** parancsot a betűtípus vizuális kiválasztásához.",
  "demo.readme.heading": "Langscape demó",
  "demo.readme.intro":
    "Ezt a mappát a **Langscape: {command}** parancs hozta létre.",
  "demo.readme.recipeItem":
    "- `Recipes/Demo.recipe` — Lexurgy-változásokat alkalmaz a `word` tulajdonságra.",
  "demo.readme.protoItem":
    "- `Words/Proto` — egy jegyzet alapnyelvi szavanként, `word:` frontmatterrel.",
  "demo.readme.changesItem": "- `Changes/Demo.lsc` — Lexurgy hangváltozások.",
  "demo.readme.fontFileItem":
    "- `Fonts/NotoSansGothic-Regular.ttf` — a betűtípus-demóban használt OFL betűtípus.",
  "demo.readme.fontDemoItem":
    "- `Notes/Font demo.md` — soron belüli `{nickname: text}` példák.",
  "demo.readme.treeDemoItem":
    "- `Notes/Tree demo.md` — szintaxisfa egy csomópont címkéjében lévő betűtípussal.",
  "demo.readme.runTip":
    "Nyissa meg a receptet, és kattintson a **{runButton}** gombra. A másolatok a `Words/Modern` mappában jelennek meg; az alapnyelvi jegyzetek érintetlenek maradnak.",
  "demo.readme.installTip":
    "Telepítse külön a hivatalos Lexurgy CLI-t, majd adja hozzá a PATH-hoz, vagy állítsa be a Langscape beállításaiban.",
  "demo.proto.apaDesc":
    "A demórecept által használt rekonstruált alapnyelvi alak.",
};
