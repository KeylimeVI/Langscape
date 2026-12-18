import type { TranslationCatalog } from "../types";

export const pl: TranslationCatalog = {
  // Common
  "common.cancel": "Anuluj",
  "common.ok": "OK",
  "common.continue": "Kontynuuj",
  "common.save": "Zapisz",
  "common.delete": "Usuń",
  "common.remove": "Usuń z listy",
  "common.insert": "Wstaw",
  "common.search": "Szukaj",
  "common.settings": "Ustawienia",
  "common.advanced": "Zaawansowane",
  "common.retry": "Ponów",
  "common.back": "Wstecz",
  "common.checking": "Sprawdzanie…",
  "common.notFound": "nie znaleziono",

  // Commands
  "commands.insertFontSpan": "Wstaw tekst niestandardową czcionką",
  "commands.insertSyntaxTree": "Wstaw drzewo składniowe",
  "commands.mergeTableCells": "Scal komórki tabeli",
  "commands.splitTableCell": "Podziel scaloną komórkę tabeli",
  "commands.rescanFonts": "Przeskanuj ponownie czcionki skarbca",
  "commands.createStarterVault": "Utwórz skarbiec startowy",
  "commands.openSettings": "Otwórz ustawienia",
  "commands.createSoundChangeFile": "Utwórz plik zmian dźwiękowych",
  "commands.createRecipe": "Utwórz przepis",

  // Context menus
  "menus.syntaxTree": "Drzewo składniowe",
  "menus.newLexurgyFile": "Nowy plik Lexurgy",
  "menus.newRecipe": "Nowy przepis",
  "menus.mergeCells": "Scal komórki",
  "menus.splitCells": "Podziel komórki",

  // Notices & desktop defaults
  "notices.openMarkdownForFont":
    "Otwórz notatkę Markdown, aby wstawić tekst niestandardową czcionką.",
  "notices.noFontsLoaded":
    "Nie wczytano żadnych czcionek. Upuść plik czcionki w dowolnym miejscu skarbca.",
  "notices.openMarkdownForTree":
    "Otwórz notatkę Markdown, aby wstawić drzewo składniowe.",
  "notices.loadedFontsOne": "Langscape wczytał 1 czcionkę.",
  "notices.loadedFontsMany": "Langscape wczytał czcionki: {count}.",
  "notices.createStarterVaultFailed":
    "Nie udało się utworzyć skarbca startowego: {error}",
  "notices.createFileFailed": "Nie udało się utworzyć pliku .{extension}: {error}",
  "desktop.defaultSoundChangeFileName": "Zmiany dźwiękowe",
  "desktop.defaultRecipeFileName": "Przepis",

  // Settings
  "settings.fonts.heading": "Czcionki",
  "settings.fonts.vaultFontsName": "Czcionki skarbca",
  "settings.fonts.vaultFontsDesc":
    "Czcionki są wykrywane w całym skarbcu. Ustaw krótki alias, aby używać {nickname: text} w notatkach.",
  "settings.fonts.rescan": "Skanuj ponownie",
  "settings.fonts.discoveredName": "Wykryte czcionki",
  "settings.fonts.loadedOne": "Wczytano 1 czcionkę.",
  "settings.fonts.loadedMany": "Liczba wczytanych czcionek: {count}.",
  "settings.fonts.empty":
    "Nie znaleziono czcionek. Upuść plik .ttf/.otf/.woff/.woff2 w dowolnym miejscu skarbca, a następnie kliknij „Skanuj ponownie”.",
  "settings.fonts.sourceVault": "skarbiec",
  "settings.fonts.sourceWeb": "sieć",
  "settings.fonts.loadError": "Nie udało się wczytać czcionki: {error}",
  "settings.fonts.setNicknameAria": "Ustaw alias czcionki",
  "settings.fonts.moreOptionsAria": "Więcej opcji dla {name}",
  "settings.fonts.disableHeaderBold": "Wyłącz pogrubienie w nagłówkach",
  "settings.fonts.deleteFontAria": "Usuń czcionkę",
  "settings.fonts.removeFontAria": "Usuń czcionkę z listy",
  "settings.fonts.nicknameModalTitle": "Alias czcionki",
  "settings.fonts.nicknameModalDesc":
    "Krótki kod dla {nickname: text}. Użyj liter, cyfr, podkreśleń lub łączników; pozostaw puste, aby użyć nazwy czcionki.",
  "settings.fonts.nicknameInvalid":
    "Alias może zawierać wyłącznie litery, cyfry, podkreślenia i łączniki.",
  "settings.fonts.nicknameInUse": "Ten alias czcionki jest już używany.",
  "settings.fonts.deleteConfirmTitle": "Usunąć „{name}”?",
  "settings.fonts.removeConfirmTitle": "Usunąć „{name}” z listy?",
  "settings.fonts.deleteConfirmBody": "Plik „{path}” zostanie przeniesiony do kosza.",
  "settings.fonts.removeConfirmBody":
    "Spowoduje to usunięcie wpisu czcionki z ustawień Langscape.",
  "settings.fonts.deletedNotice": "Usunięto „{name}”.",
  "settings.fonts.removedNotice": "Usunięto „{name}” z listy.",
  "settings.fonts.deleteFailedNotice": "Nie udało się usunąć czcionki: {error}",
  "settings.lexurgy.heading": "Lexurgy",
  "settings.lexurgy.statusName": "Status Lexurgy",
  "settings.lexurgy.openReleases": "Otwórz oficjalne wydania Lexurgy",
  "settings.lexurgy.testButton": "Testuj",
  "settings.lexurgy.testSuccess": "Lexurgy działa ({version}).",
  "settings.lexurgy.testFailed": "Test Lexurgy nie powiódł się: {error}",
  "settings.lexurgy.javaPathName": "Ścieżka Java",
  "settings.lexurgy.javaPathDesc":
    "Puste pole używa JAVA_HOME lub java z PATH.",
  "settings.lexurgy.lexurgyPathName": "Ścieżka Lexurgy",
  "settings.lexurgy.lexurgyPathDesc": "Katalog instalacji, skrypt bin lub .jar.",
  "settings.lexurgy.thirdPartyName": "Informacja o oprogramowaniu zewnętrznym",
  "settings.lexurgy.thirdPartyDesc":
    "Lexurgy to osobny program na licencji GPL-3.0, który nie wchodzi w skład Langscape.",
  "settings.lexurgy.desktopOnly":
    "Lexurgy i przepisy zmian dźwiękowych są dostępne tylko na komputerze.",
  "settings.lexurgy.getJava": "Pobierz Java",

  // Fonts
  "fonts.picker.title": "Wstaw tekst niestandardową czcionką",
  "fonts.picker.desc":
    "Wybierz czcionkę ze skarbca. Wstawiony znacznik działa w Podglądzie na żywo, Widoku czytania i wyeksportowanym HTML.",
  "fonts.picker.filterPlaceholder": "Filtruj czcionki…",
  "fonts.picker.noMatches": "Żadna czcionka nie pasuje do wyszukiwania.",
  "fonts.picker.empty":
    "Nie znaleziono jeszcze czcionek. Upuść plik .ttf/.otf/.woff/.woff2 w dowolnym miejscu skarbca.",
  "fonts.picker.vaultFont": "czcionka skarbca",
  "fonts.picker.webFont": "czcionka sieciowa",
  "fonts.render.editPlaceholderTitle": "Edytuj tekst ({name})",
  "fonts.render.typeToPreview": "Wpisz tekst, aby zobaczyć podgląd…",
  "fonts.manager.fileNotFound":
    "Nie znaleziono pliku niestandardowej czcionki: {path}",
  "fonts.manager.couldNotRead": "Nie udało się odczytać {path}: {error}",
  "fonts.manager.sourceUnreadable": "Nie udało się odczytać źródła czcionki.",
  "fonts.manager.unknownError": "Nieznany błąd czcionki",

  // Path picker
  "pathPicker.noMatches": "Brak dopasowań",
  "pathPicker.create": "Utwórz „{path}”",

  // Syntax trees
  "tree.addChildNode": "Dodaj węzeł podrzędny",
  "tree.addSubtext": "Dodaj podpis",
  "tree.editSubtext": "Edytuj podpis",
  "tree.addNodeSubtextAria": "Dodaj podpis węzła",
  "tree.editNodeSubtextAria": "Edytuj podpis węzła",
  "tree.subtextPlaceholder": "cecha",
  "tree.deleteNode": "Usuń węzeł",
  "tree.deleteTree": "Usuń drzewo",
  "tree.alignLeft": "Wyrównaj drzewo do lewej",
  "tree.alignCenter": "Wyśrodkuj drzewo",
  "tree.confirmDeleteTitle": "Usunąć poddrzewo?",
  "tree.thisNode": "ten węzeł",
  "tree.confirmDeleteBodyOne": "Usunąć „{label}” i 1 potomka?",
  "tree.confirmDeleteBodyMany": "Usunąć „{label}” i wszystkich potomków ({count})?",
  "tree.drag.hint": "Upuść na etykietę lub znacznik boczny",
  "tree.drag.child": "Dodaj jako ostatni podrzędny",
  "tree.drag.before": "Wstaw przed",
  "tree.drag.after": "Wstaw po",

  // Tables
  "table.error.cursorNotInTable": "Najpierw umieść kursor w tabeli Markdown.",
  "table.error.selectionOutsideTable":
    "Zaznaczenie musi pozostać wewnątrz jednej tabeli Markdown.",
  "table.error.selectAtLeastTwo":
    "Zaznacz co najmniej dwie komórki do scalenia.",
  "table.error.notMerged": "Ta komórka nie jest scalona.",
  "table.error.noCellLeft": "Po lewej nie ma komórki.",
  "table.error.noCellRight": "Po prawej nie ma komórki.",
  "table.error.noCellUp": "Powyżej nie ma komórki.",
  "table.error.noCellDown": "Poniżej nie ma komórki.",

  // Sound changes & test bench
  "soundchange.viewTitle": "Zmiany dźwiękowe",
  "soundchange.notChecked": "Nie sprawdzono",
  "soundchange.resizerAria": "Zmień rozmiar stanowiska testowego",
  "soundchange.resizerTitle":
    "Przeciągnij, aby zmienić rozmiar stanowiska testowego · kliknij dwukrotnie, aby zresetować",
  "soundchange.compiles": "Kompiluje się",
  "soundchange.validLexurgy": "Poprawny plik Lexurgy",
  "soundchange.errorStatus": "Błąd",
  "soundchange.errorStatusLine": "Błąd · wiersz {line}",
  "soundchange.invalidFile": "Nieprawidłowy plik Lexurgy",
  "soundchange.lineLabel": "Wiersz {line}",
  "soundchange.lineError": "Wiersz {line}: {message}",
  "soundchange.clickToJumpError": "Kliknij, aby przejść do błędu",
  "soundchange.testBench": "Stanowisko testowe",
  "soundchange.runAria": "Zastosuj zmiany dźwiękowe do słów testowych",
  "soundchange.run": "Uruchom",
  "soundchange.running": "Uruchamianie…",
  "soundchange.docsAria": "Otwórz dokumentację Lexurgy",
  "soundchange.docs": "Dokumentacja",
  "soundchange.openDocsFailed":
    "Nie udało się otworzyć karty „Dokumentacja Lexurgy”.",
  "soundchange.words": "Słowa",
  "soundchange.fromRule": "Od reguły",
  "soundchange.allRules": "Wszystkie reguły",
  "soundchange.stopBefore": "Zatrzymaj przed",
  "soundchange.endOfFile": "Koniec pliku",
  "soundchange.traceAppliedRules": "Śledź zastosowane reguły",
  "soundchange.checkingLexurgy": "Sprawdzanie Lexurgy…",
  "soundchange.lexurgyReady": "Lexurgy gotowe",
  "soundchange.lexurgyReadyVersion": "Lexurgy gotowe · {version}",
  "soundchange.lexurgyNotFound": "Nie znaleziono Lexurgy",
  "soundchange.lexurgyUnavailable": "Lexurgy niedostępne",
  "soundchange.enterWordError": "Wpisz co najmniej jedno słowo do przetestowania.",
  "soundchange.tooManyWordsError":
    "Za dużo słów ({count}); limit stanowiska testowego wynosi {max}.",
  "soundchange.emptyFileError": "Plik zmian dźwiękowych jest pusty.",
  "soundchange.lexurgyRequired": "Wymagane jest Lexurgy",
  "soundchange.whatIsLexurgy": "Czym jest Lexurgy?",
  "soundchange.tableInput": "Wejście",
  "soundchange.tableOutput": "Wyjście",
  "soundchange.tableTrace": "Śledzenie",
  "soundchange.showTraceForAria": "Pokaż śledzenie dla {word}",
  "soundchange.noTraceCollected":
    "Dla tego uruchomienia nie zebrano śledzenia. Uruchom ponownie z włączoną opcją „Śledź zastosowane reguły”.",
  "soundchange.noRulesChanged": "Żadna reguła nie zmieniła wybranych słów.",
  "soundchange.scrollTraceLeft": "Przewiń śledzenie w lewo",
  "soundchange.scrollTraceRight": "Przewiń śledzenie w prawo",
  "soundchange.traceTableAria":
    "Tabela śledzenia; przewiń w bok, aby zobaczyć więcej słów",
  "soundchange.traceTableTitle": "Przewiń w bok, aby zobaczyć więcej słów",
  "soundchange.tableIteration": "Iteracja",

  // Lexurgy docs & environment
  "lexurgy.setupHint":
    "Pobierz i rozpakuj oficjalny interfejs CLI Lexurgy samodzielnie, a następnie ustaw ścieżkę Lexurgy w ustawieniach Langscape lub dodaj lexurgy do PATH.",
  "lexurgy.docs.title": "Dokumentacja Lexurgy",
  "lexurgy.docs.contents": "Spis treści",
  "lexurgy.docs.jumpToSection": "Przejdź do sekcji",
  "lexurgy.docs.viewOnline": "Otwórz online",
  "lexurgy.docs.loading": "Ładowanie dokumentacji Lexurgy…",
  "lexurgy.docs.loadFailed":
    "Nie udało się wczytać dokumentacji Lexurgy. Sprawdź połączenie, spróbuj ponownie lub użyj opcji „Otwórz online”.",
  "lexurgy.docs.inputWords": "Słowa wejściowe",
  "lexurgy.docs.examplesUnavailable": "Przykłady są niedostępne na tej karcie. ",
  "lexurgy.docs.viewInteractiveOnline": "Zobacz interaktywne przykłady online",
  "lexurgy.docs.noArticle": "Oficjalny podręcznik nie zwrócił artykułu.",
  "lexurgy.error.desktopOnly": "Lexurgy jest dostępne tylko na komputerze.",
  "lexurgy.error.javaNotFound":
    "Nie znaleziono środowiska Java. Lexurgy zaleca Java 17 lub nowszą wersję. Zainstaluj JRE, a następnie ustaw ścieżkę w ustawieniach Langscape (lub dodaj java do PATH).",
  "lexurgy.error.configuredPathUnusable":
    "Skonfigurowana ścieżka Lexurgy nie nadaje się do użycia: {path}",
  "lexurgy.error.notFound":
    "Nie znaleziono Lexurgy. Pobierz i rozpakuj oficjalny CLI osobno lub wskaż istniejącą instalację w ustawieniach Langscape.",
  "lexurgy.error.notInstalled": "Lexurgy nie jest zainstalowane.",
  "lexurgy.error.notInstalledHint":
    "Lexurgy nie jest zainstalowane. Pobierz je osobno, a następnie skonfiguruj ścieżkę w ustawieniach Langscape.",
  "lexurgy.error.serverStopped": "Serwer Lexurgy został zatrzymany.",
  "lexurgy.error.startTimeout":
    "Lexurgy nie uruchomiło się w ciągu {seconds} s. Sprawdź ścieżki Java i Lexurgy w ustawieniach Langscape.",
  "lexurgy.error.responseTimeout":
    "Lexurgy nie odpowiedziało w ciągu {seconds} s. Proces został uruchomiony ponownie.",
  "lexurgy.error.unexpectedApplyResponse":
    "Lexurgy zwróciło nieoczekiwaną odpowiedź na żądanie zastosowania reguł.",
  "lexurgy.error.writeFailed": "Nie udało się zapisać danych do Lexurgy: {error}",
  "lexurgy.error.exitedUnexpectedly":
    "Proces Lexurgy zakończył się nieoczekiwanie ({reason}). Sprawdź, czy Java i Lexurgy są poprawnie zainstalowane.",
  "lexurgy.error.unknownReason": "nieznany",
  "lexurgy.error.commandNotFound":
    "Nie znaleziono polecenia „{command}”. Zainstaluj Lexurgy lub ustaw ścieżki Java i Lexurgy w ustawieniach.",
  "lexurgy.error.couldNotStart":
    "Nie udało się uruchomić Lexurgy ({command}): {error}",
  "lexurgy.error.unknownProtocolError": "Nieznany błąd Lexurgy",
  "lexurgy.install.onPath": "Lexurgy w PATH ({path})",
  "lexurgy.install.existing": "Istniejące Lexurgy",
  "lexurgy.install.existingVersion": "Istniejące Lexurgy {version}",
  "lexurgy.install.jar": "Lexurgy .jar ({path})",
  "lexurgy.install.executable": "Plik wykonywalny Lexurgy ({path})",

  // Recipes
  "recipe.title": "Przepis zmian dźwiękowych",
  "recipe.subtitle":
    "Zastosuj uporządkowany zestaw zmian dźwiękowych do właściwości notatek ze słowami.",
  "recipe.settingsAria": "Ustawienia przepisu",
  "recipe.section.inputTitle": "Wejście",
  "recipe.section.inputHint":
    "Wybierz folder, a następnie przekształć tytuły notatek lub właściwość tekstową.",
  "recipe.inputFolder": "Folder wejściowy",
  "recipe.chooseInputFolder": "Wybierz folder wejściowy",
  "recipe.property": "Właściwość",
  "recipe.section.changesTitle": "Zmiany dźwiękowe",
  "recipe.section.changesHint":
    "Pliki są uruchamiane od góry do dołu. Każdy krok może pomijać pojedyncze reguły.",
  "recipe.addSoundChangesButton": "Dodaj zmiany dźwiękowe…",
  "recipe.addSoundChangesTitle": "Dodaj zmiany dźwiękowe",
  "recipe.section.outputTitle": "Wyjście",
  "recipe.section.outputHint":
    "Zapisuje kopie pasujących notatek w osobnym folderze. Każde uruchomienie zastępuje notatki wyjściowe o tych samych nazwach plików.",
  "recipe.outputFolder": "Folder wyjściowy",
  "recipe.chooseOutputFolder": "Wybierz folder wyjściowy",
  "recipe.runButton": "Uruchom przepis",
  "recipe.recovery.title": "Nie udało się odczytać tego przepisu",
  "recipe.recovery.desc":
    "Pliki przepisów używają formatu JSON, a nie YAML. Popraw kod źródłowy poniżej lub wyczyść go, aby zacząć od nowa. Nic nie zostanie zapisane, dopóki nie zastosujesz poprawnego kodu.",
  "recipe.recovery.sourceAria": "Kod źródłowy przepisu",
  "recipe.recovery.applySource": "Zastosuj kod",
  "recipe.vaultRoot": "Katalog główny skarbca (/)",
  "recipe.chooseFolder": "Wybierz folder…",
  "recipe.folderAriaValue": "{label}: {path}",
  "recipe.searchFoldersOrNew": "Szukaj folderów lub wpisz nową ścieżkę…",
  "recipe.searchFolders": "Szukaj folderów…",
  "recipe.searchLscFiles": "Szukaj plików .lsc…",
  "recipe.choosePropertyOption": "Wybierz tytuł lub właściwość…",
  "recipe.noteTitleOption": "Tytuł notatki (nazwa pliku)",
  "recipe.hint.titleTarget":
    "Zmienia nazwę pliku każdej kopii, a nie jej zawartość.",
  "recipe.hint.findingProperties": "Wyszukiwanie właściwości tekstowych…",
  "recipe.hint.propertyUnavailable":
    "Właściwość „{property}” jest niedostępna w tym folderze.",
  "recipe.hint.noPropertiesFound":
    "Nie znaleziono niepustych właściwości tekstowych w notatkach tego folderu.",
  "recipe.hint.chooseInputForProperties":
    "Wybierz folder wejściowy, aby zobaczyć jego właściwości tekstowe.",
  "recipe.hint.addLscToRun":
    "Dodaj co najmniej jeden plik .lsc, aby uruchomić przepis.",
  "recipe.moveChangeUp": "Przenieś {path} (krok {step}) w górę",
  "recipe.moveChangeDown": "Przenieś {path} (krok {step}) w dół",
  "recipe.removeChange": "Usuń {path} (krok {step})",
  "recipe.rulesSkipped": " · pominięto: {count}",
  "recipe.readingRules": "Odczytywanie reguł…",
  "recipe.uncheckRuleHint":
    "Odznacz regułę, aby pominąć ją w tym kroku.",
  "recipe.noNamedRules": "Nie znaleziono nazwanych reguł w tym pliku.",
  "recipe.savedRulesMissing":
    "Zapisane reguły nie zostały już znalezione: {rules}.",
  "recipe.clearMissingRules": "Wyczyść brakujące reguły",
  "recipe.blocker.chooseInput": "Wybierz folder wejściowy.",
  "recipe.blocker.findingProperties": "Wyszukiwanie właściwości…",
  "recipe.blocker.couldNotReadProperties":
    "Nie udało się odczytać właściwości z folderu wejściowego.",
  "recipe.blocker.chooseProperty":
    "Wybierz tytuł notatki lub właściwość tekstową.",
  "recipe.blocker.addChange": "Dodaj plik zmian dźwiękowych.",
  "recipe.blocker.chooseOutput": "Wybierz folder wyjściowy.",
  "recipe.blocker.sameFolders":
    "Wybierz folder wyjściowy inny niż folder wejściowy.",
  "recipe.status.running": "Uruchamianie przepisu…",
  "recipe.status.waiting": "Oczekiwanie na poprzednie uruchomienie…",
  "recipe.status.ready": "Gotowe do uruchomienia.",
  "recipe.result.wroteOne": "Zapisano 1 notatkę.",
  "recipe.result.wroteMany": "Zapisano notatek: {count}.",
  "recipe.result.wroteOneWithSkipped": "Zapisano 1 notatkę · pominięto: {skipped}.",
  "recipe.result.wroteManyWithSkipped":
    "Zapisano notatek: {count} · pominięto: {skipped}.",
  "recipe.error.noLscFiles": "Nie znaleziono plików .lsc w skarbcu.",
  "recipe.error.lscNotFound": "Nie można znaleźć tego pliku zmian dźwiękowych.",
  "recipe.error.chooseFolders":
    "Wybierz folder wejściowy i wyjściowy przed uruchomieniem przepisu.",
  "recipe.error.chooseProperty":
    "Wybierz tytuł notatki lub tekstową właściwość frontmatter przed uruchomieniem przepisu.",
  "recipe.error.addChange":
    "Dodaj plik zmian dźwiękowych przed uruchomieniem przepisu.",
  "recipe.error.differentFolders":
    "Folder wejściowy i wyjściowy przepisu muszą się różnić.",
  "recipe.error.lscMissing": "Nie znaleziono pliku zmian dźwiękowych (.lsc).",
  "recipe.error.lexurgyResultCount":
    "Lexurgy nie zwróciło po jednym wyniku tekstowym dla każdej pozycji wejściowej ({count}).",
  "recipe.error.inputFolderMissing": "Folder wejściowy „{path}” nie istnieje.",
  "recipe.error.invalidVaultPath": "Nieprawidłowa ścieżka skarbca: „{path}”.",
  "recipe.error.outputFolderOccupied":
    "Ścieżka folderu wyjściowego „{path}” jest zajęta przez plik.",
  "recipe.error.duplicateOutput":
    "Więcej niż jedna notatka wejściowa utworzyłaby plik „{path}”.",
  "recipe.error.outputNotOrdinaryFile":
    "Ścieżka wyjściowa „{path}” nie jest zwykłym plikiem; przepis jej nie zastąpi.",
  "recipe.error.outputNotWritableNote":
    "Ścieżka wyjściowa „{path}” już istnieje, ale nie jest zapisywalną notatką Markdown.",
  "recipe.error.invalidTitleEmpty":
    "Nieprawidłowy tytuł notatki {title}: jest pusty lub zawiera tylko białe znaki.",
  "recipe.error.invalidTitleDot":
    "Nieprawidłowy tytuł notatki {title}: zaczyna się od kropki, którą Obsidian traktuje jako plik ukryty.",
  "recipe.error.invalidTitleIllegalChar":
    "Nieprawidłowy tytuł notatki {title}: zawiera znak niedozwolony w nazwach plików.",
  "recipe.error.invalidTitleReserved":
    "Nieprawidłowy tytuł notatki {title}: to zastrzeżona nazwa urządzenia.",
  "recipe.error.invalidTitleTooLong":
    "Nieprawidłowy tytuł notatki {title}: nazwa pliku przekracza 255 bajtów.",
  "recipe.error.yamlLocateFailed":
    "Nie udało się odnaleźć wybranej wartości YAML.",
  "recipe.error.yamlAnchorReferenced":
    "Wybrana wartość YAML jest kotwicą używaną w innym miejscu notatki.",
  "recipe.error.yamlReplaceFailed":
    "Nie udało się bezpiecznie zastąpić wybranego tekstu YAML.",
  "recipe.error.folderIsLink":
    "Folder „{path}” jest dowiązaniem. Zamiast tego wybierz jego oryginalną lokalizację.",
  "recipe.error.folderOccupied": "Ścieżka folderu „{path}” jest zajęta przez plik.",
  "recipe.error.folderNestedVault":
    "Folder „{path}” należy do innego skarbca Obsidian.",
  "recipe.error.disabledRuleNotFound":
    "Nie znaleziono wyłączonej reguły „{name}”.",
  "recipe.error.ambiguousRuleBody":
    "Nie można zidentyfikować treści reguły „{name}” w wierszu {line}.",
  "recipe.error.invalidJson": "Nieprawidłowy JSON przepisu: {error}",
  "recipe.error.expectedObject": "Nieprawidłowy przepis: oczekiwano obiektu JSON.",
  "recipe.error.invalidTarget":
    'Nieprawidłowy przepis: jeśli pole target jest ustawione, musi mieć wartość "title".',
  "recipe.error.invalidFolders":
    'Nieprawidłowy przepis: inputFolder i outputFolder muszą być ścieżkami ("/" dla katalogu głównego skarbca) lub null.',
  "recipe.error.invalidProperty":
    "Nieprawidłowy przepis: pole property musi być tekstem.",
  "recipe.error.invalidChanges":
    "Nieprawidłowy przepis: pole changes musi być tablicą.",
  "recipe.error.invalidChangeItem":
    "Nieprawidłowy przepis: krok {index} wymaga ścieżki pliku oraz tablicy disabledRules z nazwami reguł.",

  // Starter vault / demo
  "demo.noticeDesktop":
    "Utworzono skarbiec startowy Langscape. Otwórz Demo.recipe i kliknij „Uruchom przepis”.",
  "demo.noticeMobile":
    "Utworzono skarbiec startowy Langscape. Wypróbuj demonstracyjne notatki z czcionkami i drzewami składniowymi.",
  "demo.tree.heading": "Drzewa składniowe",
  "demo.tree.intro": "Drzewo zajmuje własny wiersz Markdown:",
  "demo.tree.desktopTip":
    "Czcionki wyświetlają się wewnątrz etykiet węzłów. Najedź na węzeł, aby zobaczyć przyciski dodawania i usuwania, kliknij etykietę, aby ją zmienić, przeciągnij węzeł, aby przenieść jego poddrzewo, oraz użyj przełącznika w prawym górnym rogu, aby wyrównać drzewo.",
  "demo.tree.mobileTip":
    "Czcionki wyświetlają się wewnątrz etykiet węzłów. Przełącz na Widok czytania, aby zobaczyć wyrenderowane drzewo.",
  "demo.font.heading": "Niestandardowe systemy pisma",
  "demo.font.intro1":
    "Langscape wczytuje dowolny plik `.ttf`, `.otf`, `.woff` lub `.woff2` ze skarbca i nadaje mu rodzinę CSS.",
  "demo.font.intro2":
    "Użyj poniższej składni śródliniowej w Podglądzie na żywo lub Widoku czytania:",
  "demo.font.rendersAs":
    "`{Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}` wyświetla się jako {Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}.",
  "demo.font.frontmatterIntro":
    "Aby ustawić czcionkę dla całej notatki, użyj frontmatter:",
  "demo.font.commandTip":
    "Wypróbuj polecenie **Langscape: {command}**, aby wybrać czcionkę wizualnie.",
  "demo.readme.heading": "Demo Langscape",
  "demo.readme.intro":
    "Ten folder został utworzony poleceniem **Langscape: {command}**.",
  "demo.readme.recipeItem":
    "- `Recipes/Demo.recipe` — stosuje zmiany Lexurgy do właściwości `word`.",
  "demo.readme.protoItem":
    "- `Words/Proto` — jedna notatka na prasłowo z polem `word:` we frontmatter.",
  "demo.readme.changesItem":
    "- `Changes/Demo.lsc` — zmiany dźwiękowe Lexurgy.",
  "demo.readme.fontFileItem":
    "- `Fonts/NotoSansGothic-Regular.ttf` — czcionka na licencji OFL używana w demonstracji czcionek.",
  "demo.readme.fontDemoItem":
    "- `Notes/Font demo.md` — śródliniowe przykłady `{nickname: text}`.",
  "demo.readme.treeDemoItem":
    "- `Notes/Tree demo.md` — drzewo składniowe z czcionką wewnątrz etykiety węzła.",
  "demo.readme.runTip":
    "Otwórz przepis i kliknij **{runButton}**. Kopie pojawią się w `Words/Modern`; notatki prajęzykowe pozostaną nietknięte.",
  "demo.readme.installTip":
    "Zainstaluj oficjalny interfejs CLI Lexurgy osobno, a następnie dodaj go do PATH lub skonfiguruj w ustawieniach Langscape.",
  "demo.proto.apaDesc": "Zrekonstruowana praforma używana przez przepis demonstracyjny.",
};
