import type { TranslationCatalog } from "../types";

export const el: TranslationCatalog = {
  // Common
  "common.cancel": "Ακύρωση",
  "common.ok": "Εντάξει",
  "common.continue": "Συνέχεια",
  "common.save": "Αποθήκευση",
  "common.delete": "Διαγραφή",
  "common.remove": "Αφαίρεση",
  "common.insert": "Εισαγωγή",
  "common.search": "Αναζήτηση",
  "common.settings": "Ρυθμίσεις",
  "common.advanced": "Σύνθετα",
  "common.retry": "Δοκιμή ξανά",
  "common.back": "Πίσω",
  "common.checking": "Έλεγχος…",
  "common.notFound": "δεν βρέθηκε",

  // Commands
  "commands.insertFontSpan": "Εισαγωγή κειμένου με προσαρμοσμένη γραμματοσειρά",
  "commands.insertSyntaxTree": "Εισαγωγή συντακτικού δέντρου",
  "commands.mergeTableCells": "Συγχώνευση κελιών πίνακα",
  "commands.splitTableCell": "Διαχωρισμός συγχωνευμένου κελιού πίνακα",
  "commands.rescanFonts": "Εκ νέου σάρωση γραμματοσειρών θησαυροφυλακίου",
  "commands.createStarterVault": "Δημιουργία θησαυροφυλακίου εκκίνησης",
  "commands.openSettings": "Άνοιγμα ρυθμίσεων",
  "commands.createSoundChangeFile": "Δημιουργία αρχείου φωνητικών αλλαγών",
  "commands.createRecipe": "Δημιουργία συνταγής",

  // Context menus
  "menus.syntaxTree": "Συντακτικό δέντρο",
  "menus.newLexurgyFile": "Νέο αρχείο Lexurgy",
  "menus.newRecipe": "Νέα συνταγή",
  "menus.mergeCells": "Συγχώνευση κελιών",
  "menus.splitCells": "Διαχωρισμός κελιών",

  // Notices & desktop defaults
  "notices.openMarkdownForFont":
    "Ανοίξτε μια σημείωση Markdown για να εισαγάγετε κείμενο με προσαρμοσμένη γραμματοσειρά.",
  "notices.noFontsLoaded":
    "Δεν έχουν φορτωθεί γραμματοσειρές. Αποθέστε ένα αρχείο γραμματοσειράς οπουδήποτε στο θησαυροφυλάκιο.",
  "notices.openMarkdownForTree":
    "Ανοίξτε μια σημείωση Markdown για να εισαγάγετε ένα συντακτικό δέντρο.",
  "notices.loadedFontsOne": "Το Langscape φόρτωσε 1 γραμματοσειρά.",
  "notices.loadedFontsMany": "Το Langscape φόρτωσε {count} γραμματοσειρές.",
  "notices.createStarterVaultFailed":
    "Δεν ήταν δυνατή η δημιουργία του θησαυροφυλακίου εκκίνησης: {error}",
  "notices.createFileFailed":
    "Δεν ήταν δυνατή η δημιουργία αρχείου .{extension}: {error}",
  "desktop.defaultSoundChangeFileName": "Φωνητικές αλλαγές",
  "desktop.defaultRecipeFileName": "Συνταγή",

  // Settings
  "settings.fonts.heading": "Γραμματοσειρές",
  "settings.fonts.vaultFontsName": "Γραμματοσειρές θησαυροφυλακίου",
  "settings.fonts.vaultFontsDesc":
    "Οι γραμματοσειρές εντοπίζονται παντού στο θησαυροφυλάκιο. Ορίστε ένα σύντομο ψευδώνυμο για να χρησιμοποιείτε {nickname: text} στις σημειώσεις.",
  "settings.fonts.rescan": "Εκ νέου σάρωση",
  "settings.fonts.discoveredName": "Γραμματοσειρές που εντοπίστηκαν",
  "settings.fonts.loadedOne": "Φορτώθηκε 1 γραμματοσειρά.",
  "settings.fonts.loadedMany": "Φορτώθηκαν {count} γραμματοσειρές.",
  "settings.fonts.empty":
    "Δεν βρέθηκαν γραμματοσειρές. Αποθέστε ένα αρχείο .ttf/.otf/.woff/.woff2 οπουδήποτε στο θησαυροφυλάκιο και έπειτα πατήστε Εκ νέου σάρωση.",
  "settings.fonts.sourceVault": "θησαυροφυλάκιο",
  "settings.fonts.sourceWeb": "ιστός",
  "settings.fonts.loadError": "Δεν ήταν δυνατή η φόρτωση της γραμματοσειράς: {error}",
  "settings.fonts.setNicknameAria": "Ορισμός ψευδωνύμου γραμματοσειράς",
  "settings.fonts.moreOptionsAria": "Περισσότερες επιλογές για {name}",
  "settings.fonts.disableHeaderBold": "Απενεργοποίηση έντονων σε επικεφαλίδες",
  "settings.fonts.deleteFontAria": "Διαγραφή γραμματοσειράς",
  "settings.fonts.removeFontAria": "Αφαίρεση γραμματοσειράς",
  "settings.fonts.nicknameModalTitle": "Ψευδώνυμο γραμματοσειράς",
  "settings.fonts.nicknameModalDesc":
    "Ένας σύντομος κωδικός για {nickname: text}. Χρησιμοποιήστε γράμματα, αριθμούς, κάτω παύλες ή παύλες· αφήστε το κενό για να χρησιμοποιηθεί το όνομα της γραμματοσειράς.",
  "settings.fonts.nicknameInvalid":
    "Τα ψευδώνυμα μπορούν να περιέχουν μόνο γράμματα, αριθμούς, κάτω παύλες και παύλες.",
  "settings.fonts.nicknameInUse":
    "Αυτό το ψευδώνυμο γραμματοσειράς χρησιμοποιείται ήδη.",
  "settings.fonts.deleteConfirmTitle": "Διαγραφή της «{name}»;",
  "settings.fonts.removeConfirmTitle": "Αφαίρεση της «{name}»;",
  "settings.fonts.deleteConfirmBody":
    "Αυτή η ενέργεια μετακινεί το «{path}» στον κάδο απορριμμάτων.",
  "settings.fonts.removeConfirmBody":
    "Αυτή η ενέργεια αφαιρεί την καταχώριση γραμματοσειράς από τις ρυθμίσεις του Langscape.",
  "settings.fonts.deletedNotice": "Διαγράφηκε η «{name}».",
  "settings.fonts.removedNotice": "Αφαιρέθηκε η «{name}».",
  "settings.fonts.deleteFailedNotice":
    "Δεν ήταν δυνατή η διαγραφή της γραμματοσειράς: {error}",
  "settings.lexurgy.heading": "Lexurgy",
  "settings.lexurgy.statusName": "Κατάσταση Lexurgy",
  "settings.lexurgy.openReleases": "Άνοιγμα επίσημων εκδόσεων του Lexurgy",
  "settings.lexurgy.testButton": "Δοκιμή",
  "settings.lexurgy.testSuccess": "Το Lexurgy λειτουργεί ({version}).",
  "settings.lexurgy.testFailed": "Η δοκιμή του Lexurgy απέτυχε: {error}",
  "settings.lexurgy.javaPathName": "Διαδρομή Java",
  "settings.lexurgy.javaPathDesc":
    "Αν μείνει κενό, χρησιμοποιείται το JAVA_HOME ή το java στο PATH.",
  "settings.lexurgy.lexurgyPathName": "Διαδρομή Lexurgy",
  "settings.lexurgy.lexurgyPathDesc": "Κατάλογος εγκατάστασης, σενάριο bin ή .jar.",
  "settings.lexurgy.thirdPartyName": "Ειδοποίηση τρίτων",
  "settings.lexurgy.thirdPartyDesc":
    "Το Lexurgy είναι ξεχωριστό πρόγραμμα με άδεια GPL-3.0 και δεν περιλαμβάνεται στο Langscape.",
  "settings.lexurgy.desktopOnly":
    "Το Lexurgy και οι συνταγές φωνητικών αλλαγών είναι διαθέσιμα μόνο σε υπολογιστή.",
  "settings.lexurgy.getJava": "Λήψη Java",

  // Fonts
  "fonts.picker.title": "Εισαγωγή κειμένου με προσαρμοσμένη γραμματοσειρά",
  "fonts.picker.desc":
    "Επιλέξτε μια γραμματοσειρά από το θησαυροφυλάκιό σας. Η σύνταξη που εισάγεται λειτουργεί στη Ζωντανή προεπισκόπηση, στην Προβολή ανάγνωσης και στο εξαγόμενο HTML.",
  "fonts.picker.filterPlaceholder": "Φιλτράρισμα γραμματοσειρών…",
  "fonts.picker.noMatches":
    "Καμία γραμματοσειρά δεν ταιριάζει με αυτή την αναζήτηση.",
  "fonts.picker.empty":
    "Δεν βρέθηκαν ακόμη γραμματοσειρές. Αποθέστε ένα αρχείο .ttf/.otf/.woff/.woff2 οπουδήποτε στο θησαυροφυλάκιο.",
  "fonts.picker.vaultFont": "γραμματοσειρά θησαυροφυλακίου",
  "fonts.picker.webFont": "γραμματοσειρά ιστού",
  "fonts.render.editPlaceholderTitle": "Επεξεργασία κειμένου {name}",
  "fonts.render.typeToPreview": "Πληκτρολογήστε για προεπισκόπηση…",
  "fonts.manager.fileNotFound":
    "Δεν βρέθηκε το αρχείο προσαρμοσμένης γραμματοσειράς: {path}",
  "fonts.manager.couldNotRead": "Δεν ήταν δυνατή η ανάγνωση του {path}: {error}",
  "fonts.manager.sourceUnreadable":
    "Δεν ήταν δυνατή η ανάγνωση της πηγής της γραμματοσειράς.",
  "fonts.manager.unknownError": "Άγνωστο σφάλμα γραμματοσειράς",

  // Path picker
  "pathPicker.noMatches": "Δεν υπάρχουν αποτελέσματα",
  "pathPicker.create": "Δημιουργία «{path}»",

  // Syntax trees
  "tree.addChildNode": "Προσθήκη θυγατρικού κόμβου",
  "tree.addSubtext": "Προσθήκη δευτερεύοντος κειμένου",
  "tree.editSubtext": "Επεξεργασία δευτερεύοντος κειμένου",
  "tree.addNodeSubtextAria": "Προσθήκη δευτερεύοντος κειμένου κόμβου",
  "tree.editNodeSubtextAria": "Επεξεργασία δευτερεύοντος κειμένου κόμβου",
  "tree.subtextPlaceholder": "χαρακτηριστικό",
  "tree.deleteNode": "Διαγραφή κόμβου",
  "tree.deleteTree": "Διαγραφή δέντρου",
  "tree.alignLeft": "Στοίχιση δέντρου αριστερά",
  "tree.alignCenter": "Κεντράρισμα δέντρου",
  "tree.confirmDeleteTitle": "Διαγραφή υποδέντρου;",
  "tree.thisNode": "αυτός ο κόμβος",
  "tree.confirmDeleteBodyOne":
    "Να διαγραφεί το «{label}» και ο 1 απόγονός του;",
  "tree.confirmDeleteBodyMany":
    "Να διαγραφεί το «{label}» και οι {count} απόγονοί του;",
  "tree.drag.hint": "Αποθέστε σε μια ετικέτα ή σε ένα πλευρικό σημάδι",
  "tree.drag.child": "Προσθήκη ως τελευταίος θυγατρικός κόμβος",
  "tree.drag.before": "Εισαγωγή πριν",
  "tree.drag.after": "Εισαγωγή μετά",

  // Tables
  "table.error.cursorNotInTable":
    "Τοποθετήστε πρώτα τον δρομέα μέσα σε έναν πίνακα Markdown.",
  "table.error.selectionOutsideTable":
    "Η επιλογή πρέπει να παραμείνει μέσα σε έναν πίνακα Markdown.",
  "table.error.selectAtLeastTwo":
    "Επιλέξτε τουλάχιστον δύο κελιά για συγχώνευση.",
  "table.error.notMerged": "Αυτό το κελί δεν είναι συγχωνευμένο.",
  "table.error.noCellLeft": "Δεν υπάρχει κελί αριστερά.",
  "table.error.noCellRight": "Δεν υπάρχει κελί δεξιά.",
  "table.error.noCellUp": "Δεν υπάρχει κελί από πάνω.",
  "table.error.noCellDown": "Δεν υπάρχει κελί από κάτω.",

  // Sound changes & test bench
  "soundchange.viewTitle": "Φωνητικές αλλαγές",
  "soundchange.notChecked": "Μη ελεγμένο",
  "soundchange.resizerAria": "Αλλαγή μεγέθους πάγκου δοκιμών",
  "soundchange.resizerTitle":
    "Σύρετε για να αλλάξετε το μέγεθος του πάγκου δοκιμών · διπλό κλικ για επαναφορά",
  "soundchange.compiles": "Μεταγλωττίστηκε",
  "soundchange.validLexurgy": "Έγκυρο Lexurgy",
  "soundchange.errorStatus": "Σφάλμα",
  "soundchange.errorStatusLine": "Σφάλμα · γραμμή {line}",
  "soundchange.invalidFile": "Μη έγκυρο αρχείο Lexurgy",
  "soundchange.lineLabel": "Γραμμή {line}",
  "soundchange.lineError": "Γραμμή {line}: {message}",
  "soundchange.clickToJumpError": "Κάντε κλικ για μετάβαση στο σφάλμα",
  "soundchange.testBench": "Πάγκος δοκιμών",
  "soundchange.runAria": "Εφαρμογή φωνητικών αλλαγών στις δοκιμαστικές λέξεις",
  "soundchange.run": "Εκτέλεση",
  "soundchange.running": "Εκτέλεση…",
  "soundchange.docsAria": "Άνοιγμα τεκμηρίωσης Lexurgy",
  "soundchange.docs": "Τεκμηρίωση",
  "soundchange.openDocsFailed":
    "Δεν ήταν δυνατό το άνοιγμα της καρτέλας τεκμηρίωσης του Lexurgy.",
  "soundchange.words": "Λέξεις",
  "soundchange.fromRule": "Από κανόνα",
  "soundchange.allRules": "Όλοι οι κανόνες",
  "soundchange.stopBefore": "Διακοπή πριν από",
  "soundchange.endOfFile": "Τέλος αρχείου",
  "soundchange.traceAppliedRules": "Ιχνηλάτηση εφαρμοσμένων κανόνων",
  "soundchange.checkingLexurgy": "Έλεγχος Lexurgy…",
  "soundchange.lexurgyReady": "Το Lexurgy είναι έτοιμο",
  "soundchange.lexurgyReadyVersion": "Το Lexurgy είναι έτοιμο · {version}",
  "soundchange.lexurgyNotFound": "Το Lexurgy δεν βρέθηκε",
  "soundchange.lexurgyUnavailable": "Το Lexurgy δεν είναι διαθέσιμο",
  "soundchange.enterWordError": "Εισαγάγετε τουλάχιστον μία λέξη για δοκιμή.",
  "soundchange.tooManyWordsError":
    "Πάρα πολλές λέξεις ({count})· ο πάγκος δοκιμών περιορίζεται στις {max}.",
  "soundchange.emptyFileError": "Το αρχείο φωνητικών αλλαγών είναι κενό.",
  "soundchange.lexurgyRequired": "Απαιτείται το Lexurgy",
  "soundchange.whatIsLexurgy": "Τι είναι το Lexurgy;",
  "soundchange.tableInput": "Είσοδος",
  "soundchange.tableOutput": "Έξοδος",
  "soundchange.tableTrace": "Ίχνος",
  "soundchange.showTraceForAria": "Εμφάνιση ίχνους για «{word}»",
  "soundchange.noTraceCollected":
    "Δεν συλλέχθηκε ίχνος για αυτή την εκτέλεση. Εκτελέστε ξανά με ενεργοποιημένη την επιλογή «Ιχνηλάτηση εφαρμοσμένων κανόνων».",
  "soundchange.noRulesChanged":
    "Κανένας κανόνας δεν τροποποίησε τις επιλεγμένες λέξεις.",
  "soundchange.scrollTraceLeft": "Κύλιση ίχνους αριστερά",
  "soundchange.scrollTraceRight": "Κύλιση ίχνους δεξιά",
  "soundchange.traceTableAria":
    "Πίνακας ίχνους· κάντε κύλιση οριζόντια για να δείτε περισσότερες λέξεις",
  "soundchange.traceTableTitle":
    "Κάντε κύλιση οριζόντια για να δείτε περισσότερες λέξεις",
  "soundchange.tableIteration": "Επανάληψη",

  // Lexurgy docs & environment
  "lexurgy.setupHint":
    "Κατεβάστε και αποσυμπιέστε μόνοι σας το επίσημο CLI του Lexurgy και έπειτα ορίστε τη διαδρομή του Lexurgy στις ρυθμίσεις του Langscape ή προσθέστε το lexurgy στο PATH.",
  "lexurgy.docs.title": "Τεκμηρίωση Lexurgy",
  "lexurgy.docs.contents": "Περιεχόμενα",
  "lexurgy.docs.jumpToSection": "Μετάβαση στην ενότητα",
  "lexurgy.docs.viewOnline": "Προβολή στο διαδίκτυο",
  "lexurgy.docs.loading": "Φόρτωση τεκμηρίωσης Lexurgy…",
  "lexurgy.docs.loadFailed":
    "Δεν ήταν δυνατή η φόρτωση της τεκμηρίωσης του Lexurgy. Ελέγξτε τη σύνδεσή σας, δοκιμάστε ξανά ή χρησιμοποιήστε την επιλογή Προβολή στο διαδίκτυο.",
  "lexurgy.docs.inputWords": "Λέξεις εισόδου",
  "lexurgy.docs.examplesUnavailable":
    "Τα παραδείγματα δεν είναι διαθέσιμα σε αυτή την καρτέλα. ",
  "lexurgy.docs.viewInteractiveOnline":
    "Προβολή των διαδραστικών παραδειγμάτων στο διαδίκτυο",
  "lexurgy.docs.noArticle": "Το επίσημο εγχειρίδιο δεν επέστρεψε κάποιο άρθρο.",
  "lexurgy.error.desktopOnly":
    "Το Lexurgy είναι διαθέσιμο μόνο σε υπολογιστή.",
  "lexurgy.error.javaNotFound":
    "Η Java δεν βρέθηκε. Το Lexurgy συνιστά Java 17 ή νεότερη έκδοση. Εγκαταστήστε ένα JRE και έπειτα ορίστε τη διαδρομή του στις ρυθμίσεις του Langscape (ή προσθέστε το java στο PATH).",
  "lexurgy.error.configuredPathUnusable":
    "Η ρυθμισμένη διαδρομή του Lexurgy δεν ήταν χρησιμοποιήσιμη: {path}",
  "lexurgy.error.notFound":
    "Το Lexurgy δεν βρέθηκε. Κατεβάστε και αποσυμπιέστε το επίσημο CLI ξεχωριστά ή υποδείξτε στο Langscape μια υπάρχουσα εγκατάσταση στις ρυθμίσεις.",
  "lexurgy.error.notInstalled": "Το Lexurgy δεν είναι εγκατεστημένο.",
  "lexurgy.error.notInstalledHint":
    "Το Lexurgy δεν είναι εγκατεστημένο. Κατεβάστε το ξεχωριστά και έπειτα ρυθμίστε τη διαδρομή του στις ρυθμίσεις του Langscape.",
  "lexurgy.error.serverStopped": "Ο διακομιστής του Lexurgy διακόπηκε.",
  "lexurgy.error.startTimeout":
    "Το Lexurgy δεν ξεκίνησε εντός {seconds} δευτερολέπτων. Ελέγξτε τις διαδρομές Java και Lexurgy στις ρυθμίσεις του Langscape.",
  "lexurgy.error.responseTimeout":
    "Το Lexurgy καθυστέρησε περισσότερο από {seconds} δευτερόλεπτα να απαντήσει. Η διεργασία επανεκκινήθηκε.",
  "lexurgy.error.unexpectedApplyResponse":
    "Το Lexurgy επέστρεψε μη αναμενόμενη απάντηση σε αίτημα εφαρμογής.",
  "lexurgy.error.writeFailed":
    "Δεν ήταν δυνατή η εγγραφή στο Lexurgy: {error}",
  "lexurgy.error.exitedUnexpectedly":
    "Η διεργασία του Lexurgy τερματίστηκε απροσδόκητα ({reason}). Ελέγξτε ότι η Java και το Lexurgy έχουν εγκατασταθεί σωστά.",
  "lexurgy.error.unknownReason": "άγνωστη αιτία",
  "lexurgy.error.commandNotFound":
    "Δεν βρέθηκε το «{command}». Εγκαταστήστε το Lexurgy ή ορίστε τις διαδρομές Java/Lexurgy στις ρυθμίσεις.",
  "lexurgy.error.couldNotStart":
    "Δεν ήταν δυνατή η εκκίνηση του Lexurgy ({command}): {error}",
  "lexurgy.error.unknownProtocolError": "Άγνωστο σφάλμα Lexurgy",
  "lexurgy.install.onPath": "Lexurgy στο PATH ({path})",
  "lexurgy.install.existing": "Υπάρχον Lexurgy",
  "lexurgy.install.existingVersion": "Υπάρχον Lexurgy {version}",
  "lexurgy.install.jar": "Αρχείο jar του Lexurgy ({path})",
  "lexurgy.install.executable": "Εκτελέσιμο Lexurgy ({path})",

  // Recipes
  "recipe.title": "Συνταγή φωνητικών αλλαγών",
  "recipe.subtitle":
    "Εφαρμόστε ένα διατεταγμένο σύνολο φωνητικών αλλαγών σε μια ιδιότητα των σημειώσεων λέξεών σας.",
  "recipe.settingsAria": "Ρυθμίσεις συνταγής",
  "recipe.section.inputTitle": "Είσοδος",
  "recipe.section.inputHint":
    "Επιλέξτε έναν φάκελο και έπειτα μετασχηματίστε τους τίτλους σημειώσεων ή μια ιδιότητα κειμένου.",
  "recipe.inputFolder": "Φάκελος εισόδου",
  "recipe.chooseInputFolder": "Επιλογή φακέλου εισόδου",
  "recipe.property": "Ιδιότητα",
  "recipe.section.changesTitle": "Φωνητικές αλλαγές",
  "recipe.section.changesHint":
    "Τα αρχεία εκτελούνται από πάνω προς τα κάτω. Κάθε βήμα μπορεί να παραλείψει μεμονωμένους κανόνες.",
  "recipe.addSoundChangesButton": "Προσθήκη φωνητικών αλλαγών…",
  "recipe.addSoundChangesTitle": "Προσθήκη φωνητικών αλλαγών",
  "recipe.section.outputTitle": "Έξοδος",
  "recipe.section.outputHint":
    "Γράφει αντίγραφα των σημειώσεων που ταιριάζουν σε ξεχωριστό φάκελο. Κάθε εκτέλεση αντικαθιστά τις σημειώσεις εξόδου με τα ίδια ονόματα αρχείων.",
  "recipe.outputFolder": "Φάκελος εξόδου",
  "recipe.chooseOutputFolder": "Επιλογή φακέλου εξόδου",
  "recipe.runButton": "Εκτέλεση συνταγής",
  "recipe.recovery.title": "Δεν ήταν δυνατή η ανάγνωση αυτής της συνταγής",
  "recipe.recovery.desc":
    "Τα αρχεία συνταγών χρησιμοποιούν JSON, όχι YAML. Διορθώστε τον πηγαίο κώδικα παρακάτω ή εκκαθαρίστε τον για να ξεκινήσετε από την αρχή. Τίποτα δεν αποθηκεύεται μέχρι να εφαρμόσετε αναγνώσιμο πηγαίο κώδικα.",
  "recipe.recovery.sourceAria": "Πηγαίος κώδικας συνταγής",
  "recipe.recovery.applySource": "Εφαρμογή πηγαίου κώδικα",
  "recipe.vaultRoot": "Ρίζα θησαυροφυλακίου (/)",
  "recipe.chooseFolder": "Επιλογή φακέλου…",
  "recipe.folderAriaValue": "{label}: {path}",
  "recipe.searchFoldersOrNew": "Αναζήτηση φακέλων ή πληκτρολόγηση νέας διαδρομής…",
  "recipe.searchFolders": "Αναζήτηση φακέλων…",
  "recipe.searchLscFiles": "Αναζήτηση αρχείων .lsc…",
  "recipe.choosePropertyOption": "Επιλογή τίτλου ή ιδιότητας…",
  "recipe.noteTitleOption": "Τίτλος σημείωσης (όνομα αρχείου)",
  "recipe.hint.titleTarget":
    "Αλλάζει το όνομα αρχείου κάθε αντιγράφου, όχι το περιεχόμενό του.",
  "recipe.hint.findingProperties": "Αναζήτηση ιδιοτήτων κειμένου…",
  "recipe.hint.propertyUnavailable":
    "Η ιδιότητα «{property}» δεν είναι διαθέσιμη σε αυτόν τον φάκελο.",
  "recipe.hint.noPropertiesFound":
    "Δεν βρέθηκαν μη κενές ιδιότητες κειμένου στις σημειώσεις αυτού του φακέλου.",
  "recipe.hint.chooseInputForProperties":
    "Επιλέξτε έναν φάκελο εισόδου για να δείτε τις ιδιότητες κειμένου του.",
  "recipe.hint.addLscToRun":
    "Προσθέστε τουλάχιστον ένα αρχείο .lsc για να εκτελέσετε τη συνταγή.",
  "recipe.moveChangeUp": "Μετακίνηση {path} (βήμα {step}) προς τα πάνω",
  "recipe.moveChangeDown": "Μετακίνηση {path} (βήμα {step}) προς τα κάτω",
  "recipe.removeChange": "Αφαίρεση {path} (βήμα {step})",
  "recipe.rulesSkipped": " · παραλείφθηκαν {count}",
  "recipe.readingRules": "Ανάγνωση κανόνων…",
  "recipe.uncheckRuleHint":
    "Αποεπιλέξτε έναν κανόνα για να παραλειφθεί σε αυτό το βήμα.",
  "recipe.noNamedRules": "Δεν βρέθηκαν επώνυμοι κανόνες σε αυτό το αρχείο.",
  "recipe.savedRulesMissing":
    "Οι αποθηκευμένοι κανόνες δεν βρίσκονται πλέον: {rules}.",
  "recipe.clearMissingRules": "Εκκαθάριση απόντων κανόνων",
  "recipe.blocker.chooseInput": "Επιλέξτε έναν φάκελο εισόδου.",
  "recipe.blocker.findingProperties": "Αναζήτηση ιδιοτήτων…",
  "recipe.blocker.couldNotReadProperties":
    "Δεν ήταν δυνατή η ανάγνωση ιδιοτήτων από τον φάκελο εισόδου.",
  "recipe.blocker.chooseProperty":
    "Επιλέξτε τον τίτλο της σημείωσης ή μια ιδιότητα κειμένου.",
  "recipe.blocker.addChange": "Προσθέστε ένα αρχείο φωνητικών αλλαγών.",
  "recipe.blocker.chooseOutput": "Επιλέξτε έναν φάκελο εξόδου.",
  "recipe.blocker.sameFolders":
    "Επιλέξτε έναν φάκελο εξόδου διαφορετικό από τον φάκελο εισόδου.",
  "recipe.status.running": "Εκτέλεση συνταγής…",
  "recipe.status.waiting": "Αναμονή για την προηγούμενη εκτέλεση…",
  "recipe.status.ready": "Έτοιμο για εκτέλεση.",
  "recipe.result.wroteOne": "Γράφτηκε 1 σημείωση.",
  "recipe.result.wroteMany": "Γράφτηκαν {count} σημειώσεις.",
  "recipe.result.wroteOneWithSkipped":
    "Γράφτηκε 1 σημείωση · παραλείφθηκαν {skipped}.",
  "recipe.result.wroteManyWithSkipped":
    "Γράφτηκαν {count} σημειώσεις · παραλείφθηκαν {skipped}.",
  "recipe.error.noLscFiles":
    "Δεν βρέθηκαν αρχεία .lsc στο θησαυροφυλάκιο.",
  "recipe.error.lscNotFound":
    "Αυτό το αρχείο φωνητικών αλλαγών δεν βρέθηκε.",
  "recipe.error.chooseFolders":
    "Επιλέξτε έναν φάκελο εισόδου και έναν φάκελο εξόδου πριν εκτελέσετε τη συνταγή.",
  "recipe.error.chooseProperty":
    "Επιλέξτε τον τίτλο της σημείωσης ή μια ιδιότητα κειμένου στο frontmatter πριν εκτελέσετε τη συνταγή.",
  "recipe.error.addChange":
    "Προσθέστε ένα αρχείο φωνητικών αλλαγών πριν εκτελέσετε τη συνταγή.",
  "recipe.error.differentFolders":
    "Οι φάκελοι εισόδου και εξόδου της συνταγής πρέπει να είναι διαφορετικοί.",
  "recipe.error.lscMissing": "Δεν βρέθηκε το αρχείο φωνητικών αλλαγών (.lsc).",
  "recipe.error.lexurgyResultCount":
    "Το Lexurgy δεν επέστρεψε ένα αποτέλεσμα κειμένου για καθεμία από τις {count} εισόδους.",
  "recipe.error.inputFolderMissing":
    "Ο φάκελος εισόδου «{path}» δεν υπάρχει.",
  "recipe.error.invalidVaultPath": "Μη έγκυρη διαδρομή θησαυροφυλακίου «{path}».",
  "recipe.error.outputFolderOccupied":
    "Η διαδρομή του φακέλου εξόδου «{path}» καταλαμβάνεται από ένα αρχείο.",
  "recipe.error.duplicateOutput":
    "Περισσότερες από μία σημειώσεις εισόδου θα δημιουργούσαν το «{path}».",
  "recipe.error.outputNotOrdinaryFile":
    "Η διαδρομή εξόδου «{path}» δεν είναι κανονικό αρχείο· η συνταγή δεν θα την αντικαταστήσει.",
  "recipe.error.outputNotWritableNote":
    "Η διαδρομή εξόδου «{path}» υπάρχει ήδη αλλά δεν είναι εγγράψιμη σημείωση Markdown.",
  "recipe.error.invalidTitleEmpty":
    "Μη έγκυρος τίτλος σημείωσης {title}: είναι κενός ή περιέχει μόνο κενά διαστήματα.",
  "recipe.error.invalidTitleDot":
    "Μη έγκυρος τίτλος σημείωσης {title}: αρχίζει με τελεία, επομένως το Obsidian τον θεωρεί κρυφό.",
  "recipe.error.invalidTitleIllegalChar":
    "Μη έγκυρος τίτλος σημείωσης {title}: περιέχει χαρακτήρα που δεν επιτρέπεται στα ονόματα αρχείων.",
  "recipe.error.invalidTitleReserved":
    "Μη έγκυρος τίτλος σημείωσης {title}: είναι δεσμευμένο όνομα συσκευής.",
  "recipe.error.invalidTitleTooLong":
    "Μη έγκυρος τίτλος σημείωσης {title}: το όνομα αρχείου υπερβαίνει τα 255 byte.",
  "recipe.error.yamlLocateFailed":
    "Δεν ήταν δυνατός ο εντοπισμός της επιλεγμένης τιμής YAML.",
  "recipe.error.yamlAnchorReferenced":
    "Η επιλεγμένη τιμή YAML είναι άγκυρα που χρησιμοποιείται σε άλλο σημείο της σημείωσης.",
  "recipe.error.yamlReplaceFailed":
    "Δεν ήταν δυνατή η ασφαλής αντικατάσταση του επιλεγμένου κειμένου YAML.",
  "recipe.error.folderIsLink":
    "Ο φάκελος «{path}» είναι σύνδεσμος. Επιλέξτε αντ’ αυτού την αρχική του τοποθεσία.",
  "recipe.error.folderOccupied":
    "Η διαδρομή φακέλου «{path}» καταλαμβάνεται από ένα αρχείο.",
  "recipe.error.folderNestedVault":
    "Ο φάκελος «{path}» ανήκει σε άλλο θησαυροφυλάκιο Obsidian.",
  "recipe.error.disabledRuleNotFound":
    "Ο απενεργοποιημένος κανόνας «{name}» δεν βρέθηκε.",
  "recipe.error.ambiguousRuleBody":
    "Δεν είναι δυνατός ο εντοπισμός του σώματος του κανόνα «{name}» στη γραμμή {line}.",
  "recipe.error.invalidJson": "Μη έγκυρο JSON συνταγής: {error}",
  "recipe.error.expectedObject":
    "Μη έγκυρη συνταγή: αναμενόταν ένα αντικείμενο JSON.",
  "recipe.error.invalidTarget":
    'Μη έγκυρη συνταγή: αν οριστεί, το target πρέπει να είναι "title".',
  "recipe.error.invalidFolders":
    'Μη έγκυρη συνταγή: τα inputFolder και outputFolder πρέπει να είναι διαδρομές ("/" για τη ρίζα του θησαυροφυλακίου) ή null.',
  "recipe.error.invalidProperty":
    "Μη έγκυρη συνταγή: το property πρέπει να είναι κείμενο.",
  "recipe.error.invalidChanges":
    "Μη έγκυρη συνταγή: το changes πρέπει να είναι πίνακας.",
  "recipe.error.invalidChangeItem":
    "Μη έγκυρη συνταγή: η αλλαγή {index} χρειάζεται μια διαδρομή αρχείου και έναν πίνακα disabledRules με ονόματα κανόνων.",

  // Starter vault / demo
  "demo.noticeDesktop":
    "Δημιουργήθηκε το θησαυροφυλάκιο εκκίνησης του Langscape. Ανοίξτε το Demo.recipe και πατήστε Εκτέλεση συνταγής.",
  "demo.noticeMobile":
    "Δημιουργήθηκε το θησαυροφυλάκιο εκκίνησης του Langscape. Δοκιμάστε τις σημειώσεις επίδειξης για γραμματοσειρές και συντακτικά δέντρα.",
  "demo.tree.heading": "Συντακτικά δέντρα",
  "demo.tree.intro": "Ένα δέντρο βρίσκεται στη δική του γραμμή Markdown:",
  "demo.tree.desktopTip":
    "Οι γραμματοσειρές αποδίδονται μέσα στις ετικέτες των κόμβων. Περάστε τον δείκτη πάνω από έναν κόμβο για τα στοιχεία προσθήκης και διαγραφής, κάντε κλικ σε μια ετικέτα για να τη μετονομάσετε, σύρετε έναν κόμβο για να μετακινήσετε το υποδέντρο του και χρησιμοποιήστε τον διακόπτη επάνω δεξιά για να στοιχίσετε το δέντρο.",
  "demo.tree.mobileTip":
    "Οι γραμματοσειρές αποδίδονται μέσα στις ετικέτες των κόμβων. Μεταβείτε στην Προβολή ανάγνωσης για να δείτε το αποδομένο δέντρο.",
  "demo.font.heading": "Προσαρμοσμένα συστήματα γραφής",
  "demo.font.intro1":
    "Το Langscape φορτώνει οποιοδήποτε αρχείο `.ttf`, `.otf`, `.woff` ή `.woff2` στο θησαυροφυλάκιο και του αποδίδει μια οικογένεια CSS.",
  "demo.font.intro2":
    "Χρησιμοποιήστε την ενσωματωμένη σύνταξη παρακάτω στη Ζωντανή προεπισκόπηση ή στην Προβολή ανάγνωσης:",
  "demo.font.rendersAs":
    "Το `{Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}` αποδίδεται ως {Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}.",
  "demo.font.frontmatterIntro":
    "Για να ορίσετε γραμματοσειρά για ολόκληρη τη σημείωση, χρησιμοποιήστε το frontmatter:",
  "demo.font.commandTip":
    "Δοκιμάστε την εντολή **Langscape: {command}** για να επιλέξετε μια γραμματοσειρά οπτικά.",
  "demo.readme.heading": "Επίδειξη Langscape",
  "demo.readme.intro":
    "Αυτός ο φάκελος δημιουργήθηκε από την εντολή **Langscape: {command}**.",
  "demo.readme.recipeItem":
    "- `Recipes/Demo.recipe` — εφαρμόζει αλλαγές Lexurgy στην ιδιότητα `word`.",
  "demo.readme.protoItem":
    "- `Words/Proto` — μία σημείωση ανά πρωτολέξη, με `word:` στο frontmatter.",
  "demo.readme.changesItem": "- `Changes/Demo.lsc` — φωνητικές αλλαγές Lexurgy.",
  "demo.readme.fontFileItem":
    "- `Fonts/NotoSansGothic-Regular.ttf` — μια γραμματοσειρά OFL που χρησιμοποιείται στην επίδειξη γραμματοσειρών.",
  "demo.readme.fontDemoItem":
    "- `Notes/Font demo.md` — ενσωματωμένα παραδείγματα `{nickname: text}`.",
  "demo.readme.treeDemoItem":
    "- `Notes/Tree demo.md` — ένα συντακτικό δέντρο με γραμματοσειρά μέσα σε ετικέτα κόμβου.",
  "demo.readme.runTip":
    "Ανοίξτε τη συνταγή και πατήστε **{runButton}**. Τα αντίγραφα εμφανίζονται στο `Words/Modern`· οι σημειώσεις των πρωτολέξεων παραμένουν ανέπαφες.",
  "demo.readme.installTip":
    "Εγκαταστήστε ξεχωριστά το επίσημο CLI του Lexurgy και έπειτα προσθέστε το στο PATH ή ρυθμίστε το στις ρυθμίσεις του Langscape.",
  "demo.proto.apaDesc":
    "Μια ανακατασκευασμένη πρωτομορφή που χρησιμοποιείται από τη συνταγή επίδειξης.",
};
