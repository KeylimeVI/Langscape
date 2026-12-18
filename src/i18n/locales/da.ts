import type { TranslationCatalog } from "../types";

export const da: TranslationCatalog = {
  // Common
  "common.cancel": "Annuller",
  "common.ok": "OK",
  "common.continue": "Fortsæt",
  "common.save": "Gem",
  "common.delete": "Slet",
  "common.remove": "Fjern",
  "common.insert": "Indsæt",
  "common.search": "Søg",
  "common.settings": "Indstillinger",
  "common.advanced": "Avanceret",
  "common.retry": "Prøv igen",
  "common.back": "Tilbage",
  "common.checking": "Kontrollerer…",
  "common.notFound": "ikke fundet",

  // Commands
  "commands.insertFontSpan": "Indsæt tekst med brugerdefineret skrifttype",
  "commands.insertSyntaxTree": "Indsæt syntakstræ",
  "commands.mergeTableCells": "Flet tabelceller",
  "commands.splitTableCell": "Opdel flettet tabelcelle",
  "commands.rescanFonts": "Scan boksskrifttyper igen",
  "commands.createStarterVault": "Opret startboks",
  "commands.openSettings": "Åbn indstillinger",
  "commands.createSoundChangeFile": "Opret lydændringsfil",
  "commands.createRecipe": "Opret opskrift",

  // Context menus
  "menus.syntaxTree": "Syntakstræ",
  "menus.newLexurgyFile": "Ny Lexurgy-fil",
  "menus.newRecipe": "Ny opskrift",
  "menus.mergeCells": "Flet celler",
  "menus.splitCells": "Opdel celler",

  // Notices & desktop defaults
  "notices.openMarkdownForFont":
    "Åbn en Markdown-note for at indsætte tekst med brugerdefineret skrifttype.",
  "notices.noFontsLoaded":
    "Der er ikke indlæst nogen skrifttyper. Placer en skrifttypefil et vilkårligt sted i boksen.",
  "notices.openMarkdownForTree":
    "Åbn en Markdown-note for at indsætte et syntakstræ.",
  "notices.loadedFontsOne": "Langscape indlæste 1 skrifttype.",
  "notices.loadedFontsMany": "Langscape indlæste {count} skrifttyper.",
  "notices.createStarterVaultFailed": "Kunne ikke oprette startboksen: {error}",
  "notices.createFileFailed": "Kunne ikke oprette .{extension}-fil: {error}",
  "desktop.defaultSoundChangeFileName": "Lydændringer",
  "desktop.defaultRecipeFileName": "Opskrift",

  // Settings
  "settings.fonts.heading": "Skrifttyper",
  "settings.fonts.vaultFontsName": "Boksskrifttyper",
  "settings.fonts.vaultFontsDesc":
    "Skrifttyper findes overalt i boksen. Angiv et kort kaldenavn for at bruge {nickname: text} i noter.",
  "settings.fonts.rescan": "Scan igen",
  "settings.fonts.discoveredName": "Fundne skrifttyper",
  "settings.fonts.loadedOne": "1 skrifttype indlæst.",
  "settings.fonts.loadedMany": "{count} skrifttyper indlæst.",
  "settings.fonts.empty":
    "Ingen skrifttyper fundet. Placer en .ttf/.otf/.woff/.woff2-fil et vilkårligt sted i boksen, og tryk på Scan igen.",
  "settings.fonts.sourceVault": "boks",
  "settings.fonts.sourceWeb": "web",
  "settings.fonts.loadError": "Kunne ikke indlæse skrifttype: {error}",
  "settings.fonts.setNicknameAria": "Angiv kaldenavn for skrifttype",
  "settings.fonts.moreOptionsAria": "Flere indstillinger for {name}",
  "settings.fonts.disableHeaderBold": "Deaktiver fed skrift i overskrifter",
  "settings.fonts.deleteFontAria": "Slet skrifttype",
  "settings.fonts.removeFontAria": "Fjern skrifttype",
  "settings.fonts.nicknameModalTitle": "Skrifttype-kaldenavn",
  "settings.fonts.nicknameModalDesc":
    "En kort kode til {nickname: text}. Brug bogstaver, tal, understregninger eller bindestreger; lad feltet være tomt for at bruge skrifttypens navn.",
  "settings.fonts.nicknameInvalid":
    "Kaldenavne må kun indeholde bogstaver, tal, understregninger og bindestreger.",
  "settings.fonts.nicknameInUse": "Det kaldenavn er allerede i brug for en skrifttype.",
  "settings.fonts.deleteConfirmTitle": "Slet “{name}”?",
  "settings.fonts.removeConfirmTitle": "Fjern “{name}”?",
  "settings.fonts.deleteConfirmBody": "Dette flytter “{path}” til papirkurven.",
  "settings.fonts.removeConfirmBody":
    "Dette fjerner skrifttypeposten fra Langscapes indstillinger.",
  "settings.fonts.deletedNotice": "Slettede “{name}”.",
  "settings.fonts.removedNotice": "Fjernede “{name}”.",
  "settings.fonts.deleteFailedNotice": "Kunne ikke slette skrifttype: {error}",
  "settings.lexurgy.heading": "Lexurgy",
  "settings.lexurgy.statusName": "Lexurgy-status",
  "settings.lexurgy.openReleases": "Åbn officielle Lexurgy-udgivelser",
  "settings.lexurgy.testButton": "Test",
  "settings.lexurgy.testSuccess": "Lexurgy virker ({version}).",
  "settings.lexurgy.testFailed": "Lexurgy-test mislykkedes: {error}",
  "settings.lexurgy.javaPathName": "Java-sti",
  "settings.lexurgy.javaPathDesc": "Tomt felt bruger JAVA_HOME eller java i PATH.",
  "settings.lexurgy.lexurgyPathName": "Lexurgy-sti",
  "settings.lexurgy.lexurgyPathDesc": "Installationsmappe, bin-script eller .jar.",
  "settings.lexurgy.thirdPartyName": "Tredjepartsmeddelelse",
  "settings.lexurgy.thirdPartyDesc":
    "Lexurgy er et separat GPL-3.0-program og følger ikke med Langscape.",
  "settings.lexurgy.desktopOnly":
    "Lexurgy og lydændringsopskrifter er kun tilgængelige på computer.",
  "settings.lexurgy.getJava": "Hent Java",

  // Fonts
  "fonts.picker.title": "Indsæt tekst med brugerdefineret skrifttype",
  "fonts.picker.desc":
    "Vælg en skrifttype fra din boks. Den indsatte opmærkning virker i Live-forhåndsvisning, Læsevisning og eksporteret HTML.",
  "fonts.picker.filterPlaceholder": "Filtrer skrifttyper…",
  "fonts.picker.noMatches": "Ingen skrifttyper matcher søgningen.",
  "fonts.picker.empty":
    "Ingen skrifttyper fundet endnu. Placer en .ttf/.otf/.woff/.woff2-fil et vilkårligt sted i boksen.",
  "fonts.picker.vaultFont": "boksskrifttype",
  "fonts.picker.webFont": "webskrifttype",
  "fonts.render.editPlaceholderTitle": "Rediger tekst for {name}",
  "fonts.render.typeToPreview": "Skriv for at forhåndsvise…",
  "fonts.manager.fileNotFound": "Brugerdefineret skrifttypefil ikke fundet: {path}",
  "fonts.manager.couldNotRead": "Kunne ikke læse {path}: {error}",
  "fonts.manager.sourceUnreadable": "Skrifttypekilden kunne ikke læses.",
  "fonts.manager.unknownError": "Ukendt skrifttypefejl",

  // Path picker
  "pathPicker.noMatches": "Ingen resultater",
  "pathPicker.create": "Opret “{path}”",

  // Syntax trees
  "tree.addChildNode": "Tilføj underknude",
  "tree.addSubtext": "Tilføj undertekst",
  "tree.editSubtext": "Rediger undertekst",
  "tree.addNodeSubtextAria": "Tilføj undertekst til knude",
  "tree.editNodeSubtextAria": "Rediger undertekst til knude",
  "tree.subtextPlaceholder": "træk",
  "tree.deleteNode": "Slet knude",
  "tree.deleteTree": "Slet træ",
  "tree.alignLeft": "Venstrejuster træ",
  "tree.alignCenter": "Centrer træ",
  "tree.confirmDeleteTitle": "Slet undertræ?",
  "tree.thisNode": "denne knude",
  "tree.confirmDeleteBodyOne": "Slet “{label}” og dens 1 efterkommer?",
  "tree.confirmDeleteBodyMany": "Slet “{label}” og dens {count} efterkommere?",
  "tree.drag.hint": "Slip på en etiket eller en sidemarkering",
  "tree.drag.child": "Tilføj som sidste underknude",
  "tree.drag.before": "Indsæt før",
  "tree.drag.after": "Indsæt efter",

  // Tables
  "table.error.cursorNotInTable": "Placer markøren i en Markdown-tabel først.",
  "table.error.selectionOutsideTable":
    "Markeringen skal holdes inden for én Markdown-tabel.",
  "table.error.selectAtLeastTwo": "Marker mindst to celler for at flette.",
  "table.error.notMerged": "Denne celle er ikke flettet.",
  "table.error.noCellLeft": "Der er ingen celle til venstre.",
  "table.error.noCellRight": "Der er ingen celle til højre.",
  "table.error.noCellUp": "Der er ingen celle ovenover.",
  "table.error.noCellDown": "Der er ingen celle nedenunder.",

  // Sound changes & test bench
  "soundchange.viewTitle": "Lydændringer",
  "soundchange.notChecked": "Ikke kontrolleret",
  "soundchange.resizerAria": "Tilpas størrelsen på testbænken",
  "soundchange.resizerTitle":
    "Træk for at ændre størrelsen på testbænken · dobbeltklik for at nulstille",
  "soundchange.compiles": "Kompilerer",
  "soundchange.validLexurgy": "Gyldig Lexurgy-fil",
  "soundchange.errorStatus": "Fejl",
  "soundchange.errorStatusLine": "Fejl · linje {line}",
  "soundchange.invalidFile": "Ugyldig Lexurgy-fil",
  "soundchange.lineLabel": "Linje {line}",
  "soundchange.lineError": "Linje {line}: {message}",
  "soundchange.clickToJumpError": "Klik for at hoppe til fejlen",
  "soundchange.testBench": "Testbænk",
  "soundchange.runAria": "Anvend lydændringer på testordene",
  "soundchange.run": "Kør",
  "soundchange.running": "Kører…",
  "soundchange.docsAria": "Åbn Lexurgy-dokumentation",
  "soundchange.docs": "Dokumentation",
  "soundchange.openDocsFailed": "Kunne ikke åbne fanen Lexurgy-dokumentation.",
  "soundchange.words": "Ord",
  "soundchange.fromRule": "Fra regel",
  "soundchange.allRules": "Alle regler",
  "soundchange.stopBefore": "Stop før",
  "soundchange.endOfFile": "Slutning af fil",
  "soundchange.traceAppliedRules": "Spor anvendte regler",
  "soundchange.checkingLexurgy": "Kontrollerer Lexurgy…",
  "soundchange.lexurgyReady": "Lexurgy klar",
  "soundchange.lexurgyReadyVersion": "Lexurgy klar · {version}",
  "soundchange.lexurgyNotFound": "Lexurgy ikke fundet",
  "soundchange.lexurgyUnavailable": "Lexurgy ikke tilgængelig",
  "soundchange.enterWordError": "Indtast mindst ét ord for at teste.",
  "soundchange.tooManyWordsError":
    "For mange ord ({count}); testbænken er begrænset til {max}.",
  "soundchange.emptyFileError": "Lydændringsfilen er tom.",
  "soundchange.lexurgyRequired": "Lexurgy er påkrævet",
  "soundchange.whatIsLexurgy": "Hvad er Lexurgy?",
  "soundchange.tableInput": "Input",
  "soundchange.tableOutput": "Output",
  "soundchange.tableTrace": "Sporing",
  "soundchange.showTraceForAria": "Vis sporing for {word}",
  "soundchange.noTraceCollected":
    "Der blev ikke opsamlet nogen sporing for denne kørsel. Kør igen med “Spor anvendte regler” aktiveret.",
  "soundchange.noRulesChanged": "Ingen regler ændrede de valgte ord.",
  "soundchange.scrollTraceLeft": "Rul sporing til venstre",
  "soundchange.scrollTraceRight": "Rul sporing til højre",
  "soundchange.traceTableAria":
    "Sporingstabel; rul sidelæns for at se flere ord",
  "soundchange.traceTableTitle": "Rul sidelæns for at se flere ord",
  "soundchange.tableIteration": "Iteration",

  // Lexurgy docs & environment
  "lexurgy.setupHint":
    "Download og udpak selv den officielle Lexurgy-CLI, og angiv derefter Lexurgy-stien i Langscapes indstillinger eller tilføj lexurgy til PATH.",
  "lexurgy.docs.title": "Lexurgy-dokumentation",
  "lexurgy.docs.contents": "Indhold",
  "lexurgy.docs.jumpToSection": "Hop til afsnit",
  "lexurgy.docs.viewOnline": "Vis online",
  "lexurgy.docs.loading": "Indlæser Lexurgy-dokumentation…",
  "lexurgy.docs.loadFailed":
    "Kunne ikke indlæse Lexurgy-dokumentationen. Tjek din forbindelse, prøv igen, eller brug Vis online.",
  "lexurgy.docs.inputWords": "Inputord",
  "lexurgy.docs.examplesUnavailable":
    "Eksempler er ikke tilgængelige i denne fane. ",
  "lexurgy.docs.viewInteractiveOnline": "Vis de interaktive eksempler online",
  "lexurgy.docs.noArticle": "Den officielle manual returnerede ingen artikel.",
  "lexurgy.error.desktopOnly": "Lexurgy er kun tilgængelig på computer.",
  "lexurgy.error.javaNotFound":
    "Java blev ikke fundet. Lexurgy anbefaler Java 17 eller nyere. Installer en JRE, og angiv stien i Langscapes indstillinger (eller tilføj java til PATH).",
  "lexurgy.error.configuredPathUnusable":
    "Den konfigurerede Lexurgy-sti kunne ikke bruges: {path}",
  "lexurgy.error.notFound":
    "Lexurgy blev ikke fundet. Download og udpak den officielle CLI separat, eller peg Langscape på en eksisterende installation i indstillingerne.",
  "lexurgy.error.notInstalled": "Lexurgy er ikke installeret.",
  "lexurgy.error.notInstalledHint":
    "Lexurgy er ikke installeret. Download det separat, og konfigurer derefter stien i Langscapes indstillinger.",
  "lexurgy.error.serverStopped": "Lexurgy-serveren blev stoppet.",
  "lexurgy.error.startTimeout":
    "Lexurgy startede ikke inden for {seconds} sekunder. Kontroller stierne til Java og Lexurgy i Langscapes indstillinger.",
  "lexurgy.error.responseTimeout":
    "Lexurgy var mere end {seconds} sekunder om at svare. Processen er blevet genstartet.",
  "lexurgy.error.unexpectedApplyResponse":
    "Lexurgy returnerede et uventet svar på en anvendelsesanmodning.",
  "lexurgy.error.writeFailed": "Kunne ikke skrive til Lexurgy: {error}",
  "lexurgy.error.exitedUnexpectedly":
    "Lexurgy-processen afsluttede uventet ({reason}). Kontroller, at Java og Lexurgy er korrekt installeret.",
  "lexurgy.error.unknownReason": "ukendt",
  "lexurgy.error.commandNotFound":
    "Kunne ikke finde “{command}”. Installer Lexurgy, eller angiv stierne til Java/Lexurgy i indstillingerne.",
  "lexurgy.error.couldNotStart": "Kunne ikke starte Lexurgy ({command}): {error}",
  "lexurgy.error.unknownProtocolError": "Ukendt Lexurgy-fejl",
  "lexurgy.install.onPath": "Lexurgy i PATH ({path})",
  "lexurgy.install.existing": "Eksisterende Lexurgy",
  "lexurgy.install.existingVersion": "Eksisterende Lexurgy {version}",
  "lexurgy.install.jar": "Lexurgy-jar ({path})",
  "lexurgy.install.executable": "Kørbar Lexurgy-fil ({path})",

  // Recipes
  "recipe.title": "Lydændringsopskrift",
  "recipe.subtitle":
    "Anvend en ordnet række lydændringer på en egenskab i dine ordnoter.",
  "recipe.settingsAria": "Opskriftsindstillinger",
  "recipe.section.inputTitle": "Input",
  "recipe.section.inputHint":
    "Vælg en mappe, og omdan derefter notetitler eller en tekstegenskab.",
  "recipe.inputFolder": "Inputmappe",
  "recipe.chooseInputFolder": "Vælg inputmappe",
  "recipe.property": "Egenskab",
  "recipe.section.changesTitle": "Lydændringer",
  "recipe.section.changesHint":
    "Filer kører fra top til bund. Hvert trin kan springe enkelte regler over.",
  "recipe.addSoundChangesButton": "Tilføj lydændringer…",
  "recipe.addSoundChangesTitle": "Tilføj lydændringer",
  "recipe.section.outputTitle": "Output",
  "recipe.section.outputHint":
    "Skriver kopier af matchende noter til en separat mappe. Hver kørsel erstatter outputnoter med samme filnavne.",
  "recipe.outputFolder": "Outputmappe",
  "recipe.chooseOutputFolder": "Vælg outputmappe",
  "recipe.runButton": "Kør opskrift",
  "recipe.recovery.title": "Denne opskrift kunne ikke læses",
  "recipe.recovery.desc":
    "Opskriftsfiler bruger JSON, ikke YAML. Ret kildekoden nedenfor, eller ryd den for at starte forfra. Intet gemmes, før du anvender læsbar kildekode.",
  "recipe.recovery.sourceAria": "Opskriftskildekode",
  "recipe.recovery.applySource": "Anvend kildekode",
  "recipe.vaultRoot": "Boksrod (/)",
  "recipe.chooseFolder": "Vælg mappe…",
  "recipe.folderAriaValue": "{label}: {path}",
  "recipe.searchFoldersOrNew": "Søg i mapper eller indtast en ny sti…",
  "recipe.searchFolders": "Søg i mapper…",
  "recipe.searchLscFiles": "Søg i .lsc-filer…",
  "recipe.choosePropertyOption": "Vælg titel eller egenskab…",
  "recipe.noteTitleOption": "Notetitel (filnavn)",
  "recipe.hint.titleTarget":
    "Ændrer filnavnet på hver kopi, ikke dens indhold.",
  "recipe.hint.findingProperties": "Finder tekstegenskaber…",
  "recipe.hint.propertyUnavailable": "“{property}” er ikke tilgængelig i denne mappe.",
  "recipe.hint.noPropertiesFound":
    "Der blev ikke fundet nogen udfyldte tekstegenskaber i denne mappes noter.",
  "recipe.hint.chooseInputForProperties":
    "Vælg en inputmappe for at se dens tekstegenskaber.",
  "recipe.hint.addLscToRun":
    "Tilføj mindst én .lsc-fil for at køre opskriften.",
  "recipe.moveChangeUp": "Flyt {path} (trin {step}) op",
  "recipe.moveChangeDown": "Flyt {path} (trin {step}) ned",
  "recipe.removeChange": "Fjern {path} (trin {step})",
  "recipe.rulesSkipped": " · {count} sprunget over",
  "recipe.readingRules": "Læser regler…",
  "recipe.uncheckRuleHint":
    "Fjern markeringen ved en regel for at springe den over i dette trin.",
  "recipe.noNamedRules": "Ingen navngivne regler fundet i denne fil.",
  "recipe.savedRulesMissing": "Gemte regler blev ikke længere fundet: {rules}.",
  "recipe.clearMissingRules": "Ryd manglende regler",
  "recipe.blocker.chooseInput": "Vælg en inputmappe.",
  "recipe.blocker.findingProperties": "Finder egenskaber…",
  "recipe.blocker.couldNotReadProperties":
    "Kunne ikke læse egenskaber fra inputmappen.",
  "recipe.blocker.chooseProperty": "Vælg notetitlen eller en tekstegenskab.",
  "recipe.blocker.addChange": "Tilføj en lydændringsfil.",
  "recipe.blocker.chooseOutput": "Vælg en outputmappe.",
  "recipe.blocker.sameFolders":
    "Vælg en outputmappe, der er forskellig fra inputmappen.",
  "recipe.status.running": "Kører opskrift…",
  "recipe.status.waiting": "Venter på den forrige kørsel…",
  "recipe.status.ready": "Klar til at køre.",
  "recipe.result.wroteOne": "Skrev 1 note.",
  "recipe.result.wroteMany": "Skrev {count} noter.",
  "recipe.result.wroteOneWithSkipped": "Skrev 1 note · {skipped} sprunget over.",
  "recipe.result.wroteManyWithSkipped": "Skrev {count} noter · {skipped} sprunget over.",
  "recipe.error.noLscFiles": "Ingen .lsc-filer fundet i boksen.",
  "recipe.error.lscNotFound": "Denne lydændringsfil blev ikke fundet.",
  "recipe.error.chooseFolders":
    "Vælg en input- og en outputmappe, før du kører opskriften.",
  "recipe.error.chooseProperty":
    "Vælg notetitlen eller en frontmatter-tekstegenskab, før du kører opskriften.",
  "recipe.error.addChange":
    "Tilføj en lydændringsfil, før du kører opskriften.",
  "recipe.error.differentFolders":
    "Opskriftens input- og outputmappe skal være forskellige.",
  "recipe.error.lscMissing": "Lydændringsfil (.lsc) ikke fundet.",
  "recipe.error.lexurgyResultCount":
    "Lexurgy returnerede ikke ét tekstresultat for hvert af de {count} input.",
  "recipe.error.inputFolderMissing": "Inputmappen “{path}” findes ikke.",
  "recipe.error.invalidVaultPath": "Ugyldig bokssti “{path}”.",
  "recipe.error.outputFolderOccupied":
    "Outputmappestien “{path}” er optaget af en fil.",
  "recipe.error.duplicateOutput":
    "Mere end én inputnote ville oprette “{path}”.",
  "recipe.error.outputNotOrdinaryFile":
    "Outputstien “{path}” er ikke en almindelig fil; opskriften erstatter den ikke.",
  "recipe.error.outputNotWritableNote":
    "Outputstien “{path}” findes allerede, men er ikke en skrivbar Markdown-note.",
  "recipe.error.invalidTitleEmpty":
    "Ugyldig notetitel {title}: den er tom eller består kun af mellemrum.",
  "recipe.error.invalidTitleDot":
    "Ugyldig notetitel {title}: den begynder med et punktum, som Obsidian behandler som skjult.",
  "recipe.error.invalidTitleIllegalChar":
    "Ugyldig notetitel {title}: den indeholder et tegn, der ikke er tilladt i filnavne.",
  "recipe.error.invalidTitleReserved":
    "Ugyldig notetitel {title}: det er et reserveret enhedsnavn.",
  "recipe.error.invalidTitleTooLong":
    "Ugyldig notetitel {title}: filnavnet overstiger 255 byte.",
  "recipe.error.yamlLocateFailed": "Kunne ikke finde den valgte YAML-værdi.",
  "recipe.error.yamlAnchorReferenced":
    "Den valgte YAML-værdi er et anker, der bruges et andet sted i noten.",
  "recipe.error.yamlReplaceFailed":
    "Kunne ikke sikkert erstatte den valgte YAML-tekst.",
  "recipe.error.folderIsLink":
    "Mappen “{path}” er et link. Vælg dens oprindelige placering i stedet.",
  "recipe.error.folderOccupied": "Mappestien “{path}” er optaget af en fil.",
  "recipe.error.folderNestedVault":
    "Mappen “{path}” tilhører en anden Obsidian-boks.",
  "recipe.error.disabledRuleNotFound":
    "Deaktiveret regel “{name}” blev ikke fundet.",
  "recipe.error.ambiguousRuleBody":
    "Kan ikke identificere regelkroppen for “{name}” på linje {line}.",
  "recipe.error.invalidJson": "Ugyldig opskrifts-JSON: {error}",
  "recipe.error.expectedObject": "Ugyldig opskrift: forventede et JSON-objekt.",
  "recipe.error.invalidTarget":
    'Ugyldig opskrift: target skal være "title", hvis det er angivet.',
  "recipe.error.invalidFolders":
    'Ugyldig opskrift: inputFolder og outputFolder skal være stier ("/" for boksroden) eller null.',
  "recipe.error.invalidProperty": "Ugyldig opskrift: property skal være tekst.",
  "recipe.error.invalidChanges": "Ugyldig opskrift: changes skal være et array.",
  "recipe.error.invalidChangeItem":
    "Ugyldig opskrift: ændring {index} kræver en filsti og et disabledRules-array af regelnavne.",

  // Starter vault / demo
  "demo.noticeDesktop":
    "Langscape-startboks oprettet. Åbn Demo.recipe, og tryk på Kør opskrift.",
  "demo.noticeMobile":
    "Langscape-startboks oprettet. Prøv demonoterne til skrifttyper og syntakstræer.",
  "demo.tree.heading": "Syntakstræer",
  "demo.tree.intro": "Et træ står på sin egen Markdown-linje:",
  "demo.tree.desktopTip":
    "Skrifttyper vises i knudeetiketter. Hold markøren over en knude for at se knapperne til tilføjelse og sletning, klik på en etiket for at omdøbe den, træk en knude for at flytte dens undertræ, og brug knappen øverst til højre til at justere træet.",
  "demo.tree.mobileTip":
    "Skrifttyper vises i knudeetiketter. Skift til Læsevisning for at se det gengivne træ.",
  "demo.font.heading": "Brugerdefinerede skriftsystemer",
  "demo.font.intro1":
    "Langscape indlæser enhver `.ttf`-, `.otf`-, `.woff`- eller `.woff2`-fil i boksen og giver den en CSS-skrifttypefamilie.",
  "demo.font.intro2":
    "Brug den indlejrede syntaks nedenfor i Live-forhåndsvisning eller Læsevisning:",
  "demo.font.rendersAs":
    "`{Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}` gengives som {Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}.",
  "demo.font.frontmatterIntro":
    "Brug frontmatter for at vælge en skrifttype til en hel note:",
  "demo.font.commandTip":
    "Prøv kommandoen **Langscape: {command}** for at vælge en skrifttype visuelt.",
  "demo.readme.heading": "Langscape-demo",
  "demo.readme.intro":
    "Denne mappe blev oprettet med kommandoen **Langscape: {command}**.",
  "demo.readme.recipeItem":
    "- `Recipes/Demo.recipe` — anvender Lexurgy-ændringer på egenskaben `word`.",
  "demo.readme.protoItem":
    "- `Words/Proto` — én note pr. protoord, med `word:` i frontmatter.",
  "demo.readme.changesItem": "- `Changes/Demo.lsc` — Lexurgy-lydændringer.",
  "demo.readme.fontFileItem":
    "- `Fonts/NotoSansGothic-Regular.ttf` — en OFL-skrifttype, der bruges af skrifttypedemoen.",
  "demo.readme.fontDemoItem":
    "- `Notes/Font demo.md` — indlejrede `{nickname: text}`-eksempler.",
  "demo.readme.treeDemoItem":
    "- `Notes/Tree demo.md` — et syntakstræ med en skrifttype i en knudeetiket.",
  "demo.readme.runTip":
    "Åbn opskriften, og tryk på **{runButton}**. Kopierne vises i `Words/Modern`; protonoterne forbliver urørte.",
  "demo.readme.installTip":
    "Installer den officielle Lexurgy-CLI separat, og føj den derefter til PATH eller konfigurer den i Langscapes indstillinger.",
  "demo.proto.apaDesc": "En rekonstrueret urform, der bruges af demoopskriften.",
};
