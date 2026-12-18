import type { TranslationCatalog } from "../types";

export const sv: TranslationCatalog = {
  // Common
  "common.cancel": "Avbryt",
  "common.ok": "OK",
  "common.continue": "Fortsätt",
  "common.save": "Spara",
  "common.delete": "Radera",
  "common.remove": "Ta bort",
  "common.insert": "Infoga",
  "common.search": "Sök",
  "common.settings": "Inställningar",
  "common.advanced": "Avancerat",
  "common.retry": "Försök igen",
  "common.back": "Tillbaka",
  "common.checking": "Kontrollerar…",
  "common.notFound": "hittades inte",

  // Commands
  "commands.insertFontSpan": "Infoga text med anpassat typsnitt",
  "commands.insertSyntaxTree": "Infoga syntaxträd",
  "commands.mergeTableCells": "Sammanfoga tabellceller",
  "commands.splitTableCell": "Dela sammanfogad tabellcell",
  "commands.rescanFonts": "Sök igenom valvtypsnitt på nytt",
  "commands.createStarterVault": "Skapa startvalv",
  "commands.openSettings": "Öppna inställningar",
  "commands.createSoundChangeFile": "Skapa ljudförändringsfil",
  "commands.createRecipe": "Skapa recept",

  // Context menus
  "menus.syntaxTree": "Syntaxträd",
  "menus.newLexurgyFile": "Ny Lexurgy-fil",
  "menus.newRecipe": "Nytt recept",
  "menus.mergeCells": "Sammanfoga celler",
  "menus.splitCells": "Dela celler",

  // Notices & desktop defaults
  "notices.openMarkdownForFont":
    "Öppna en Markdown-anteckning för att infoga text med anpassat typsnitt.",
  "notices.noFontsLoaded":
    "Inga typsnitt har lästs in. Lägg en typsnittsfil var som helst i valvet.",
  "notices.openMarkdownForTree":
    "Öppna en Markdown-anteckning för att infoga ett syntaxträd.",
  "notices.loadedFontsOne": "Langscape läste in 1 typsnitt.",
  "notices.loadedFontsMany": "Langscape läste in {count} typsnitt.",
  "notices.createStarterVaultFailed": "Kunde inte skapa startvalvet: {error}",
  "notices.createFileFailed": "Kunde inte skapa .{extension}-filen: {error}",
  "desktop.defaultSoundChangeFileName": "Ljudförändringar",
  "desktop.defaultRecipeFileName": "Recept",

  // Settings
  "settings.fonts.heading": "Typsnitt",
  "settings.fonts.vaultFontsName": "Valvtypsnitt",
  "settings.fonts.vaultFontsDesc":
    "Typsnitt hittas överallt i valvet. Ange ett kort smeknamn för att använda {nickname: text} i anteckningar.",
  "settings.fonts.rescan": "Sök igen",
  "settings.fonts.discoveredName": "Hittade typsnitt",
  "settings.fonts.loadedOne": "1 typsnitt inläst.",
  "settings.fonts.loadedMany": "{count} typsnitt inlästa.",
  "settings.fonts.empty":
    "Inga typsnitt hittades. Lägg en .ttf/.otf/.woff/.woff2-fil var som helst i valvet och klicka på Sök igen.",
  "settings.fonts.sourceVault": "valv",
  "settings.fonts.sourceWeb": "webb",
  "settings.fonts.loadError": "Kunde inte läsa in typsnittet: {error}",
  "settings.fonts.setNicknameAria": "Ange smeknamn för typsnitt",
  "settings.fonts.moreOptionsAria": "Fler alternativ för {name}",
  "settings.fonts.disableHeaderBold": "Inaktivera fetstil i rubriker",
  "settings.fonts.deleteFontAria": "Radera typsnitt",
  "settings.fonts.removeFontAria": "Ta bort typsnitt",
  "settings.fonts.nicknameModalTitle": "Smeknamn för typsnitt",
  "settings.fonts.nicknameModalDesc":
    "En kort kod för {nickname: text}. Använd bokstäver, siffror, understreck eller bindestreck; lämna tomt för att använda typsnittets namn.",
  "settings.fonts.nicknameInvalid":
    "Smeknamn får bara innehålla bokstäver, siffror, understreck och bindestreck.",
  "settings.fonts.nicknameInUse": "Det smeknamnet används redan för ett typsnitt.",
  "settings.fonts.deleteConfirmTitle": "Radera ”{name}”?",
  "settings.fonts.removeConfirmTitle": "Ta bort ”{name}”?",
  "settings.fonts.deleteConfirmBody": "Detta flyttar ”{path}” till papperskorgen.",
  "settings.fonts.removeConfirmBody":
    "Detta tar bort typsnittsposten från Langscapes inställningar.",
  "settings.fonts.deletedNotice": "Raderade ”{name}”.",
  "settings.fonts.removedNotice": "Tog bort ”{name}”.",
  "settings.fonts.deleteFailedNotice": "Kunde inte radera typsnittet: {error}",
  "settings.lexurgy.heading": "Lexurgy",
  "settings.lexurgy.statusName": "Lexurgy-status",
  "settings.lexurgy.openReleases": "Öppna officiella Lexurgy-utgåvor",
  "settings.lexurgy.testButton": "Testa",
  "settings.lexurgy.testSuccess": "Lexurgy fungerar ({version}).",
  "settings.lexurgy.testFailed": "Lexurgy-testet misslyckades: {error}",
  "settings.lexurgy.javaPathName": "Java-sökväg",
  "settings.lexurgy.javaPathDesc": "Tomt fält använder JAVA_HOME eller java i PATH.",
  "settings.lexurgy.lexurgyPathName": "Lexurgy-sökväg",
  "settings.lexurgy.lexurgyPathDesc": "Installationsmapp, bin-skript eller .jar.",
  "settings.lexurgy.thirdPartyName": "Tredjepartsmeddelande",
  "settings.lexurgy.thirdPartyDesc":
    "Lexurgy är ett fristående GPL-3.0-program och ingår inte i Langscape.",
  "settings.lexurgy.desktopOnly":
    "Lexurgy och ljudförändringsrecept är endast tillgängliga på dator.",
  "settings.lexurgy.getJava": "Hämta Java",

  // Fonts
  "fonts.picker.title": "Infoga text med anpassat typsnitt",
  "fonts.picker.desc":
    "Välj ett typsnitt från ditt valv. Den infogade koden fungerar i Live-förhandsgranskning, Läsvy och exporterad HTML.",
  "fonts.picker.filterPlaceholder": "Filtrera typsnitt…",
  "fonts.picker.noMatches": "Inga typsnitt matchar sökningen.",
  "fonts.picker.empty":
    "Inga typsnitt hittades ännu. Lägg en .ttf/.otf/.woff/.woff2-fil var som helst i valvet.",
  "fonts.picker.vaultFont": "valvtypsnitt",
  "fonts.picker.webFont": "webbtypsnitt",
  "fonts.render.editPlaceholderTitle": "Redigera text för {name}",
  "fonts.render.typeToPreview": "Skriv för att förhandsgranska…",
  "fonts.manager.fileNotFound": "Anpassad typsnittsfil hittades inte: {path}",
  "fonts.manager.couldNotRead": "Kunde inte läsa {path}: {error}",
  "fonts.manager.sourceUnreadable": "Typsnittskällan kunde inte läsas.",
  "fonts.manager.unknownError": "Okänt typsnittsfel",

  // Path picker
  "pathPicker.noMatches": "Inga träffar",
  "pathPicker.create": "Skapa ”{path}”",

  // Syntax trees
  "tree.addChildNode": "Lägg till barnnod",
  "tree.addSubtext": "Lägg till undertext",
  "tree.editSubtext": "Redigera undertext",
  "tree.addNodeSubtextAria": "Lägg till nodundertext",
  "tree.editNodeSubtextAria": "Redigera nodundertext",
  "tree.subtextPlaceholder": "särdrag",
  "tree.deleteNode": "Radera nod",
  "tree.deleteTree": "Radera träd",
  "tree.alignLeft": "Vänsterjustera träd",
  "tree.alignCenter": "Centrera träd",
  "tree.confirmDeleteTitle": "Radera delträd?",
  "tree.thisNode": "denna nod",
  "tree.confirmDeleteBodyOne": "Radera ”{label}” och dess 1 underordnade nod?",
  "tree.confirmDeleteBodyMany": "Radera ”{label}” och dess {count} underordnade noder?",
  "tree.drag.hint": "Släpp på en etikett eller sidomarkering",
  "tree.drag.child": "Lägg till som sista barnnod",
  "tree.drag.before": "Infoga före",
  "tree.drag.after": "Infoga efter",

  // Tables
  "table.error.cursorNotInTable": "Placera markören i en Markdown-tabell först.",
  "table.error.selectionOutsideTable":
    "Markeringen måste hållas inom en enda Markdown-tabell.",
  "table.error.selectAtLeastTwo": "Markera minst två celler för att sammanfoga.",
  "table.error.notMerged": "Den här cellen är inte sammanfogad.",
  "table.error.noCellLeft": "Det finns ingen cell till vänster.",
  "table.error.noCellRight": "Det finns ingen cell till höger.",
  "table.error.noCellUp": "Det finns ingen cell ovanför.",
  "table.error.noCellDown": "Det finns ingen cell nedanför.",

  // Sound changes & test bench
  "soundchange.viewTitle": "Ljudförändringar",
  "soundchange.notChecked": "Inte kontrollerad",
  "soundchange.resizerAria": "Ändra storlek på testbänken",
  "soundchange.resizerTitle":
    "Dra för att ändra storlek på testbänken · dubbelklicka för att återställa",
  "soundchange.compiles": "Kompilerar",
  "soundchange.validLexurgy": "Giltig Lexurgy-fil",
  "soundchange.errorStatus": "Fel",
  "soundchange.errorStatusLine": "Fel · rad {line}",
  "soundchange.invalidFile": "Ogiltig Lexurgy-fil",
  "soundchange.lineLabel": "Rad {line}",
  "soundchange.lineError": "Rad {line}: {message}",
  "soundchange.clickToJumpError": "Klicka för att hoppa till felet",
  "soundchange.testBench": "Testbänk",
  "soundchange.runAria": "Tillämpa ljudförändringar på testorden",
  "soundchange.run": "Kör",
  "soundchange.running": "Kör…",
  "soundchange.docsAria": "Öppna Lexurgy-dokumentationen",
  "soundchange.docs": "Dokumentation",
  "soundchange.openDocsFailed": "Kunde inte öppna fliken Lexurgy-dokumentation.",
  "soundchange.words": "Ord",
  "soundchange.fromRule": "Från regel",
  "soundchange.allRules": "Alla regler",
  "soundchange.stopBefore": "Stoppa före",
  "soundchange.endOfFile": "Filslut",
  "soundchange.traceAppliedRules": "Spåra tillämpade regler",
  "soundchange.checkingLexurgy": "Kontrollerar Lexurgy…",
  "soundchange.lexurgyReady": "Lexurgy redo",
  "soundchange.lexurgyReadyVersion": "Lexurgy redo · {version}",
  "soundchange.lexurgyNotFound": "Lexurgy hittades inte",
  "soundchange.lexurgyUnavailable": "Lexurgy ej tillgängligt",
  "soundchange.enterWordError": "Ange minst ett ord att testa.",
  "soundchange.tooManyWordsError":
    "För många ord ({count}); testbänken är begränsad till {max}.",
  "soundchange.emptyFileError": "Ljudförändringsfilen är tom.",
  "soundchange.lexurgyRequired": "Lexurgy krävs",
  "soundchange.whatIsLexurgy": "Vad är Lexurgy?",
  "soundchange.tableInput": "Indata",
  "soundchange.tableOutput": "Utdata",
  "soundchange.tableTrace": "Spårning",
  "soundchange.showTraceForAria": "Visa spårning för {word}",
  "soundchange.noTraceCollected":
    "Ingen spårning samlades in för den här körningen. Kör igen med ”Spåra tillämpade regler” aktiverat.",
  "soundchange.noRulesChanged": "Inga regler ändrade de valda orden.",
  "soundchange.scrollTraceLeft": "Rulla spårningen åt vänster",
  "soundchange.scrollTraceRight": "Rulla spårningen åt höger",
  "soundchange.traceTableAria":
    "Spårningstabell; rulla i sidled för att se fler ord",
  "soundchange.traceTableTitle": "Rulla i sidled för att se fler ord",
  "soundchange.tableIteration": "Iteration",

  // Lexurgy docs & environment
  "lexurgy.setupHint":
    "Ladda ned och packa upp den officiella Lexurgy-CLI själv, ange sedan Lexurgy-sökvägen i Langscapes inställningar eller lägg till lexurgy i PATH.",
  "lexurgy.docs.title": "Lexurgy-dokumentation",
  "lexurgy.docs.contents": "Innehåll",
  "lexurgy.docs.jumpToSection": "Hoppa till avsnitt",
  "lexurgy.docs.viewOnline": "Visa online",
  "lexurgy.docs.loading": "Läser in Lexurgy-dokumentationen…",
  "lexurgy.docs.loadFailed":
    "Kunde inte läsa in Lexurgy-dokumentationen. Kontrollera anslutningen, försök igen eller använd Visa online.",
  "lexurgy.docs.inputWords": "Inmatningsord",
  "lexurgy.docs.examplesUnavailable":
    "Exempel är inte tillgängliga i den här fliken. ",
  "lexurgy.docs.viewInteractiveOnline": "Visa de interaktiva exemplen online",
  "lexurgy.docs.noArticle": "Den officiella manualen returnerade ingen artikel.",
  "lexurgy.error.desktopOnly": "Lexurgy är endast tillgängligt på dator.",
  "lexurgy.error.javaNotFound":
    "Java hittades inte. Lexurgy rekommenderar Java 17 eller senare. Installera en JRE och ange dess sökväg i Langscapes inställningar (eller lägg till java i PATH).",
  "lexurgy.error.configuredPathUnusable":
    "Den konfigurerade Lexurgy-sökvägen kunde inte användas: {path}",
  "lexurgy.error.notFound":
    "Lexurgy hittades inte. Ladda ned och packa upp den officiella CLI separat, eller peka Langscape till en befintlig installation i inställningarna.",
  "lexurgy.error.notInstalled": "Lexurgy är inte installerat.",
  "lexurgy.error.notInstalledHint":
    "Lexurgy är inte installerat. Ladda ned det separat och konfigurera sedan sökvägen i Langscapes inställningar.",
  "lexurgy.error.serverStopped": "Lexurgy-servern stoppades.",
  "lexurgy.error.startTimeout":
    "Lexurgy startade inte inom {seconds} sekunder. Kontrollera sökvägarna till Java och Lexurgy i Langscapes inställningar.",
  "lexurgy.error.responseTimeout":
    "Lexurgy tog längre än {seconds} sekunder på sig att svara. Processen har startats om.",
  "lexurgy.error.unexpectedApplyResponse":
    "Lexurgy returnerade ett oväntat svar på en tillämpningsbegäran.",
  "lexurgy.error.writeFailed": "Kunde inte skriva till Lexurgy: {error}",
  "lexurgy.error.exitedUnexpectedly":
    "Lexurgy-processen avslutades oväntat ({reason}). Kontrollera att Java och Lexurgy är korrekt installerade.",
  "lexurgy.error.unknownReason": "okänd orsak",
  "lexurgy.error.commandNotFound":
    "Kunde inte hitta ”{command}”. Installera Lexurgy eller ange sökvägarna till Java/Lexurgy i inställningarna.",
  "lexurgy.error.couldNotStart": "Kunde inte starta Lexurgy ({command}): {error}",
  "lexurgy.error.unknownProtocolError": "Okänt Lexurgy-fel",
  "lexurgy.install.onPath": "Lexurgy i PATH ({path})",
  "lexurgy.install.existing": "Befintlig Lexurgy",
  "lexurgy.install.existingVersion": "Befintlig Lexurgy {version}",
  "lexurgy.install.jar": "Lexurgy-jar ({path})",
  "lexurgy.install.executable": "Körbar Lexurgy-fil ({path})",

  // Recipes
  "recipe.title": "Ljudförändringsrecept",
  "recipe.subtitle":
    "Tillämpa en ordnad uppsättning ljudförändringar på en egenskap i dina ordanteckningar.",
  "recipe.settingsAria": "Receptinställningar",
  "recipe.section.inputTitle": "Indata",
  "recipe.section.inputHint":
    "Välj en mapp och omvandla sedan anteckningstitlar eller en textegenskap.",
  "recipe.inputFolder": "Indatamapp",
  "recipe.chooseInputFolder": "Välj indatamapp",
  "recipe.property": "Egenskap",
  "recipe.section.changesTitle": "Ljudförändringar",
  "recipe.section.changesHint":
    "Filer körs uppifrån och ned. Varje steg kan hoppa över enskilda regler.",
  "recipe.addSoundChangesButton": "Lägg till ljudförändringar…",
  "recipe.addSoundChangesTitle": "Lägg till ljudförändringar",
  "recipe.section.outputTitle": "Utdata",
  "recipe.section.outputHint":
    "Skriver kopior av matchande anteckningar till en separat mapp. Varje körning ersätter utdataanteckningar med samma filnamn.",
  "recipe.outputFolder": "Utdatamapp",
  "recipe.chooseOutputFolder": "Välj utdatamapp",
  "recipe.runButton": "Kör recept",
  "recipe.recovery.title": "Det här receptet kunde inte läsas",
  "recipe.recovery.desc":
    "Receptfiler använder JSON, inte YAML. Rätta källkoden nedan eller rensa den för att börja om. Inget sparas förrän du tillämpar läsbar källkod.",
  "recipe.recovery.sourceAria": "Receptkällkod",
  "recipe.recovery.applySource": "Tillämpa källkod",
  "recipe.vaultRoot": "Valvets rot (/)",
  "recipe.chooseFolder": "Välj mapp…",
  "recipe.folderAriaValue": "{label}: {path}",
  "recipe.searchFoldersOrNew": "Sök mappar eller skriv en ny sökväg…",
  "recipe.searchFolders": "Sök mappar…",
  "recipe.searchLscFiles": "Sök .lsc-filer…",
  "recipe.choosePropertyOption": "Välj titel eller egenskap…",
  "recipe.noteTitleOption": "Anteckningstitel (filnamn)",
  "recipe.hint.titleTarget":
    "Ändrar filnamnet på varje kopia, inte dess innehåll.",
  "recipe.hint.findingProperties": "Söker efter textegenskaper…",
  "recipe.hint.propertyUnavailable": "”{property}” finns inte i den här mappen.",
  "recipe.hint.noPropertiesFound":
    "Inga ifyllda textegenskaper hittades i den här mappens anteckningar.",
  "recipe.hint.chooseInputForProperties":
    "Välj en indatamapp för att se dess textegenskaper.",
  "recipe.hint.addLscToRun":
    "Lägg till minst en .lsc-fil för att köra receptet.",
  "recipe.moveChangeUp": "Flytta {path} (steg {step}) uppåt",
  "recipe.moveChangeDown": "Flytta {path} (steg {step}) nedåt",
  "recipe.removeChange": "Ta bort {path} (steg {step})",
  "recipe.rulesSkipped": " · {count} överhoppade",
  "recipe.readingRules": "Läser regler…",
  "recipe.uncheckRuleHint":
    "Avmarkera en regel för att hoppa över den i det här steget.",
  "recipe.noNamedRules": "Inga namngivna regler hittades i den här filen.",
  "recipe.savedRulesMissing": "Sparade regler hittades inte längre: {rules}.",
  "recipe.clearMissingRules": "Rensa saknade regler",
  "recipe.blocker.chooseInput": "Välj en indatamapp.",
  "recipe.blocker.findingProperties": "Söker efter egenskaper…",
  "recipe.blocker.couldNotReadProperties":
    "Kunde inte läsa egenskaper från indatamappen.",
  "recipe.blocker.chooseProperty": "Välj anteckningstitel eller en textegenskap.",
  "recipe.blocker.addChange": "Lägg till en ljudförändringsfil.",
  "recipe.blocker.chooseOutput": "Välj en utdatamapp.",
  "recipe.blocker.sameFolders":
    "Välj en utdatamapp som skiljer sig från indatamappen.",
  "recipe.status.running": "Kör recept…",
  "recipe.status.waiting": "Väntar på föregående körning…",
  "recipe.status.ready": "Redo att köra.",
  "recipe.result.wroteOne": "Skrev 1 anteckning.",
  "recipe.result.wroteMany": "Skrev {count} anteckningar.",
  "recipe.result.wroteOneWithSkipped": "Skrev 1 anteckning · {skipped} överhoppade.",
  "recipe.result.wroteManyWithSkipped": "Skrev {count} anteckningar · {skipped} överhoppade.",
  "recipe.error.noLscFiles": "Inga .lsc-filer hittades i valvet.",
  "recipe.error.lscNotFound": "Den här ljudförändringsfilen hittades inte.",
  "recipe.error.chooseFolders":
    "Välj en indata- och en utdatamapp innan du kör receptet.",
  "recipe.error.chooseProperty":
    "Välj anteckningstitel eller en textegenskap i frontmatter innan du kör receptet.",
  "recipe.error.addChange":
    "Lägg till en ljudförändringsfil innan du kör receptet.",
  "recipe.error.differentFolders":
    "Receptets indata- och utdatamapp måste vara olika.",
  "recipe.error.lscMissing": "Ljudförändringsfil (.lsc) hittades inte.",
  "recipe.error.lexurgyResultCount":
    "Lexurgy returnerade inte ett textresultat för vart och ett av de {count} indatavärdena.",
  "recipe.error.inputFolderMissing": "Indatamappen ”{path}” finns inte.",
  "recipe.error.invalidVaultPath": "Ogiltig valvsökväg ”{path}”.",
  "recipe.error.outputFolderOccupied":
    "Utdatamappens sökväg ”{path}” upptas av en fil.",
  "recipe.error.duplicateOutput":
    "Fler än en indataanteckning skulle skapa ”{path}”.",
  "recipe.error.outputNotOrdinaryFile":
    "Utdatasökvägen ”{path}” är inte en vanlig fil; receptet ersätter den inte.",
  "recipe.error.outputNotWritableNote":
    "Utdatasökvägen ”{path}” finns redan men är inte en skrivbar Markdown-anteckning.",
  "recipe.error.invalidTitleEmpty":
    "Ogiltig anteckningstitel {title}: den är tom eller innehåller bara blanksteg.",
  "recipe.error.invalidTitleDot":
    "Ogiltig anteckningstitel {title}: den börjar med en punkt, vilket Obsidian behandlar som dolt.",
  "recipe.error.invalidTitleIllegalChar":
    "Ogiltig anteckningstitel {title}: den innehåller ett tecken som inte är tillåtet i filnamn.",
  "recipe.error.invalidTitleReserved":
    "Ogiltig anteckningstitel {title}: det är ett reserverat enhetsnamn.",
  "recipe.error.invalidTitleTooLong":
    "Ogiltig anteckningstitel {title}: filnamnet överskrider 255 byte.",
  "recipe.error.yamlLocateFailed": "Kunde inte hitta det valda YAML-värdet.",
  "recipe.error.yamlAnchorReferenced":
    "Det valda YAML-värdet är ett ankare som används på annan plats i anteckningen.",
  "recipe.error.yamlReplaceFailed":
    "Kunde inte ersätta den valda YAML-texten på ett säkert sätt.",
  "recipe.error.folderIsLink":
    "Mappen ”{path}” är en länk. Välj dess ursprungliga plats i stället.",
  "recipe.error.folderOccupied": "Mappsökvägen ”{path}” upptas av en fil.",
  "recipe.error.folderNestedVault":
    "Mappen ”{path}” tillhör ett annat Obsidian-valv.",
  "recipe.error.disabledRuleNotFound": "Inaktiverad regel ”{name}” hittades inte.",
  "recipe.error.ambiguousRuleBody":
    "Kan inte identifiera regelkroppen för ”{name}” på rad {line}.",
  "recipe.error.invalidJson": "Ogiltig recept-JSON: {error}",
  "recipe.error.expectedObject": "Ogiltigt recept: förväntade ett JSON-objekt.",
  "recipe.error.invalidTarget":
    'Ogiltigt recept: target måste vara "title" om det anges.',
  "recipe.error.invalidFolders":
    'Ogiltigt recept: inputFolder och outputFolder måste vara sökvägar ("/" för valvets rot) eller null.',
  "recipe.error.invalidProperty": "Ogiltigt recept: property måste vara text.",
  "recipe.error.invalidChanges": "Ogiltigt recept: changes måste vara en matris.",
  "recipe.error.invalidChangeItem":
    "Ogiltigt recept: ändring {index} kräver en filsökväg och en disabledRules-matris med regelnamn.",

  // Starter vault / demo
  "demo.noticeDesktop":
    "Langscape-startvalv skapat. Öppna Demo.recipe och klicka på Kör recept.",
  "demo.noticeMobile":
    "Langscape-startvalv skapat. Prova demoanteckningarna för typsnitt och syntaxträd.",
  "demo.tree.heading": "Syntaxträd",
  "demo.tree.intro": "Ett träd ligger på sin egen Markdown-rad:",
  "demo.tree.desktopTip":
    "Typsnitt visas i nodetiketter. Håll muspekaren över en nod för knappar för att lägga till och radera, klicka på en etikett för att byta namn, dra en nod för att flytta dess delträd och använd växlaren uppe till höger för att justera trädet.",
  "demo.tree.mobileTip":
    "Typsnitt visas i nodetiketter. Byt till Läsvy för att se det renderade trädet.",
  "demo.font.heading": "Anpassade skriftsystem",
  "demo.font.intro1":
    "Langscape läser in alla `.ttf`-, `.otf`-, `.woff`- eller `.woff2`-filer i valvet och ger dem en CSS-typsnittsfamilj.",
  "demo.font.intro2":
    "Använd inline-syntaxen nedan i Live-förhandsgranskning eller Läsvy:",
  "demo.font.rendersAs":
    "`{Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}` visas som {Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}.",
  "demo.font.frontmatterIntro":
    "Använd frontmatter för att ange ett typsnitt för en hel anteckning:",
  "demo.font.commandTip":
    "Prova kommandot **Langscape: {command}** för att välja typsnitt visuellt.",
  "demo.readme.heading": "Langscape-demo",
  "demo.readme.intro":
    "Den här mappen skapades med kommandot **Langscape: {command}**.",
  "demo.readme.recipeItem":
    "- `Recipes/Demo.recipe` — tillämpar Lexurgy-ändringar på egenskapen `word`.",
  "demo.readme.protoItem":
    "- `Words/Proto` — en anteckning per protoord, med `word:` i frontmatter.",
  "demo.readme.changesItem": "- `Changes/Demo.lsc` — Lexurgy-ljudförändringar.",
  "demo.readme.fontFileItem":
    "- `Fonts/NotoSansGothic-Regular.ttf` — ett OFL-typsnitt som används i typsnittsdemon.",
  "demo.readme.fontDemoItem":
    "- `Notes/Font demo.md` — inline-exempel med `{nickname: text}`.",
  "demo.readme.treeDemoItem":
    "- `Notes/Tree demo.md` — ett syntaxträd med ett typsnitt i en nodetikett.",
  "demo.readme.runTip":
    "Öppna receptet och klicka på **{runButton}**. Kopiorna hamnar i `Words/Modern`; protoanteckningarna förblir orörda.",
  "demo.readme.installTip":
    "Installera den officiella Lexurgy-CLI separat och lägg sedan till den i PATH eller konfigurera den i Langscapes inställningar.",
  "demo.proto.apaDesc": "En rekonstruerad urform som används av demoreceptet.",
};
