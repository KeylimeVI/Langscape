import type { TranslationCatalog } from "../types";

export const de: TranslationCatalog = {
  // Common
  "common.cancel": "Abbrechen",
  "common.ok": "OK",
  "common.continue": "Weiter",
  "common.save": "Speichern",
  "common.delete": "Löschen",
  "common.remove": "Entfernen",
  "common.insert": "Einfügen",
  "common.search": "Suchen",
  "common.settings": "Einstellungen",
  "common.advanced": "Erweitert",
  "common.retry": "Erneut versuchen",
  "common.back": "Zurück",
  "common.checking": "Wird geprüft…",
  "common.notFound": "nicht gefunden",

  // Commands
  "commands.insertFontSpan": "Text in benutzerdefinierter Schriftart einfügen",
  "commands.insertSyntaxTree": "Syntaxbaum einfügen",
  "commands.mergeTableCells": "Tabellenzellen verbinden",
  "commands.splitTableCell": "Verbundene Tabellenzelle teilen",
  "commands.rescanFonts": "Vault-Schriftarten neu einlesen",
  "commands.createStarterVault": "Starter-Vault erstellen",
  "commands.openSettings": "Einstellungen öffnen",
  "commands.createSoundChangeFile": "Lautwandel-Datei erstellen",
  "commands.createRecipe": "Rezept erstellen",

  // Context menus
  "menus.syntaxTree": "Syntaxbaum",
  "menus.newLexurgyFile": "Neue Lexurgy-Datei",
  "menus.newRecipe": "Neues Rezept",
  "menus.mergeCells": "Zellen verbinden",
  "menus.splitCells": "Zellen teilen",

  // Notices & desktop defaults
  "notices.openMarkdownForFont":
    "Öffne eine Markdown-Notiz, um Text in einer benutzerdefinierten Schriftart einzufügen.",
  "notices.noFontsLoaded":
    "Keine Schriftarten geladen. Lege eine Schriftartdatei an einer beliebigen Stelle im Vault ab.",
  "notices.openMarkdownForTree":
    "Öffne eine Markdown-Notiz, um einen Syntaxbaum einzufügen.",
  "notices.loadedFontsOne": "Langscape hat 1 Schriftart geladen.",
  "notices.loadedFontsMany": "Langscape hat {count} Schriftarten geladen.",
  "notices.createStarterVaultFailed":
    "Starter-Vault konnte nicht erstellt werden: {error}",
  "notices.createFileFailed":
    ".{extension}-Datei konnte nicht erstellt werden: {error}",
  "desktop.defaultSoundChangeFileName": "Lautwandel",
  "desktop.defaultRecipeFileName": "Rezept",

  // Settings
  "settings.fonts.heading": "Schriftarten",
  "settings.fonts.vaultFontsName": "Vault-Schriftarten",
  "settings.fonts.vaultFontsDesc":
    "Schriftarten werden überall im Vault erkannt. Lege einen kurzen Kurznamen fest, um {nickname: text} in Notizen zu verwenden.",
  "settings.fonts.rescan": "Neu einlesen",
  "settings.fonts.discoveredName": "Gefundene Schriftarten",
  "settings.fonts.loadedOne": "1 Schriftart geladen.",
  "settings.fonts.loadedMany": "{count} Schriftarten geladen.",
  "settings.fonts.empty":
    "Keine Schriftarten gefunden. Lege eine .ttf/.otf/.woff/.woff2-Datei an einer beliebigen Stelle im Vault ab und klicke auf „Neu einlesen“.",
  "settings.fonts.sourceVault": "Vault",
  "settings.fonts.sourceWeb": "Web",
  "settings.fonts.loadError": "Schriftart konnte nicht geladen werden: {error}",
  "settings.fonts.setNicknameAria": "Kurznamen für Schriftart festlegen",
  "settings.fonts.moreOptionsAria": "Weitere Optionen für {name}",
  "settings.fonts.disableHeaderBold": "Fettdruck in Überschriften deaktivieren",
  "settings.fonts.deleteFontAria": "Schriftart löschen",
  "settings.fonts.removeFontAria": "Schriftart entfernen",
  "settings.fonts.nicknameModalTitle": "Schriftart-Kurzname",
  "settings.fonts.nicknameModalDesc":
    "Ein kurzes Kürzel für {nickname: text}. Verwende Buchstaben, Ziffern, Unterstriche oder Bindestriche; leer lassen, um den Schriftartnamen zu verwenden.",
  "settings.fonts.nicknameInvalid":
    "Kurznamen dürfen nur Buchstaben, Ziffern, Unterstriche und Bindestriche enthalten.",
  "settings.fonts.nicknameInUse": "Dieser Schriftart-Kurzname wird bereits verwendet.",
  "settings.fonts.deleteConfirmTitle": "„{name}“ löschen?",
  "settings.fonts.removeConfirmTitle": "„{name}“ entfernen?",
  "settings.fonts.deleteConfirmBody": "Dadurch wird „{path}“ in den Papierkorb verschoben.",
  "settings.fonts.removeConfirmBody":
    "Dadurch wird der Schriftarteintrag aus den Langscape-Einstellungen entfernt.",
  "settings.fonts.deletedNotice": "„{name}“ gelöscht.",
  "settings.fonts.removedNotice": "„{name}“ entfernt.",
  "settings.fonts.deleteFailedNotice":
    "Schriftart konnte nicht gelöscht werden: {error}",
  "settings.lexurgy.heading": "Lexurgy",
  "settings.lexurgy.statusName": "Lexurgy-Status",
  "settings.lexurgy.openReleases": "Offizielle Lexurgy-Releases öffnen",
  "settings.lexurgy.testButton": "Testen",
  "settings.lexurgy.testSuccess": "Lexurgy funktioniert ({version}).",
  "settings.lexurgy.testFailed": "Lexurgy-Test fehlgeschlagen: {error}",
  "settings.lexurgy.javaPathName": "Java-Pfad",
  "settings.lexurgy.javaPathDesc": "Leer verwendet JAVA_HOME oder java aus PATH.",
  "settings.lexurgy.lexurgyPathName": "Lexurgy-Pfad",
  "settings.lexurgy.lexurgyPathDesc": "Installationsverzeichnis, bin-Skript oder .jar.",
  "settings.lexurgy.thirdPartyName": "Drittanbieter-Hinweis",
  "settings.lexurgy.thirdPartyDesc":
    "Lexurgy ist ein eigenständiges GPL-3.0-Programm und nicht in Langscape enthalten.",
  "settings.lexurgy.desktopOnly":
    "Lexurgy und Lautwandel-Rezepte sind nur auf dem Desktop verfügbar.",
  "settings.lexurgy.getJava": "Java herunterladen",

  // Fonts
  "fonts.picker.title": "Text in benutzerdefinierter Schriftart einfügen",
  "fonts.picker.desc":
    "Wähle eine Schriftart aus deinem Vault. Die eingefügte Syntax funktioniert in der Live-Vorschau, in der Leseansicht und im exportierten HTML.",
  "fonts.picker.filterPlaceholder": "Schriftarten filtern…",
  "fonts.picker.noMatches": "Keine Schriftarten entsprechen dieser Suche.",
  "fonts.picker.empty":
    "Noch keine Schriftarten gefunden. Lege eine .ttf/.otf/.woff/.woff2-Datei an einer beliebigen Stelle im Vault ab.",
  "fonts.picker.vaultFont": "Vault-Schriftart",
  "fonts.picker.webFont": "Web-Schriftart",
  "fonts.render.editPlaceholderTitle": "Text für {name} bearbeiten",
  "fonts.render.typeToPreview": "Zum Anzeigen der Vorschau tippen…",
  "fonts.manager.fileNotFound": "Benutzerdefinierte Schriftartdatei nicht gefunden: {path}",
  "fonts.manager.couldNotRead": "{path} konnte nicht gelesen werden: {error}",
  "fonts.manager.sourceUnreadable": "Schriftartquelle konnte nicht gelesen werden.",
  "fonts.manager.unknownError": "Unbekannter Schriftartfehler",

  // Path picker
  "pathPicker.noMatches": "Keine Treffer",
  "pathPicker.create": "„{path}“ erstellen",

  // Syntax trees
  "tree.addChildNode": "Kindknoten hinzufügen",
  "tree.addSubtext": "Untertext hinzufügen",
  "tree.editSubtext": "Untertext bearbeiten",
  "tree.addNodeSubtextAria": "Knoten-Untertext hinzufügen",
  "tree.editNodeSubtextAria": "Knoten-Untertext bearbeiten",
  "tree.subtextPlaceholder": "Merkmal",
  "tree.deleteNode": "Knoten löschen",
  "tree.deleteTree": "Baum löschen",
  "tree.alignLeft": "Baum links ausrichten",
  "tree.alignCenter": "Baum zentrieren",
  "tree.confirmDeleteTitle": "Teilbaum löschen?",
  "tree.thisNode": "dieser Knoten",
  "tree.confirmDeleteBodyOne": "„{label}“ und 1 Nachfahren löschen?",
  "tree.confirmDeleteBodyMany": "„{label}“ und {count} Nachfahren löschen?",
  "tree.drag.hint": "Auf einer Beschriftung oder Seitenmarkierung ablegen",
  "tree.drag.child": "Als letzten Kindknoten hinzufügen",
  "tree.drag.before": "Davor einfügen",
  "tree.drag.after": "Danach einfügen",

  // Tables
  "table.error.cursorNotInTable": "Setze den Cursor zuerst in eine Markdown-Tabelle.",
  "table.error.selectionOutsideTable":
    "Die Auswahl muss innerhalb einer einzelnen Markdown-Tabelle bleiben.",
  "table.error.selectAtLeastTwo": "Wähle mindestens zwei Zellen zum Verbinden aus.",
  "table.error.notMerged": "Diese Zelle ist nicht verbunden.",
  "table.error.noCellLeft": "Links gibt es keine Zelle.",
  "table.error.noCellRight": "Rechts gibt es keine Zelle.",
  "table.error.noCellUp": "Darüber gibt es keine Zelle.",
  "table.error.noCellDown": "Darunter gibt es keine Zelle.",

  // Sound changes & test bench
  "soundchange.viewTitle": "Lautwandel",
  "soundchange.notChecked": "Nicht geprüft",
  "soundchange.resizerAria": "Größe des Prüfstands ändern",
  "soundchange.resizerTitle":
    "Ziehen, um die Größe des Prüfstands anzupassen · Doppelklick zum Zurücksetzen",
  "soundchange.compiles": "Kompiliert",
  "soundchange.validLexurgy": "Gültige Lexurgy-Datei",
  "soundchange.errorStatus": "Fehler",
  "soundchange.errorStatusLine": "Fehler · Zeile {line}",
  "soundchange.invalidFile": "Ungültige Lexurgy-Datei",
  "soundchange.lineLabel": "Zeile {line}",
  "soundchange.lineError": "Zeile {line}: {message}",
  "soundchange.clickToJumpError": "Klicken, um zum Fehler zu springen",
  "soundchange.testBench": "Prüfstand",
  "soundchange.runAria": "Lautwandel auf die Testwörter anwenden",
  "soundchange.run": "Ausführen",
  "soundchange.running": "Wird ausgeführt…",
  "soundchange.docsAria": "Lexurgy-Dokumentation öffnen",
  "soundchange.docs": "Doku",
  "soundchange.openDocsFailed": "Der Tab „Lexurgy-Doku“ konnte nicht geöffnet werden.",
  "soundchange.words": "Wörter",
  "soundchange.fromRule": "Ab Regel",
  "soundchange.allRules": "Alle Regeln",
  "soundchange.stopBefore": "Stoppen vor",
  "soundchange.endOfFile": "Dateiende",
  "soundchange.traceAppliedRules": "Angewendete Regeln nachverfolgen",
  "soundchange.checkingLexurgy": "Lexurgy wird geprüft…",
  "soundchange.lexurgyReady": "Lexurgy bereit",
  "soundchange.lexurgyReadyVersion": "Lexurgy bereit · {version}",
  "soundchange.lexurgyNotFound": "Lexurgy nicht gefunden",
  "soundchange.lexurgyUnavailable": "Lexurgy nicht verfügbar",
  "soundchange.enterWordError": "Gib mindestens ein Wort zum Testen ein.",
  "soundchange.tooManyWordsError":
    "Zu viele Wörter ({count}); der Prüfstand ist auf {max} begrenzt.",
  "soundchange.emptyFileError": "Die Lautwandel-Datei ist leer.",
  "soundchange.lexurgyRequired": "Lexurgy erforderlich",
  "soundchange.whatIsLexurgy": "Was ist Lexurgy?",
  "soundchange.tableInput": "Eingabe",
  "soundchange.tableOutput": "Ausgabe",
  "soundchange.tableTrace": "Verlauf",
  "soundchange.showTraceForAria": "Verlauf für {word} anzeigen",
  "soundchange.noTraceCollected":
    "Für diesen Durchlauf wurde kein Verlauf aufgezeichnet. Führe ihn erneut mit aktiviertem „Angewendete Regeln nachverfolgen“ aus.",
  "soundchange.noRulesChanged": "Keine Regel hat die ausgewählten Wörter verändert.",
  "soundchange.scrollTraceLeft": "Verlauf nach links scrollen",
  "soundchange.scrollTraceRight": "Verlauf nach rechts scrollen",
  "soundchange.traceTableAria":
    "Verlaufstabelle; seitlich scrollen, um weitere Wörter zu sehen",
  "soundchange.traceTableTitle": "Seitlich scrollen, um weitere Wörter zu sehen",
  "soundchange.tableIteration": "Durchlauf",

  // Lexurgy docs & environment
  "lexurgy.setupHint":
    "Lade die offizielle Lexurgy-CLI selbst herunter und entpacke sie. Lege dann den Lexurgy-Pfad in den Langscape-Einstellungen fest oder füge lexurgy zu PATH hinzu.",
  "lexurgy.docs.title": "Lexurgy-Doku",
  "lexurgy.docs.contents": "Inhalt",
  "lexurgy.docs.jumpToSection": "Zum Abschnitt springen",
  "lexurgy.docs.viewOnline": "Online ansehen",
  "lexurgy.docs.loading": "Lexurgy-Dokumentation wird geladen…",
  "lexurgy.docs.loadFailed":
    "Die Lexurgy-Dokumentation konnte nicht geladen werden. Prüfe deine Verbindung, versuche es erneut oder nutze „Online ansehen“.",
  "lexurgy.docs.inputWords": "Eingabewörter",
  "lexurgy.docs.examplesUnavailable": "Beispiele sind in diesem Tab nicht verfügbar. ",
  "lexurgy.docs.viewInteractiveOnline": "Interaktive Beispiele online ansehen",
  "lexurgy.docs.noArticle": "Das offizielle Handbuch hat keinen Artikel zurückgegeben.",
  "lexurgy.error.desktopOnly": "Lexurgy ist nur auf dem Desktop verfügbar.",
  "lexurgy.error.javaNotFound":
    "Java wurde nicht gefunden. Lexurgy empfiehlt Java 17 oder neuer. Installiere eine JRE und lege deren Pfad in den Langscape-Einstellungen fest (oder füge java zu PATH hinzu).",
  "lexurgy.error.configuredPathUnusable":
    "Der konfigurierte Lexurgy-Pfad ist nicht verwendbar: {path}",
  "lexurgy.error.notFound":
    "Lexurgy wurde nicht gefunden. Lade die offizielle CLI separat herunter und entpacke sie, oder verweise in den Einstellungen auf eine vorhandene Installation.",
  "lexurgy.error.notInstalled": "Lexurgy ist nicht installiert.",
  "lexurgy.error.notInstalledHint":
    "Lexurgy ist nicht installiert. Lade es separat herunter und konfiguriere den Pfad in den Langscape-Einstellungen.",
  "lexurgy.error.serverStopped": "Der Lexurgy-Server wurde beendet.",
  "lexurgy.error.startTimeout":
    "Lexurgy ist nicht innerhalb von {seconds} Sekunden gestartet. Prüfe die Java- und Lexurgy-Pfade in den Langscape-Einstellungen.",
  "lexurgy.error.responseTimeout":
    "Lexurgy hat länger als {seconds} Sekunden nicht geantwortet. Der Prozess wurde neu gestartet.",
  "lexurgy.error.unexpectedApplyResponse":
    "Lexurgy hat eine unerwartete Antwort auf eine Anwendungsanfrage zurückgegeben.",
  "lexurgy.error.writeFailed": "Schreiben an Lexurgy fehlgeschlagen: {error}",
  "lexurgy.error.exitedUnexpectedly":
    "Der Lexurgy-Prozess wurde unerwartet beendet ({reason}). Prüfe, ob Java und Lexurgy korrekt installiert sind.",
  "lexurgy.error.unknownReason": "unbekannt",
  "lexurgy.error.commandNotFound":
    "„{command}“ wurde nicht gefunden. Installiere Lexurgy oder lege die Java-/Lexurgy-Pfade in den Einstellungen fest.",
  "lexurgy.error.couldNotStart": "Lexurgy ({command}) konnte nicht gestartet werden: {error}",
  "lexurgy.error.unknownProtocolError": "Unbekannter Lexurgy-Fehler",
  "lexurgy.install.onPath": "Lexurgy in PATH ({path})",
  "lexurgy.install.existing": "Vorhandenes Lexurgy",
  "lexurgy.install.existingVersion": "Vorhandenes Lexurgy {version}",
  "lexurgy.install.jar": "Lexurgy-JAR ({path})",
  "lexurgy.install.executable": "Lexurgy-Programmdatei ({path})",

  // Recipes
  "recipe.title": "Lautwandel-Rezept",
  "recipe.subtitle":
    "Wende eine geordnete Reihe von Lautwandelregeln auf eine Eigenschaft deiner Wortnotizen an.",
  "recipe.settingsAria": "Rezept-Einstellungen",
  "recipe.section.inputTitle": "Eingabe",
  "recipe.section.inputHint":
    "Wähle einen Ordner und wandle Notiztitel oder eine Texteigenschaft um.",
  "recipe.inputFolder": "Eingabeordner",
  "recipe.chooseInputFolder": "Eingabeordner wählen",
  "recipe.property": "Eigenschaft",
  "recipe.section.changesTitle": "Lautwandel",
  "recipe.section.changesHint":
    "Dateien laufen von oben nach unten. Jeder Schritt kann einzelne Regeln überspringen.",
  "recipe.addSoundChangesButton": "Lautwandel hinzufügen…",
  "recipe.addSoundChangesTitle": "Lautwandel hinzufügen",
  "recipe.section.outputTitle": "Ausgabe",
  "recipe.section.outputHint":
    "Schreibt Kopien passender Notizen in einen separaten Ordner. Jeder Durchlauf ersetzt Ausgabenotizen mit denselben Dateinamen.",
  "recipe.outputFolder": "Ausgabeordner",
  "recipe.chooseOutputFolder": "Ausgabeordner wählen",
  "recipe.runButton": "Rezept ausführen",
  "recipe.recovery.title": "Dieses Rezept konnte nicht gelesen werden",
  "recipe.recovery.desc":
    "Rezeptdateien verwenden JSON, nicht YAML. Korrigiere den Quelltext unten oder leere ihn, um neu zu beginnen. Es wird erst gespeichert, wenn du gültigen Quelltext übernimmst.",
  "recipe.recovery.sourceAria": "Rezept-Quelltext",
  "recipe.recovery.applySource": "Quelltext übernehmen",
  "recipe.vaultRoot": "Vault-Stammverzeichnis (/)",
  "recipe.chooseFolder": "Ordner wählen…",
  "recipe.folderAriaValue": "{label}: {path}",
  "recipe.searchFoldersOrNew": "Ordner suchen oder neuen Pfad eingeben…",
  "recipe.searchFolders": "Ordner suchen…",
  "recipe.searchLscFiles": ".lsc-Dateien suchen…",
  "recipe.choosePropertyOption": "Titel oder Eigenschaft wählen…",
  "recipe.noteTitleOption": "Notiztitel (Dateiname)",
  "recipe.hint.titleTarget": "Ändert den Dateinamen jeder Kopie, nicht ihren Inhalt.",
  "recipe.hint.findingProperties": "Texteigenschaften werden gesucht…",
  "recipe.hint.propertyUnavailable": "„{property}“ ist in diesem Ordner nicht verfügbar.",
  "recipe.hint.noPropertiesFound":
    "In den Notizen dieses Ordners wurden keine ausgefüllten Texteigenschaften gefunden.",
  "recipe.hint.chooseInputForProperties":
    "Wähle einen Eingabeordner, um dessen Texteigenschaften zu sehen.",
  "recipe.hint.addLscToRun":
    "Füge mindestens eine .lsc-Datei hinzu, um das Rezept auszuführen.",
  "recipe.moveChangeUp": "{path} (Schritt {step}) nach oben verschieben",
  "recipe.moveChangeDown": "{path} (Schritt {step}) nach unten verschieben",
  "recipe.removeChange": "{path} (Schritt {step}) entfernen",
  "recipe.rulesSkipped": " · {count} übersprungen",
  "recipe.readingRules": "Regeln werden gelesen…",
  "recipe.uncheckRuleHint":
    "Entferne das Häkchen bei einer Regel, um sie in diesem Schritt zu überspringen.",
  "recipe.noNamedRules": "Keine benannten Regeln in dieser Datei gefunden.",
  "recipe.savedRulesMissing": "Gespeicherte Regeln nicht mehr gefunden: {rules}.",
  "recipe.clearMissingRules": "Fehlende Regeln entfernen",
  "recipe.blocker.chooseInput": "Wähle einen Eingabeordner.",
  "recipe.blocker.findingProperties": "Eigenschaften werden gesucht…",
  "recipe.blocker.couldNotReadProperties":
    "Eigenschaften konnten aus dem Eingabeordner nicht gelesen werden.",
  "recipe.blocker.chooseProperty": "Wähle den Notiztitel oder eine Texteigenschaft.",
  "recipe.blocker.addChange": "Füge eine Lautwandel-Datei hinzu.",
  "recipe.blocker.chooseOutput": "Wähle einen Ausgabeordner.",
  "recipe.blocker.sameFolders":
    "Wähle einen Ausgabeordner, der sich vom Eingabeordner unterscheidet.",
  "recipe.status.running": "Rezept wird ausgeführt…",
  "recipe.status.waiting": "Warten auf den vorherigen Durchlauf…",
  "recipe.status.ready": "Bereit zum Ausführen.",
  "recipe.result.wroteOne": "1 Notiz geschrieben.",
  "recipe.result.wroteMany": "{count} Notizen geschrieben.",
  "recipe.result.wroteOneWithSkipped": "1 Notiz geschrieben · {skipped} übersprungen.",
  "recipe.result.wroteManyWithSkipped": "{count} Notizen geschrieben · {skipped} übersprungen.",
  "recipe.error.noLscFiles": "Keine .lsc-Dateien im Vault gefunden.",
  "recipe.error.lscNotFound": "Diese Lautwandel-Datei wurde nicht gefunden.",
  "recipe.error.chooseFolders":
    "Wähle vor dem Ausführen des Rezepts einen Eingabe- und einen Ausgabeordner.",
  "recipe.error.chooseProperty":
    "Wähle vor dem Ausführen des Rezepts den Notiztitel oder eine Text-Frontmatter-Eigenschaft.",
  "recipe.error.addChange":
    "Füge vor dem Ausführen des Rezepts eine Lautwandel-Datei hinzu.",
  "recipe.error.differentFolders":
    "Eingabe- und Ausgabeordner des Rezepts müssen unterschiedlich sein.",
  "recipe.error.lscMissing": "Lautwandel-Datei (.lsc) nicht gefunden.",
  "recipe.error.lexurgyResultCount":
    "Lexurgy hat nicht für jede der {count} Eingaben genau ein Textergebnis zurückgegeben.",
  "recipe.error.inputFolderMissing": "Eingabeordner „{path}“ existiert nicht.",
  "recipe.error.invalidVaultPath": "Ungültiger Vault-Pfad „{path}“.",
  "recipe.error.outputFolderOccupied":
    "Ausgabeordner-Pfad „{path}“ ist bereits durch eine Datei belegt.",
  "recipe.error.duplicateOutput": "Mehr als eine Eingabenotiz würde „{path}“ erzeugen.",
  "recipe.error.outputNotOrdinaryFile":
    "Ausgabepfad „{path}“ ist keine normale Datei; das Rezept ersetzt sie nicht.",
  "recipe.error.outputNotWritableNote":
    "Ausgabepfad „{path}“ existiert bereits, ist aber keine beschreibbare Markdown-Notiz.",
  "recipe.error.invalidTitleEmpty":
    "Ungültiger Notiztitel {title}: leer oder besteht nur aus Leerzeichen.",
  "recipe.error.invalidTitleDot":
    "Ungültiger Notiztitel {title}: beginnt mit einem Punkt, den Obsidian als versteckt behandelt.",
  "recipe.error.invalidTitleIllegalChar":
    "Ungültiger Notiztitel {title}: enthält ein in Dateinamen unzulässiges Zeichen.",
  "recipe.error.invalidTitleReserved":
    "Ungültiger Notiztitel {title}: ein reservierter Gerätename.",
  "recipe.error.invalidTitleTooLong":
    "Ungültiger Notiztitel {title}: der Dateiname überschreitet 255 Bytes.",
  "recipe.error.yamlLocateFailed": "Der ausgewählte YAML-Wert konnte nicht gefunden werden.",
  "recipe.error.yamlAnchorReferenced":
    "Der ausgewählte YAML-Wert ist ein Anker, der an anderer Stelle in der Notiz verwendet wird.",
  "recipe.error.yamlReplaceFailed":
    "Der ausgewählte YAML-Text konnte nicht sicher ersetzt werden.",
  "recipe.error.folderIsLink":
    "Ordner „{path}“ ist eine Verknüpfung. Wähle stattdessen den ursprünglichen Speicherort.",
  "recipe.error.folderOccupied": "Ordnerpfad „{path}“ ist durch eine Datei belegt.",
  "recipe.error.folderNestedVault":
    "Ordner „{path}“ gehört zu einem anderen Obsidian-Vault.",
  "recipe.error.disabledRuleNotFound":
    "Deaktivierte Regel „{name}“ wurde nicht gefunden.",
  "recipe.error.ambiguousRuleBody":
    "Der Rumpf der Regel „{name}“ in Zeile {line} kann nicht eindeutig bestimmt werden.",
  "recipe.error.invalidJson": "Ungültiges Rezept-JSON: {error}",
  "recipe.error.expectedObject": "Ungültiges Rezept: JSON-Objekt erwartet.",
  "recipe.error.invalidTarget":
    'Ungültiges Rezept: target muss, falls gesetzt, "title" sein.',
  "recipe.error.invalidFolders":
    'Ungültiges Rezept: inputFolder und outputFolder müssen Pfade ("/" für das Vault-Stammverzeichnis) oder null sein.',
  "recipe.error.invalidProperty": "Ungültiges Rezept: property muss Text sein.",
  "recipe.error.invalidChanges": "Ungültiges Rezept: changes muss ein Array sein.",
  "recipe.error.invalidChangeItem":
    "Ungültiges Rezept: Schritt {index} benötigt einen Dateipfad und ein disabledRules-Array mit Regelnamen.",

  // Starter vault / demo
  "demo.noticeDesktop":
    "Langscape-Starter-Vault erstellt. Öffne Demo.recipe und klicke auf „Rezept ausführen“.",
  "demo.noticeMobile":
    "Langscape-Starter-Vault erstellt. Probiere die Demo-Notizen für Schriftarten und Syntaxbäume aus.",
  "demo.tree.heading": "Syntaxbäume",
  "demo.tree.intro": "Ein Baum steht in einer eigenen Markdown-Zeile:",
  "demo.tree.desktopTip":
    "Schriftarten werden in Knotenbeschriftungen dargestellt. Fahre mit der Maus über einen Knoten für die Hinzufügen- und Löschen-Schaltflächen, klicke zum Umbenennen auf eine Beschriftung, ziehe einen Knoten zum Verschieben seines Teilbaums und nutze den Schalter oben rechts zum Ausrichten des Baums.",
  "demo.tree.mobileTip":
    "Schriftarten werden in Knotenbeschriftungen dargestellt. Wechsle in die Leseansicht, um den gerenderten Baum zu sehen.",
  "demo.font.heading": "Benutzerdefinierte Schriftsysteme",
  "demo.font.intro1":
    "Langscape lädt jede `.ttf`-, `.otf`-, `.woff`- oder `.woff2`-Datei im Vault und weist ihr eine CSS-Schriftfamilie zu.",
  "demo.font.intro2":
    "Verwende die folgende Inline-Syntax in der Live-Vorschau oder Leseansicht:",
  "demo.font.rendersAs":
    "`{Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}` wird als {Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴} dargestellt.",
  "demo.font.frontmatterIntro":
    "Um eine Schriftart für eine ganze Notiz festzulegen, verwende Frontmatter:",
  "demo.font.commandTip":
    "Probiere den Befehl **Langscape: {command}** aus, um eine Schriftart visuell auszuwählen.",
  "demo.readme.heading": "Langscape-Demo",
  "demo.readme.intro":
    "Dieser Ordner wurde mit dem Befehl **Langscape: {command}** erstellt.",
  "demo.readme.recipeItem":
    "- `Recipes/Demo.recipe` — wendet Lexurgy-Änderungen auf die Eigenschaft `word` an.",
  "demo.readme.protoItem":
    "- `Words/Proto` — eine Notiz pro Protowort mit `word:` im Frontmatter.",
  "demo.readme.changesItem": "- `Changes/Demo.lsc` — Lexurgy-Lautwandelregeln.",
  "demo.readme.fontFileItem":
    "- `Fonts/NotoSansGothic-Regular.ttf` — eine OFL-Schriftart für die Schriftarten-Demo.",
  "demo.readme.fontDemoItem":
    "- `Notes/Font demo.md` — Inline-Beispiele mit `{nickname: text}`.",
  "demo.readme.treeDemoItem":
    "- `Notes/Tree demo.md` — ein Syntaxbaum mit einer Schriftart in einer Knotenbeschriftung.",
  "demo.readme.runTip":
    "Öffne das Rezept und klicke auf **{runButton}**. Die Kopien erscheinen in `Words/Modern`; die Proto-Notizen bleiben unverändert.",
  "demo.readme.installTip":
    "Installiere die offizielle Lexurgy-CLI separat und füge sie zu PATH hinzu oder konfiguriere sie in den Langscape-Einstellungen.",
  "demo.proto.apaDesc": "Eine rekonstruierte Urform, die vom Demo-Rezept verwendet wird.",
};
