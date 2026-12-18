import type { TranslationCatalog } from "../types";

export const nl: TranslationCatalog = {
  // Common
  "common.cancel": "Annuleren",
  "common.ok": "OK",
  "common.continue": "Doorgaan",
  "common.save": "Opslaan",
  "common.delete": "Verwijderen",
  "common.remove": "Verwijderen",
  "common.insert": "Invoegen",
  "common.search": "Zoeken",
  "common.settings": "Instellingen",
  "common.advanced": "Geavanceerd",
  "common.retry": "Opnieuw proberen",
  "common.back": "Terug",
  "common.checking": "Controleren…",
  "common.notFound": "niet gevonden",

  // Commands
  "commands.insertFontSpan": "Tekst met aangepast lettertype invoegen",
  "commands.insertSyntaxTree": "Syntaxisboom invoegen",
  "commands.mergeTableCells": "Tabelcellen samenvoegen",
  "commands.splitTableCell": "Samengevoegde tabelcel splitsen",
  "commands.rescanFonts": "Lettertypen in kluis opnieuw scannen",
  "commands.createStarterVault": "Startkluis maken",
  "commands.openSettings": "Instellingen openen",
  "commands.createSoundChangeFile": "Klankveranderingsbestand maken",
  "commands.createRecipe": "Recept maken",

  // Context menus
  "menus.syntaxTree": "Syntaxisboom",
  "menus.newLexurgyFile": "Nieuw Lexurgy-bestand",
  "menus.newRecipe": "Nieuw recept",
  "menus.mergeCells": "Cellen samenvoegen",
  "menus.splitCells": "Cellen splitsen",

  // Notices & desktop defaults
  "notices.openMarkdownForFont":
    "Open een Markdown-notitie om tekst met een aangepast lettertype in te voegen.",
  "notices.noFontsLoaded":
    "Er zijn geen lettertypen geladen. Plaats ergens in de kluis een lettertypebestand.",
  "notices.openMarkdownForTree":
    "Open een Markdown-notitie om een syntaxisboom in te voegen.",
  "notices.loadedFontsOne": "Langscape heeft 1 lettertype geladen.",
  "notices.loadedFontsMany": "Langscape heeft {count} lettertypen geladen.",
  "notices.createStarterVaultFailed": "Kan de startkluis niet maken: {error}",
  "notices.createFileFailed": "Kan .{extension}-bestand niet maken: {error}",
  "desktop.defaultSoundChangeFileName": "Klankveranderingen",
  "desktop.defaultRecipeFileName": "Recept",

  // Settings
  "settings.fonts.heading": "Lettertypen",
  "settings.fonts.vaultFontsName": "Lettertypen in kluis",
  "settings.fonts.vaultFontsDesc":
    "Lettertypen worden overal in de kluis gevonden. Stel een korte bijnaam in om {nickname: text} in notities te gebruiken.",
  "settings.fonts.rescan": "Opnieuw scannen",
  "settings.fonts.discoveredName": "Gevonden lettertypen",
  "settings.fonts.loadedOne": "1 lettertype geladen.",
  "settings.fonts.loadedMany": "{count} lettertypen geladen.",
  "settings.fonts.empty":
    "Geen lettertypen gevonden. Plaats ergens in de kluis een .ttf/.otf/.woff/.woff2-bestand en klik op Opnieuw scannen.",
  "settings.fonts.sourceVault": "kluis",
  "settings.fonts.sourceWeb": "web",
  "settings.fonts.loadError": "Kan lettertype niet laden: {error}",
  "settings.fonts.setNicknameAria": "Bijnaam voor lettertype instellen",
  "settings.fonts.moreOptionsAria": "Meer opties voor {name}",
  "settings.fonts.disableHeaderBold": "Vetgedrukt in koppen uitschakelen",
  "settings.fonts.deleteFontAria": "Lettertype verwijderen",
  "settings.fonts.removeFontAria": "Lettertype weghalen",
  "settings.fonts.nicknameModalTitle": "Bijnaam lettertype",
  "settings.fonts.nicknameModalDesc":
    "Een korte code voor {nickname: text}. Gebruik letters, cijfers, underscores of koppeltekens; laat leeg om de naam van het lettertype te gebruiken.",
  "settings.fonts.nicknameInvalid":
    "Bijnamen mogen alleen letters, cijfers, underscores en koppeltekens bevatten.",
  "settings.fonts.nicknameInUse": "Deze bijnaam voor een lettertype is al in gebruik.",
  "settings.fonts.deleteConfirmTitle": "‘{name}’ verwijderen?",
  "settings.fonts.removeConfirmTitle": "‘{name}’ weghalen?",
  "settings.fonts.deleteConfirmBody": "Hiermee wordt ‘{path}’ naar de prullenbak verplaatst.",
  "settings.fonts.removeConfirmBody":
    "Hiermee wordt het lettertype uit de instellingen van Langscape verwijderd.",
  "settings.fonts.deletedNotice": "‘{name}’ verwijderd.",
  "settings.fonts.removedNotice": "‘{name}’ weggehaald.",
  "settings.fonts.deleteFailedNotice": "Kan lettertype niet verwijderen: {error}",
  "settings.lexurgy.heading": "Lexurgy",
  "settings.lexurgy.statusName": "Lexurgy-status",
  "settings.lexurgy.openReleases": "Officiële Lexurgy-releases openen",
  "settings.lexurgy.testButton": "Testen",
  "settings.lexurgy.testSuccess": "Lexurgy werkt ({version}).",
  "settings.lexurgy.testFailed": "Lexurgy-test mislukt: {error}",
  "settings.lexurgy.javaPathName": "Java-pad",
  "settings.lexurgy.javaPathDesc": "Leeg gebruikt JAVA_HOME of java uit PATH.",
  "settings.lexurgy.lexurgyPathName": "Lexurgy-pad",
  "settings.lexurgy.lexurgyPathDesc": "Installatiemap, bin-script of .jar.",
  "settings.lexurgy.thirdPartyName": "Melding over software van derden",
  "settings.lexurgy.thirdPartyDesc":
    "Lexurgy is een afzonderlijk GPL-3.0-programma en wordt niet met Langscape meegeleverd.",
  "settings.lexurgy.desktopOnly":
    "Lexurgy en klankveranderingsrecepten zijn alleen beschikbaar op desktop.",
  "settings.lexurgy.getJava": "Java downloaden",

  // Fonts
  "fonts.picker.title": "Tekst met aangepast lettertype invoegen",
  "fonts.picker.desc":
    "Kies een lettertype uit je kluis. De ingevoegde opmaak werkt in Live-voorvertoning, Leesweergave en geëxporteerde HTML.",
  "fonts.picker.filterPlaceholder": "Lettertypen filteren…",
  "fonts.picker.noMatches": "Geen lettertypen komen overeen met deze zoekopdracht.",
  "fonts.picker.empty":
    "Nog geen lettertypen gevonden. Plaats ergens in de kluis een .ttf/.otf/.woff/.woff2-bestand.",
  "fonts.picker.vaultFont": "kluislettertype",
  "fonts.picker.webFont": "weblettertype",
  "fonts.render.editPlaceholderTitle": "Tekst voor {name} bewerken",
  "fonts.render.typeToPreview": "Typ voor een voorvertoning…",
  "fonts.manager.fileNotFound": "Aangepast lettertypebestand niet gevonden: {path}",
  "fonts.manager.couldNotRead": "Kan {path} niet lezen: {error}",
  "fonts.manager.sourceUnreadable": "Lettertypebron kon niet worden gelezen.",
  "fonts.manager.unknownError": "Onbekende lettertypefout",

  // Path picker
  "pathPicker.noMatches": "Geen resultaten",
  "pathPicker.create": "‘{path}’ maken",

  // Syntax trees
  "tree.addChildNode": "Dochterknoop toevoegen",
  "tree.addSubtext": "Ondertekst toevoegen",
  "tree.editSubtext": "Ondertekst bewerken",
  "tree.addNodeSubtextAria": "Ondertekst van knoop toevoegen",
  "tree.editNodeSubtextAria": "Ondertekst van knoop bewerken",
  "tree.subtextPlaceholder": "kenmerk",
  "tree.deleteNode": "Knoop verwijderen",
  "tree.deleteTree": "Boom verwijderen",
  "tree.alignLeft": "Boom links uitlijnen",
  "tree.alignCenter": "Boom centreren",
  "tree.confirmDeleteTitle": "Deelboom verwijderen?",
  "tree.thisNode": "deze knoop",
  "tree.confirmDeleteBodyOne": "‘{label}’ en de 1 afstammeling ervan verwijderen?",
  "tree.confirmDeleteBodyMany": "‘{label}’ en de {count} afstammelingen ervan verwijderen?",
  "tree.drag.hint": "Zet neer op een label of een zijmarkering",
  "tree.drag.child": "Toevoegen als laatste dochterknoop",
  "tree.drag.before": "Ervoor invoegen",
  "tree.drag.after": "Erna invoegen",

  // Tables
  "table.error.cursorNotInTable": "Plaats de cursor eerst in een Markdown-tabel.",
  "table.error.selectionOutsideTable":
    "De selectie moet binnen één Markdown-tabel blijven.",
  "table.error.selectAtLeastTwo": "Selecteer ten minste twee cellen om samen te voegen.",
  "table.error.notMerged": "Deze cel is niet samengevoegd.",
  "table.error.noCellLeft": "Er is geen cel links.",
  "table.error.noCellRight": "Er is geen cel rechts.",
  "table.error.noCellUp": "Er is geen cel erboven.",
  "table.error.noCellDown": "Er is geen cel eronder.",

  // Sound changes & test bench
  "soundchange.viewTitle": "Klankveranderingen",
  "soundchange.notChecked": "Niet gecontroleerd",
  "soundchange.resizerAria": "Grootte van de testbank wijzigen",
  "soundchange.resizerTitle":
    "Sleep om de grootte van de testbank aan te passen · dubbelklik om te herstellen",
  "soundchange.compiles": "Compileert",
  "soundchange.validLexurgy": "Geldig Lexurgy-bestand",
  "soundchange.errorStatus": "Fout",
  "soundchange.errorStatusLine": "Fout · regel {line}",
  "soundchange.invalidFile": "Ongeldig Lexurgy-bestand",
  "soundchange.lineLabel": "Regel {line}",
  "soundchange.lineError": "Regel {line}: {message}",
  "soundchange.clickToJumpError": "Klik om naar de fout te springen",
  "soundchange.testBench": "Testbank",
  "soundchange.runAria": "Klankveranderingen toepassen op de testwoorden",
  "soundchange.run": "Uitvoeren",
  "soundchange.running": "Bezig met uitvoeren…",
  "soundchange.docsAria": "Lexurgy-documentatie openen",
  "soundchange.docs": "Documentatie",
  "soundchange.openDocsFailed": "Kan het tabblad Lexurgy-documentatie niet openen.",
  "soundchange.words": "Woorden",
  "soundchange.fromRule": "Vanaf regel",
  "soundchange.allRules": "Alle regels",
  "soundchange.stopBefore": "Stoppen vóór",
  "soundchange.endOfFile": "Einde van bestand",
  "soundchange.traceAppliedRules": "Toegepaste regels bijhouden",
  "soundchange.checkingLexurgy": "Lexurgy controleren…",
  "soundchange.lexurgyReady": "Lexurgy gereed",
  "soundchange.lexurgyReadyVersion": "Lexurgy gereed · {version}",
  "soundchange.lexurgyNotFound": "Lexurgy niet gevonden",
  "soundchange.lexurgyUnavailable": "Lexurgy niet beschikbaar",
  "soundchange.enterWordError": "Voer ten minste één woord in om te testen.",
  "soundchange.tooManyWordsError":
    "Te veel woorden ({count}); de testbank is beperkt tot {max}.",
  "soundchange.emptyFileError": "Het klankveranderingsbestand is leeg.",
  "soundchange.lexurgyRequired": "Lexurgy is vereist",
  "soundchange.whatIsLexurgy": "Wat is Lexurgy?",
  "soundchange.tableInput": "Invoer",
  "soundchange.tableOutput": "Uitvoer",
  "soundchange.tableTrace": "Verloop",
  "soundchange.showTraceForAria": "Verloop voor {word} tonen",
  "soundchange.noTraceCollected":
    "Er is geen verloop vastgelegd voor deze uitvoering. Voer opnieuw uit met ‘Toegepaste regels bijhouden’ ingeschakeld.",
  "soundchange.noRulesChanged": "Geen enkele regel heeft de geselecteerde woorden gewijzigd.",
  "soundchange.scrollTraceLeft": "Verloop naar links schuiven",
  "soundchange.scrollTraceRight": "Verloop naar rechts schuiven",
  "soundchange.traceTableAria":
    "Verlooptabel; schuif opzij om meer woorden te zien",
  "soundchange.traceTableTitle": "Schuif opzij om meer woorden te zien",
  "soundchange.tableIteration": "Iteratie",

  // Lexurgy docs & environment
  "lexurgy.setupHint":
    "Download en pak de officiële Lexurgy-CLI zelf uit, stel daarna het Lexurgy-pad in bij de instellingen van Langscape of voeg lexurgy toe aan PATH.",
  "lexurgy.docs.title": "Lexurgy-documentatie",
  "lexurgy.docs.contents": "Inhoud",
  "lexurgy.docs.jumpToSection": "Naar sectie springen",
  "lexurgy.docs.viewOnline": "Online bekijken",
  "lexurgy.docs.loading": "Lexurgy-documentatie laden…",
  "lexurgy.docs.loadFailed":
    "Kan de Lexurgy-documentatie niet laden. Controleer je verbinding, probeer opnieuw of gebruik Online bekijken.",
  "lexurgy.docs.inputWords": "Invoerwoorden",
  "lexurgy.docs.examplesUnavailable":
    "Voorbeelden zijn niet beschikbaar in dit tabblad. ",
  "lexurgy.docs.viewInteractiveOnline": "Bekijk de interactieve voorbeelden online",
  "lexurgy.docs.noArticle": "De officiële handleiding gaf geen artikel terug.",
  "lexurgy.error.desktopOnly": "Lexurgy is alleen beschikbaar op desktop.",
  "lexurgy.error.javaNotFound":
    "Java is niet gevonden. Lexurgy raadt Java 17 of nieuwer aan. Installeer een JRE en stel het pad in bij de instellingen van Langscape (of voeg java toe aan PATH).",
  "lexurgy.error.configuredPathUnusable":
    "Het ingestelde Lexurgy-pad is niet bruikbaar: {path}",
  "lexurgy.error.notFound":
    "Lexurgy is niet gevonden. Download en pak de officiële CLI afzonderlijk uit, of verwijs in de instellingen naar een bestaande installatie.",
  "lexurgy.error.notInstalled": "Lexurgy is niet geïnstalleerd.",
  "lexurgy.error.notInstalledHint":
    "Lexurgy is niet geïnstalleerd. Download het afzonderlijk en stel daarna het pad in bij de instellingen van Langscape.",
  "lexurgy.error.serverStopped": "De Lexurgy-server is gestopt.",
  "lexurgy.error.startTimeout":
    "Lexurgy startte niet binnen {seconds} seconden. Controleer de paden voor Java en Lexurgy in de instellingen van Langscape.",
  "lexurgy.error.responseTimeout":
    "Lexurgy deed er langer dan {seconds} seconden over om te reageren. Het proces is opnieuw opgestart.",
  "lexurgy.error.unexpectedApplyResponse":
    "Lexurgy gaf een onverwacht antwoord op een toepassingsverzoek.",
  "lexurgy.error.writeFailed": "Kan niet naar Lexurgy schrijven: {error}",
  "lexurgy.error.exitedUnexpectedly":
    "Het Lexurgy-proces is onverwacht afgesloten ({reason}). Controleer of Java en Lexurgy correct zijn geïnstalleerd.",
  "lexurgy.error.unknownReason": "onbekend",
  "lexurgy.error.commandNotFound":
    "Kan ‘{command}’ niet vinden. Installeer Lexurgy of stel de Java-/Lexurgy-paden in bij de instellingen.",
  "lexurgy.error.couldNotStart": "Kan Lexurgy ({command}) niet starten: {error}",
  "lexurgy.error.unknownProtocolError": "Onbekende Lexurgy-fout",
  "lexurgy.install.onPath": "Lexurgy in PATH ({path})",
  "lexurgy.install.existing": "Bestaande Lexurgy",
  "lexurgy.install.existingVersion": "Bestaande Lexurgy {version}",
  "lexurgy.install.jar": "Lexurgy-jar ({path})",
  "lexurgy.install.executable": "Uitvoerbaar Lexurgy-bestand ({path})",

  // Recipes
  "recipe.title": "Klankveranderingsrecept",
  "recipe.subtitle":
    "Pas een geordende reeks klankveranderingen toe op een eigenschap van je woordnotities.",
  "recipe.settingsAria": "Receptinstellingen",
  "recipe.section.inputTitle": "Invoer",
  "recipe.section.inputHint":
    "Kies een map en transformeer notitietitels of een teksteigenschap.",
  "recipe.inputFolder": "Invoermap",
  "recipe.chooseInputFolder": "Invoermap kiezen",
  "recipe.property": "Eigenschap",
  "recipe.section.changesTitle": "Klankveranderingen",
  "recipe.section.changesHint":
    "Bestanden worden van boven naar beneden uitgevoerd. Elke stap kan afzonderlijke regels overslaan.",
  "recipe.addSoundChangesButton": "Klankveranderingen toevoegen…",
  "recipe.addSoundChangesTitle": "Klankveranderingen toevoegen",
  "recipe.section.outputTitle": "Uitvoer",
  "recipe.section.outputHint":
    "Schrijft kopieën van overeenkomende notities naar een aparte map. Elke uitvoering vervangt uitvoernotities met dezelfde bestandsnaam.",
  "recipe.outputFolder": "Uitvoermap",
  "recipe.chooseOutputFolder": "Uitvoermap kiezen",
  "recipe.runButton": "Recept uitvoeren",
  "recipe.recovery.title": "Dit recept kon niet worden gelezen",
  "recipe.recovery.desc":
    "Receptbestanden gebruiken JSON, geen YAML. Corrigeer de broncode hieronder of wis deze om opnieuw te beginnen. Er wordt niets opgeslagen totdat je leesbare broncode toepast.",
  "recipe.recovery.sourceAria": "Receptbron",
  "recipe.recovery.applySource": "Bron toepassen",
  "recipe.vaultRoot": "Kluisroot (/)",
  "recipe.chooseFolder": "Map kiezen…",
  "recipe.folderAriaValue": "{label}: {path}",
  "recipe.searchFoldersOrNew": "Zoek mappen of typ een nieuw pad…",
  "recipe.searchFolders": "Mappen zoeken…",
  "recipe.searchLscFiles": ".lsc-bestanden zoeken…",
  "recipe.choosePropertyOption": "Kies titel of eigenschap…",
  "recipe.noteTitleOption": "Notitietitel (bestandsnaam)",
  "recipe.hint.titleTarget":
    "Wijzigt de bestandsnaam van elke kopie, niet de inhoud ervan.",
  "recipe.hint.findingProperties": "Teksteigenschappen zoeken…",
  "recipe.hint.propertyUnavailable": "‘{property}’ is niet beschikbaar in deze map.",
  "recipe.hint.noPropertiesFound":
    "Geen ingevulde teksteigenschappen gevonden in de notities van deze map.",
  "recipe.hint.chooseInputForProperties":
    "Kies een invoermap om de teksteigenschappen ervan te zien.",
  "recipe.hint.addLscToRun":
    "Voeg ten minste één .lsc-bestand toe om het recept uit te voeren.",
  "recipe.moveChangeUp": "{path} (stap {step}) omhoog verplaatsen",
  "recipe.moveChangeDown": "{path} (stap {step}) omlaag verplaatsen",
  "recipe.removeChange": "{path} (stap {step}) verwijderen",
  "recipe.rulesSkipped": " · {count} overgeslagen",
  "recipe.readingRules": "Regels lezen…",
  "recipe.uncheckRuleHint":
    "Vink een regel uit om deze in deze stap over te slaan.",
  "recipe.noNamedRules": "Geen benoemde regels gevonden in dit bestand.",
  "recipe.savedRulesMissing": "Opgeslagen regels niet meer gevonden: {rules}.",
  "recipe.clearMissingRules": "Ontbrekende regels wissen",
  "recipe.blocker.chooseInput": "Kies een invoermap.",
  "recipe.blocker.findingProperties": "Eigenschappen zoeken…",
  "recipe.blocker.couldNotReadProperties":
    "Kan de eigenschappen uit de invoermap niet lezen.",
  "recipe.blocker.chooseProperty": "Kies de notitietitel of een teksteigenschap.",
  "recipe.blocker.addChange": "Voeg een klankveranderingsbestand toe.",
  "recipe.blocker.chooseOutput": "Kies een uitvoermap.",
  "recipe.blocker.sameFolders":
    "Kies een uitvoermap die verschilt van de invoermap.",
  "recipe.status.running": "Recept uitvoeren…",
  "recipe.status.waiting": "Wachten op de vorige uitvoering…",
  "recipe.status.ready": "Klaar om uit te voeren.",
  "recipe.result.wroteOne": "1 notitie geschreven.",
  "recipe.result.wroteMany": "{count} notities geschreven.",
  "recipe.result.wroteOneWithSkipped": "1 notitie geschreven · {skipped} overgeslagen.",
  "recipe.result.wroteManyWithSkipped": "{count} notities geschreven · {skipped} overgeslagen.",
  "recipe.error.noLscFiles": "Geen .lsc-bestanden gevonden in de kluis.",
  "recipe.error.lscNotFound": "Dit klankveranderingsbestand is niet gevonden.",
  "recipe.error.chooseFolders":
    "Kies een invoer- en een uitvoermap voordat je het recept uitvoert.",
  "recipe.error.chooseProperty":
    "Kies de notitietitel of een frontmatter-teksteigenschap voordat je het recept uitvoert.",
  "recipe.error.addChange":
    "Voeg een klankveranderingsbestand toe voordat je het recept uitvoert.",
  "recipe.error.differentFolders":
    "De invoer- en uitvoermap van het recept moeten verschillend zijn.",
  "recipe.error.lscMissing": "Klankveranderingsbestand (.lsc) niet gevonden.",
  "recipe.error.lexurgyResultCount":
    "Lexurgy gaf niet één tekstresultaat terug voor elk van de {count} invoerwaarden.",
  "recipe.error.inputFolderMissing": "Invoermap ‘{path}’ bestaat niet.",
  "recipe.error.invalidVaultPath": "Ongeldig kluispad ‘{path}’.",
  "recipe.error.outputFolderOccupied":
    "Uitvoermappad ‘{path}’ is al bezet door een bestand.",
  "recipe.error.duplicateOutput": "Meer dan één invoernotitie zou ‘{path}’ aanmaken.",
  "recipe.error.outputNotOrdinaryFile":
    "Uitvoerpad ‘{path}’ is geen gewoon bestand; het recept vervangt dit niet.",
  "recipe.error.outputNotWritableNote":
    "Uitvoerpad ‘{path}’ bestaat al, maar is geen beschrijfbare Markdown-notitie.",
  "recipe.error.invalidTitleEmpty":
    "Ongeldige notitietitel {title}: deze is leeg of bevat alleen witruimte.",
  "recipe.error.invalidTitleDot":
    "Ongeldige notitietitel {title}: deze begint met een punt, die Obsidian als verborgen behandelt.",
  "recipe.error.invalidTitleIllegalChar":
    "Ongeldige notitietitel {title}: deze bevat een teken dat niet is toegestaan in bestandsnamen.",
  "recipe.error.invalidTitleReserved":
    "Ongeldige notitietitel {title}: dit is een gereserveerde apparaatnaam.",
  "recipe.error.invalidTitleTooLong":
    "Ongeldige notitietitel {title}: de bestandsnaam is langer dan 255 bytes.",
  "recipe.error.yamlLocateFailed": "Kan de geselecteerde YAML-waarde niet vinden.",
  "recipe.error.yamlAnchorReferenced":
    "De geselecteerde YAML-waarde is een anker dat elders in de notitie wordt gebruikt.",
  "recipe.error.yamlReplaceFailed":
    "Kan de geselecteerde YAML-tekst niet veilig vervangen.",
  "recipe.error.folderIsLink":
    "Map ‘{path}’ is een koppeling. Kies in plaats daarvan de oorspronkelijke locatie.",
  "recipe.error.folderOccupied": "Mappad ‘{path}’ is bezet door een bestand.",
  "recipe.error.folderNestedVault":
    "Map ‘{path}’ behoort tot een andere Obsidian-kluis.",
  "recipe.error.disabledRuleNotFound":
    "Uitgeschakelde regel ‘{name}’ is niet gevonden.",
  "recipe.error.ambiguousRuleBody":
    "Kan de inhoud van regel ‘{name}’ op regel {line} niet eenduidig bepalen.",
  "recipe.error.invalidJson": "Ongeldige recept-JSON: {error}",
  "recipe.error.expectedObject": "Ongeldig recept: JSON-object verwacht.",
  "recipe.error.invalidTarget":
    'Ongeldig recept: target moet, indien ingesteld, "title" zijn.',
  "recipe.error.invalidFolders":
    'Ongeldig recept: inputFolder en outputFolder moeten paden zijn ("/" voor de kluisroot) of null.',
  "recipe.error.invalidProperty": "Ongeldig recept: property moet tekst zijn.",
  "recipe.error.invalidChanges": "Ongeldig recept: changes moet een array zijn.",
  "recipe.error.invalidChangeItem":
    "Ongeldig recept: wijziging {index} vereist een bestandspad en een disabledRules-array met regelnamen.",

  // Starter vault / demo
  "demo.noticeDesktop":
    "Langscape-startkluis gemaakt. Open Demo.recipe en klik op Recept uitvoeren.",
  "demo.noticeMobile":
    "Langscape-startkluis gemaakt. Probeer de demonotities voor lettertypen en syntaxisbomen.",
  "demo.tree.heading": "Syntaxisbomen",
  "demo.tree.intro": "Een boom staat op zijn eigen Markdown-regel:",
  "demo.tree.desktopTip":
    "Lettertypen worden weergegeven in knooplabels. Beweeg over een knoop voor de knoppen voor toevoegen en verwijderen, klik op een label om het te hernoemen, sleep een knoop om de deelboom te verplaatsen en gebruik de schakelaar rechtsboven om de boom uit te lijnen.",
  "demo.tree.mobileTip":
    "Lettertypen worden weergegeven in knooplabels. Schakel over naar Leesweergave om de weergegeven boom te zien.",
  "demo.font.heading": "Aangepaste schriftsystemen",
  "demo.font.intro1":
    "Langscape laadt elk `.ttf`-, `.otf`-, `.woff`- of `.woff2`-bestand in de kluis en kent er een CSS-lettertypefamilie aan toe.",
  "demo.font.intro2":
    "Gebruik de onderstaande inline-syntaxis in Live-voorvertoning of Leesweergave:",
  "demo.font.rendersAs":
    "`{Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}` wordt weergegeven als {Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}.",
  "demo.font.frontmatterIntro":
    "Gebruik frontmatter om een lettertype voor een hele notitie in te stellen:",
  "demo.font.commandTip":
    "Probeer de opdracht **Langscape: {command}** om visueel een lettertype te kiezen.",
  "demo.readme.heading": "Langscape-demo",
  "demo.readme.intro":
    "Deze map is gemaakt met de opdracht **Langscape: {command}**.",
  "demo.readme.recipeItem":
    "- `Recipes/Demo.recipe` — past Lexurgy-veranderingen toe op de eigenschap `word`.",
  "demo.readme.protoItem":
    "- `Words/Proto` — één notitie per protowoord, met `word:` in de frontmatter.",
  "demo.readme.changesItem": "- `Changes/Demo.lsc` — Lexurgy-klankveranderingen.",
  "demo.readme.fontFileItem":
    "- `Fonts/NotoSansGothic-Regular.ttf` — een OFL-lettertype dat door de lettertypedemo wordt gebruikt.",
  "demo.readme.fontDemoItem":
    "- `Notes/Font demo.md` — inline `{nickname: text}`-voorbeelden.",
  "demo.readme.treeDemoItem":
    "- `Notes/Tree demo.md` — een syntaxisboom met een lettertype in een knooplabel.",
  "demo.readme.runTip":
    "Open het recept en klik op **{runButton}**. De kopieën verschijnen in `Words/Modern`; de protonotities blijven ongewijzigd.",
  "demo.readme.installTip":
    "Installeer de officiële Lexurgy-CLI afzonderlijk en voeg deze toe aan PATH of configureer deze in de instellingen van Langscape.",
  "demo.proto.apaDesc": "Een gereconstrueerde oervorm die door het demorecept wordt gebruikt.",
};
