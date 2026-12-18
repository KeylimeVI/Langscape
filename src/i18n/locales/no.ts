import type { TranslationCatalog } from "../types";

export const no: TranslationCatalog = {
  // Common
  "common.cancel": "Avbryt",
  "common.ok": "OK",
  "common.continue": "Fortsett",
  "common.save": "Lagre",
  "common.delete": "Slett",
  "common.remove": "Fjern",
  "common.insert": "Sett inn",
  "common.search": "Søk",
  "common.settings": "Innstillinger",
  "common.advanced": "Avansert",
  "common.retry": "Prøv på nytt",
  "common.back": "Tilbake",
  "common.checking": "Sjekker…",
  "common.notFound": "ikke funnet",

  // Commands
  "commands.insertFontSpan": "Sett inn tekst med egendefinert skrifttype",
  "commands.insertSyntaxTree": "Sett inn syntakstre",
  "commands.mergeTableCells": "Slå sammen tabellceller",
  "commands.splitTableCell": "Del sammenslått tabellcelle",
  "commands.rescanFonts": "Skann hvelvskrifttyper på nytt",
  "commands.createStarterVault": "Opprett starthvelv",
  "commands.openSettings": "Åpne innstillinger",
  "commands.createSoundChangeFile": "Opprett lydendringsfil",
  "commands.createRecipe": "Opprett oppskrift",

  // Context menus
  "menus.syntaxTree": "Syntakstre",
  "menus.newLexurgyFile": "Ny Lexurgy-fil",
  "menus.newRecipe": "Ny oppskrift",
  "menus.mergeCells": "Slå sammen celler",
  "menus.splitCells": "Del celler",

  // Notices & desktop defaults
  "notices.openMarkdownForFont":
    "Åpne et Markdown-notat for å sette inn tekst med egendefinert skrifttype.",
  "notices.noFontsLoaded":
    "Ingen skrifttyper er lastet inn. Legg en skrifttypefil hvor som helst i hvelvet.",
  "notices.openMarkdownForTree":
    "Åpne et Markdown-notat for å sette inn et syntakstre.",
  "notices.loadedFontsOne": "Langscape lastet inn 1 skrifttype.",
  "notices.loadedFontsMany": "Langscape lastet inn {count} skrifttyper.",
  "notices.createStarterVaultFailed": "Kunne ikke opprette starthvelvet: {error}",
  "notices.createFileFailed": "Kunne ikke opprette .{extension}-fil: {error}",
  "desktop.defaultSoundChangeFileName": "Lydendringer",
  "desktop.defaultRecipeFileName": "Oppskrift",

  // Settings
  "settings.fonts.heading": "Skrifttyper",
  "settings.fonts.vaultFontsName": "Hvelvskrifttyper",
  "settings.fonts.vaultFontsDesc":
    "Skrifttyper oppdages overalt i hvelvet. Angi et kort kallenavn for å bruke {nickname: text} i notater.",
  "settings.fonts.rescan": "Skann på nytt",
  "settings.fonts.discoveredName": "Oppdagede skrifttyper",
  "settings.fonts.loadedOne": "1 skrifttype lastet inn.",
  "settings.fonts.loadedMany": "{count} skrifttyper lastet inn.",
  "settings.fonts.empty":
    "Ingen skrifttyper funnet. Legg en .ttf/.otf/.woff/.woff2-fil hvor som helst i hvelvet, og trykk på Skann på nytt.",
  "settings.fonts.sourceVault": "hvelv",
  "settings.fonts.sourceWeb": "nett",
  "settings.fonts.loadError": "Kunne ikke laste inn skrifttypen: {error}",
  "settings.fonts.setNicknameAria": "Angi kallenavn for skrifttype",
  "settings.fonts.moreOptionsAria": "Flere valg for {name}",
  "settings.fonts.disableHeaderBold": "Deaktiver fet skrift i overskrifter",
  "settings.fonts.deleteFontAria": "Slett skrifttype",
  "settings.fonts.removeFontAria": "Fjern skrifttype",
  "settings.fonts.nicknameModalTitle": "Skrifttypekallenavn",
  "settings.fonts.nicknameModalDesc":
    "En kort kode for {nickname: text}. Bruk bokstaver, tall, understreker eller bindestreker; la feltet stå tomt for å bruke navnet på skrifttypen.",
  "settings.fonts.nicknameInvalid":
    "Kallenavn kan bare inneholde bokstaver, tall, understreker og bindestreker.",
  "settings.fonts.nicknameInUse": "Det skrifttypekallenavnet er allerede i bruk.",
  "settings.fonts.deleteConfirmTitle": "Slett «{name}»?",
  "settings.fonts.removeConfirmTitle": "Fjern «{name}»?",
  "settings.fonts.deleteConfirmBody": "Dette flytter «{path}» til papirkurven.",
  "settings.fonts.removeConfirmBody":
    "Dette fjerner skrifttypeoppføringen fra Langscapes innstillinger.",
  "settings.fonts.deletedNotice": "Slettet «{name}».",
  "settings.fonts.removedNotice": "Fjernet «{name}».",
  "settings.fonts.deleteFailedNotice": "Kunne ikke slette skrifttypen: {error}",
  "settings.lexurgy.heading": "Lexurgy",
  "settings.lexurgy.statusName": "Lexurgy-status",
  "settings.lexurgy.openReleases": "Åpne offisielle Lexurgy-utgivelser",
  "settings.lexurgy.testButton": "Test",
  "settings.lexurgy.testSuccess": "Lexurgy fungerer ({version}).",
  "settings.lexurgy.testFailed": "Lexurgy-test mislyktes: {error}",
  "settings.lexurgy.javaPathName": "Java-sti",
  "settings.lexurgy.javaPathDesc": "Tomt felt bruker JAVA_HOME eller java i PATH.",
  "settings.lexurgy.lexurgyPathName": "Lexurgy-sti",
  "settings.lexurgy.lexurgyPathDesc": "Installasjonsmappe, bin-skript eller .jar.",
  "settings.lexurgy.thirdPartyName": "Tredjepartsvarsel",
  "settings.lexurgy.thirdPartyDesc":
    "Lexurgy er et separat GPL-3.0-program og følger ikke med Langscape.",
  "settings.lexurgy.desktopOnly":
    "Lexurgy og lydendringsoppskrifter er kun tilgjengelige på datamaskin.",
  "settings.lexurgy.getJava": "Hent Java",

  // Fonts
  "fonts.picker.title": "Sett inn tekst med egendefinert skrifttype",
  "fonts.picker.desc":
    "Velg en skrifttype fra hvelvet ditt. Den innsatte syntaksen fungerer i Live-forhåndsvisning, Lesevisning og eksportert HTML.",
  "fonts.picker.filterPlaceholder": "Filtrer skrifttyper…",
  "fonts.picker.noMatches": "Ingen skrifttyper samsvarer med søket.",
  "fonts.picker.empty":
    "Ingen skrifttyper funnet ennå. Legg en .ttf/.otf/.woff/.woff2-fil hvor som helst i hvelvet.",
  "fonts.picker.vaultFont": "hvelvskrifttype",
  "fonts.picker.webFont": "nettskrifttype",
  "fonts.render.editPlaceholderTitle": "Rediger tekst for {name}",
  "fonts.render.typeToPreview": "Skriv for å forhåndsvise…",
  "fonts.manager.fileNotFound": "Egendefinert skrifttypefil ikke funnet: {path}",
  "fonts.manager.couldNotRead": "Kunne ikke lese {path}: {error}",
  "fonts.manager.sourceUnreadable": "Skrifttypekilden kunne ikke leses.",
  "fonts.manager.unknownError": "Ukjent skrifttypefeil",

  // Path picker
  "pathPicker.noMatches": "Ingen treff",
  "pathPicker.create": "Opprett «{path}»",

  // Syntax trees
  "tree.addChildNode": "Legg til barnenode",
  "tree.addSubtext": "Legg til undertekst",
  "tree.editSubtext": "Rediger undertekst",
  "tree.addNodeSubtextAria": "Legg til undertekst for node",
  "tree.editNodeSubtextAria": "Rediger undertekst for node",
  "tree.subtextPlaceholder": "trekk",
  "tree.deleteNode": "Slett node",
  "tree.deleteTree": "Slett tre",
  "tree.alignLeft": "Venstrejuster tre",
  "tree.alignCenter": "Midtstill tre",
  "tree.confirmDeleteTitle": "Slett deltre?",
  "tree.thisNode": "denne noden",
  "tree.confirmDeleteBodyOne": "Slett «{label}» og dens 1 undernode?",
  "tree.confirmDeleteBodyMany": "Slett «{label}» og dens {count} undernoder?",
  "tree.drag.hint": "Slipp på en etikett eller en sidemarkering",
  "tree.drag.child": "Legg til som siste barnenode",
  "tree.drag.before": "Sett inn før",
  "tree.drag.after": "Sett inn etter",

  // Tables
  "table.error.cursorNotInTable": "Plasser markøren i en Markdown-tabell først.",
  "table.error.selectionOutsideTable":
    "Markeringen må holdes innenfor én enkelt Markdown-tabell.",
  "table.error.selectAtLeastTwo": "Velg minst to celler for å slå sammen.",
  "table.error.notMerged": "Denne cellen er ikke slått sammen.",
  "table.error.noCellLeft": "Det er ingen celle til venstre.",
  "table.error.noCellRight": "Det er ingen celle til høyre.",
  "table.error.noCellUp": "Det er ingen celle over.",
  "table.error.noCellDown": "Det er ingen celle under.",

  // Sound changes & test bench
  "soundchange.viewTitle": "Lydendringer",
  "soundchange.notChecked": "Ikke kontrollert",
  "soundchange.resizerAria": "Endre størrelsen på testbenken",
  "soundchange.resizerTitle":
    "Dra for å endre størrelsen på testbenken · dobbeltklikk for å tilbakestille",
  "soundchange.compiles": "Kompilerer",
  "soundchange.validLexurgy": "Gyldig Lexurgy-fil",
  "soundchange.errorStatus": "Feil",
  "soundchange.errorStatusLine": "Feil · linje {line}",
  "soundchange.invalidFile": "Ugyldig Lexurgy-fil",
  "soundchange.lineLabel": "Linje {line}",
  "soundchange.lineError": "Linje {line}: {message}",
  "soundchange.clickToJumpError": "Klikk for å hoppe til feilen",
  "soundchange.testBench": "Testbenk",
  "soundchange.runAria": "Bruk lydendringer på testordene",
  "soundchange.run": "Kjør",
  "soundchange.running": "Kjører…",
  "soundchange.docsAria": "Åpne Lexurgy-dokumentasjon",
  "soundchange.docs": "Dokumentasjon",
  "soundchange.openDocsFailed": "Kunne ikke åpne fanen Lexurgy-dokumentasjon.",
  "soundchange.words": "Ord",
  "soundchange.fromRule": "Fra regel",
  "soundchange.allRules": "Alle regler",
  "soundchange.stopBefore": "Stopp før",
  "soundchange.endOfFile": "Slutt på filen",
  "soundchange.traceAppliedRules": "Spor anvendte regler",
  "soundchange.checkingLexurgy": "Sjekker Lexurgy…",
  "soundchange.lexurgyReady": "Lexurgy klar",
  "soundchange.lexurgyReadyVersion": "Lexurgy klar · {version}",
  "soundchange.lexurgyNotFound": "Lexurgy ikke funnet",
  "soundchange.lexurgyUnavailable": "Lexurgy utilgjengelig",
  "soundchange.enterWordError": "Skriv inn minst ett ord for å teste.",
  "soundchange.tooManyWordsError":
    "For mange ord ({count}); testbenken er begrenset til {max}.",
  "soundchange.emptyFileError": "Lydendringsfilen er tom.",
  "soundchange.lexurgyRequired": "Lexurgy kreves",
  "soundchange.whatIsLexurgy": "Hva er Lexurgy?",
  "soundchange.tableInput": "Inndata",
  "soundchange.tableOutput": "Utdata",
  "soundchange.tableTrace": "Sporing",
  "soundchange.showTraceForAria": "Vis sporing for {word}",
  "soundchange.noTraceCollected":
    "Ingen sporing ble samlet inn for denne kjøringen. Kjør på nytt med «Spor anvendte regler» aktivert.",
  "soundchange.noRulesChanged": "Ingen regler endret de valgte ordene.",
  "soundchange.scrollTraceLeft": "Rull sporing mot venstre",
  "soundchange.scrollTraceRight": "Rull sporing mot høyre",
  "soundchange.traceTableAria":
    "Sporingstabell; rull sideveis for å se flere ord",
  "soundchange.traceTableTitle": "Rull sideveis for å se flere ord",
  "soundchange.tableIteration": "Iterasjon",

  // Lexurgy docs & environment
  "lexurgy.setupHint":
    "Last ned og pakk ut den offisielle Lexurgy-CLI selv, og angi deretter Lexurgy-stien i Langscapes innstillinger eller legg til lexurgy i PATH.",
  "lexurgy.docs.title": "Lexurgy-dokumentasjon",
  "lexurgy.docs.contents": "Innhold",
  "lexurgy.docs.jumpToSection": "Hopp til seksjon",
  "lexurgy.docs.viewOnline": "Vis på nett",
  "lexurgy.docs.loading": "Laster inn Lexurgy-dokumentasjon…",
  "lexurgy.docs.loadFailed":
    "Kunne ikke laste inn Lexurgy-dokumentasjonen. Sjekk tilkoblingen din, prøv på nytt, eller bruk Vis på nett.",
  "lexurgy.docs.inputWords": "Inndataord",
  "lexurgy.docs.examplesUnavailable":
    "Eksempler er ikke tilgjengelige i denne fanen. ",
  "lexurgy.docs.viewInteractiveOnline": "Vis de interaktive eksemplene på nett",
  "lexurgy.docs.noArticle": "Den offisielle håndboken returnerte ingen artikkel.",
  "lexurgy.error.desktopOnly": "Lexurgy er bare tilgjengelig på datamaskin.",
  "lexurgy.error.javaNotFound":
    "Java ble ikke funnet. Lexurgy anbefaler Java 17 eller nyere. Installer en JRE, og angi stien i Langscapes innstillinger (eller legg til java i PATH).",
  "lexurgy.error.configuredPathUnusable":
    "Den konfigurerte Lexurgy-stien kunne ikke brukes: {path}",
  "lexurgy.error.notFound":
    "Lexurgy ble ikke funnet. Last ned og pakk ut den offisielle CLI separat, eller pek Langscape til en eksisterende installasjon i innstillingene.",
  "lexurgy.error.notInstalled": "Lexurgy er ikke installert.",
  "lexurgy.error.notInstalledHint":
    "Lexurgy er ikke installert. Last det ned separat, og konfigurer deretter stien i Langscapes innstillinger.",
  "lexurgy.error.serverStopped": "Lexurgy-tjeneren ble stoppet.",
  "lexurgy.error.startTimeout":
    "Lexurgy startet ikke innen {seconds} sekunder. Kontroller stiene til Java og Lexurgy i Langscapes innstillinger.",
  "lexurgy.error.responseTimeout":
    "Lexurgy brukte mer enn {seconds} sekunder på å svare. Prosessen er startet på nytt.",
  "lexurgy.error.unexpectedApplyResponse":
    "Lexurgy returnerte et uventet svar på en forespørsel om bruk.",
  "lexurgy.error.writeFailed": "Kunne ikke skrive til Lexurgy: {error}",
  "lexurgy.error.exitedUnexpectedly":
    "Lexurgy-prosessen ble avsluttet uventet ({reason}). Kontroller at Java og Lexurgy er riktig installert.",
  "lexurgy.error.unknownReason": "ukjent",
  "lexurgy.error.commandNotFound":
    "Kunne ikke finne «{command}». Installer Lexurgy eller angi stiene til Java/Lexurgy i innstillingene.",
  "lexurgy.error.couldNotStart": "Kunne ikke starte Lexurgy ({command}): {error}",
  "lexurgy.error.unknownProtocolError": "Ukjent Lexurgy-feil",
  "lexurgy.install.onPath": "Lexurgy i PATH ({path})",
  "lexurgy.install.existing": "Eksisterende Lexurgy",
  "lexurgy.install.existingVersion": "Eksisterende Lexurgy {version}",
  "lexurgy.install.jar": "Lexurgy-jar ({path})",
  "lexurgy.install.executable": "Kjørbar Lexurgy-fil ({path})",

  // Recipes
  "recipe.title": "Lydendringsoppskrift",
  "recipe.subtitle":
    "Bruk en ordnet rekke lydendringer på en egenskap i ordnotatene dine.",
  "recipe.settingsAria": "Oppskriftsinnstillinger",
  "recipe.section.inputTitle": "Inndata",
  "recipe.section.inputHint":
    "Velg en mappe, og transformer deretter notattitler eller en tekstegenskap.",
  "recipe.inputFolder": "Inndatamappe",
  "recipe.chooseInputFolder": "Velg inndatamappe",
  "recipe.property": "Egenskap",
  "recipe.section.changesTitle": "Lydendringer",
  "recipe.section.changesHint":
    "Filer kjøres ovenfra og ned. Hvert trinn kan hoppe over enkeltregler.",
  "recipe.addSoundChangesButton": "Legg til lydendringer…",
  "recipe.addSoundChangesTitle": "Legg til lydendringer",
  "recipe.section.outputTitle": "Utdata",
  "recipe.section.outputHint":
    "Skriver kopier av samsvarende notater til en separat mappe. Hver kjøring erstatter utdatanotater med samme filnavn.",
  "recipe.outputFolder": "Utdatamappe",
  "recipe.chooseOutputFolder": "Velg utdatamappe",
  "recipe.runButton": "Kjør oppskrift",
  "recipe.recovery.title": "Denne oppskriften kunne ikke leses",
  "recipe.recovery.desc":
    "Oppskriftsfiler bruker JSON, ikke YAML. Rett opp kildekoden nedenfor, eller tøm den for å begynne på nytt. Ingenting lagres før du bruker lesbar kildekode.",
  "recipe.recovery.sourceAria": "Oppskriftskildekode",
  "recipe.recovery.applySource": "Bruk kildekode",
  "recipe.vaultRoot": "Hvelvrot (/)",
  "recipe.chooseFolder": "Velg mappe…",
  "recipe.folderAriaValue": "{label}: {path}",
  "recipe.searchFoldersOrNew": "Søk i mapper eller skriv inn en ny sti…",
  "recipe.searchFolders": "Søk i mapper…",
  "recipe.searchLscFiles": "Søk i .lsc-filer…",
  "recipe.choosePropertyOption": "Velg tittel eller egenskap…",
  "recipe.noteTitleOption": "Notattittel (filnavn)",
  "recipe.hint.titleTarget":
    "Endrer filnavnet på hver kopi, ikke innholdet i den.",
  "recipe.hint.findingProperties": "Finner tekstegenskaper…",
  "recipe.hint.propertyUnavailable": "«{property}» er ikke tilgjengelig i denne mappen.",
  "recipe.hint.noPropertiesFound":
    "Ingen utfylte tekstegenskaper funnet i notatene i denne mappen.",
  "recipe.hint.chooseInputForProperties":
    "Velg en inndatamappe for å se tekstegenskapene i den.",
  "recipe.hint.addLscToRun":
    "Legg til minst én .lsc-fil for å kjøre oppskriften.",
  "recipe.moveChangeUp": "Flytt {path} (trinn {step}) opp",
  "recipe.moveChangeDown": "Flytt {path} (trinn {step}) ned",
  "recipe.removeChange": "Fjern {path} (trinn {step})",
  "recipe.rulesSkipped": " · {count} hoppet over",
  "recipe.readingRules": "Leser regler…",
  "recipe.uncheckRuleHint":
    "Fjern avmerkingen for en regel for å hoppe over den i dette trinnet.",
  "recipe.noNamedRules": "Ingen navngitte regler funnet i denne filen.",
  "recipe.savedRulesMissing": "Lagrede regler ble ikke lenger funnet: {rules}.",
  "recipe.clearMissingRules": "Fjern manglende regler",
  "recipe.blocker.chooseInput": "Velg en inndatamappe.",
  "recipe.blocker.findingProperties": "Finner egenskaper…",
  "recipe.blocker.couldNotReadProperties":
    "Kunne ikke lese egenskaper fra inndatamappen.",
  "recipe.blocker.chooseProperty": "Velg notattittelen eller en tekstegenskap.",
  "recipe.blocker.addChange": "Legg til en lydendringsfil.",
  "recipe.blocker.chooseOutput": "Velg en utdatamappe.",
  "recipe.blocker.sameFolders":
    "Velg en utdatamappe som er forskjellig fra inndatamappen.",
  "recipe.status.running": "Kjører oppskrift…",
  "recipe.status.waiting": "Venter på forrige kjøring…",
  "recipe.status.ready": "Klar til å kjøre.",
  "recipe.result.wroteOne": "Skrev 1 notat.",
  "recipe.result.wroteMany": "Skrev {count} notater.",
  "recipe.result.wroteOneWithSkipped": "Skrev 1 notat · {skipped} hoppet over.",
  "recipe.result.wroteManyWithSkipped": "Skrev {count} notater · {skipped} hoppet over.",
  "recipe.error.noLscFiles": "Ingen .lsc-filer funnet i hvelvet.",
  "recipe.error.lscNotFound": "Denne lydendringsfilen ble ikke funnet.",
  "recipe.error.chooseFolders":
    "Velg en inndata- og en utdatamappe før du kjører oppskriften.",
  "recipe.error.chooseProperty":
    "Velg notattittelen eller en tekstegenskap i frontmatter før du kjører oppskriften.",
  "recipe.error.addChange":
    "Legg til en lydendringsfil før du kjører oppskriften.",
  "recipe.error.differentFolders":
    "Inndata- og utdatamappen i oppskriften må være forskjellige.",
  "recipe.error.lscMissing": "Lydendringsfil (.lsc) ikke funnet.",
  "recipe.error.lexurgyResultCount":
    "Lexurgy returnerte ikke ett tekstresultat for hver av de {count} inndataverdiene.",
  "recipe.error.inputFolderMissing": "Inndatamappen «{path}» finnes ikke.",
  "recipe.error.invalidVaultPath": "Ugyldig hvelvsti «{path}».",
  "recipe.error.outputFolderOccupied":
    "Utdatamappestien «{path}» er opptatt av en fil.",
  "recipe.error.duplicateOutput":
    "Mer enn ett inndatanotat ville opprettet «{path}».",
  "recipe.error.outputNotOrdinaryFile":
    "Utdatastien «{path}» er ikke en vanlig fil; oppskriften erstatter den ikke.",
  "recipe.error.outputNotWritableNote":
    "Utdatastien «{path}» finnes allerede, men er ikke et skrivbart Markdown-notat.",
  "recipe.error.invalidTitleEmpty":
    "Ugyldig notattittel {title}: den er tom eller består bare av mellomrom.",
  "recipe.error.invalidTitleDot":
    "Ugyldig notattittel {title}: den begynner med et punktum, som Obsidian behandler som skjult.",
  "recipe.error.invalidTitleIllegalChar":
    "Ugyldig notattittel {title}: den inneholder et tegn som ikke er tillatt i filnavn.",
  "recipe.error.invalidTitleReserved":
    "Ugyldig notattittel {title}: det er et reservert enhetsnavn.",
  "recipe.error.invalidTitleTooLong":
    "Ugyldig notattittel {title}: filnavnet overskrider 255 byte.",
  "recipe.error.yamlLocateFailed": "Kunne ikke finne den valgte YAML-verdien.",
  "recipe.error.yamlAnchorReferenced":
    "Den valgte YAML-verdien er et anker som brukes et annet sted i notatet.",
  "recipe.error.yamlReplaceFailed":
    "Kunne ikke trygt erstatte den valgte YAML-teksten.",
  "recipe.error.folderIsLink":
    "Mappen «{path}» er en kobling. Velg den opprinnelige plasseringen i stedet.",
  "recipe.error.folderOccupied": "Mappestien «{path}» er opptatt av en fil.",
  "recipe.error.folderNestedVault":
    "Mappen «{path}» tilhører et annet Obsidian-hvelv.",
  "recipe.error.disabledRuleNotFound": "Deaktivert regel «{name}» ble ikke funnet.",
  "recipe.error.ambiguousRuleBody":
    "Kan ikke identifisere regelkroppen for «{name}» på linje {line}.",
  "recipe.error.invalidJson": "Ugyldig oppskrifts-JSON: {error}",
  "recipe.error.expectedObject": "Ugyldig oppskrift: forventet et JSON-objekt.",
  "recipe.error.invalidTarget":
    'Ugyldig oppskrift: target må være "title" hvis det er angitt.',
  "recipe.error.invalidFolders":
    'Ugyldig oppskrift: inputFolder og outputFolder må være stier ("/" for hvelvroten) eller null.',
  "recipe.error.invalidProperty": "Ugyldig oppskrift: property må være tekst.",
  "recipe.error.invalidChanges": "Ugyldig oppskrift: changes må være en matrise.",
  "recipe.error.invalidChangeItem":
    "Ugyldig oppskrift: endring {index} trenger en filsti og en disabledRules-matrise med regelnavn.",

  // Starter vault / demo
  "demo.noticeDesktop":
    "Langscape-starthvelv opprettet. Åpne Demo.recipe og trykk på Kjør oppskrift.",
  "demo.noticeMobile":
    "Langscape-starthvelv opprettet. Prøv demonotatene for skrifttyper og syntakstrær.",
  "demo.tree.heading": "Syntakstrær",
  "demo.tree.intro": "Et tre står på sin egen Markdown-linje:",
  "demo.tree.desktopTip":
    "Skrifttyper vises i nodeetiketter. Hold pekeren over en node for knapper for å legge til og slette, klikk på en etikett for å gi den nytt navn, dra en node for å flytte deltreet, og bruk bryteren øverst til høyre for å justere treet.",
  "demo.tree.mobileTip":
    "Skrifttyper vises i nodeetiketter. Bytt til Lesevisning for å se det gjengitte treet.",
  "demo.font.heading": "Egendefinerte skriftsystemer",
  "demo.font.intro1":
    "Langscape laster inn enhver `.ttf`-, `.otf`-, `.woff`- eller `.woff2`-fil i hvelvet og gir den en CSS-skrifttypefamilie.",
  "demo.font.intro2":
    "Bruk den innebygde syntaksen nedenfor i Live-forhåndsvisning eller Lesevisning:",
  "demo.font.rendersAs":
    "`{Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}` gjengis som {Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}.",
  "demo.font.frontmatterIntro":
    "Bruk frontmatter for å angi en skrifttype for et helt notat:",
  "demo.font.commandTip":
    "Prøv kommandoen **Langscape: {command}** for å velge en skrifttype visuelt.",
  "demo.readme.heading": "Langscape-demo",
  "demo.readme.intro":
    "Denne mappen ble opprettet med kommandoen **Langscape: {command}**.",
  "demo.readme.recipeItem":
    "- `Recipes/Demo.recipe` — bruker Lexurgy-endringer på egenskapen `word`.",
  "demo.readme.protoItem":
    "- `Words/Proto` — ett notat per protoord, med `word:` i frontmatter.",
  "demo.readme.changesItem": "- `Changes/Demo.lsc` — Lexurgy-lydendringer.",
  "demo.readme.fontFileItem":
    "- `Fonts/NotoSansGothic-Regular.ttf` — en OFL-skrifttype som brukes i skrifttypedemoen.",
  "demo.readme.fontDemoItem":
    "- `Notes/Font demo.md` — innebygde `{nickname: text}`-eksempler.",
  "demo.readme.treeDemoItem":
    "- `Notes/Tree demo.md` — et syntakstre med en skrifttype i en nodeetikett.",
  "demo.readme.runTip":
    "Åpne oppskriften og trykk på **{runButton}**. Kopiene dukker opp i `Words/Modern`; protonotatene forblir urørt.",
  "demo.readme.installTip":
    "Installer den offisielle Lexurgy-CLI separat, og legg den deretter til i PATH eller konfigurer den i Langscapes innstillinger.",
  "demo.proto.apaDesc": "En rekonstruert urform som brukes av demooppskriften.",
};
