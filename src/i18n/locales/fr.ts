import type { TranslationCatalog } from "../types";

export const fr: TranslationCatalog = {
  // Common
  "common.cancel": "Annuler",
  "common.ok": "OK",
  "common.continue": "Continuer",
  "common.save": "Enregistrer",
  "common.delete": "Supprimer",
  "common.remove": "Retirer",
  "common.insert": "Insérer",
  "common.search": "Rechercher",
  "common.settings": "Paramètres",
  "common.advanced": "Avancé",
  "common.retry": "Réessayer",
  "common.back": "Retour",
  "common.checking": "Vérification…",
  "common.notFound": "introuvable",

  // Commands
  "commands.insertFontSpan": "Insérer du texte en police personnalisée",
  "commands.insertSyntaxTree": "Insérer un arbre syntaxique",
  "commands.mergeTableCells": "Fusionner les cellules du tableau",
  "commands.splitTableCell": "Fractionner la cellule fusionnée",
  "commands.rescanFonts": "Analyser à nouveau les polices du coffre",
  "commands.createStarterVault": "Créer un coffre de démarrage",
  "commands.openSettings": "Ouvrir les paramètres",
  "commands.createSoundChangeFile": "Créer un fichier de changements phonétiques",
  "commands.createRecipe": "Créer une recette",

  // Context menus
  "menus.syntaxTree": "Arbre syntaxique",
  "menus.newLexurgyFile": "Nouveau fichier Lexurgy",
  "menus.newRecipe": "Nouvelle recette",
  "menus.mergeCells": "Fusionner les cellules",
  "menus.splitCells": "Fractionner les cellules",

  // Notices & desktop defaults
  "notices.openMarkdownForFont":
    "Ouvrez une note Markdown pour insérer du texte en police personnalisée.",
  "notices.noFontsLoaded":
    "Aucune police n’est chargée. Déposez un fichier de police n’importe où dans le coffre.",
  "notices.openMarkdownForTree":
    "Ouvrez une note Markdown pour insérer un arbre syntaxique.",
  "notices.loadedFontsOne": "Langscape a chargé 1 police.",
  "notices.loadedFontsMany": "Langscape a chargé {count} polices.",
  "notices.createStarterVaultFailed":
    "Impossible de créer le coffre de démarrage : {error}",
  "notices.createFileFailed": "Impossible de créer le fichier .{extension} : {error}",
  "desktop.defaultSoundChangeFileName": "Changements phonétiques",
  "desktop.defaultRecipeFileName": "Recette",

  // Settings
  "settings.fonts.heading": "Polices",
  "settings.fonts.vaultFontsName": "Polices du coffre",
  "settings.fonts.vaultFontsDesc":
    "Les polices sont détectées partout dans le coffre. Définissez un alias court pour utiliser {nickname: text} dans vos notes.",
  "settings.fonts.rescan": "Analyser à nouveau",
  "settings.fonts.discoveredName": "Polices détectées",
  "settings.fonts.loadedOne": "1 police chargée.",
  "settings.fonts.loadedMany": "{count} polices chargées.",
  "settings.fonts.empty":
    "Aucune police trouvée. Déposez un fichier .ttf/.otf/.woff/.woff2 n’importe où dans le coffre, puis cliquez sur Analyser à nouveau.",
  "settings.fonts.sourceVault": "coffre",
  "settings.fonts.sourceWeb": "web",
  "settings.fonts.loadError": "Impossible de charger la police : {error}",
  "settings.fonts.setNicknameAria": "Définir l’alias de la police",
  "settings.fonts.moreOptionsAria": "Plus d’options pour {name}",
  "settings.fonts.disableHeaderBold": "Désactiver le gras dans les titres",
  "settings.fonts.deleteFontAria": "Supprimer la police",
  "settings.fonts.removeFontAria": "Retirer la police",
  "settings.fonts.nicknameModalTitle": "Alias de la police",
  "settings.fonts.nicknameModalDesc":
    "Un code court pour {nickname: text}. Utilisez des lettres, chiffres, tirets bas ou tirets ; laissez vide pour utiliser le nom de la police.",
  "settings.fonts.nicknameInvalid":
    "Les alias ne peuvent contenir que des lettres, des chiffres, des tirets bas et des tirets.",
  "settings.fonts.nicknameInUse": "Cet alias de police est déjà utilisé.",
  "settings.fonts.deleteConfirmTitle": "Supprimer « {name} » ?",
  "settings.fonts.removeConfirmTitle": "Retirer « {name} » ?",
  "settings.fonts.deleteConfirmBody": "Cela déplace « {path} » vers la corbeille.",
  "settings.fonts.removeConfirmBody":
    "Cela retire l’entrée de police des paramètres de Langscape.",
  "settings.fonts.deletedNotice": "« {name} » supprimée.",
  "settings.fonts.removedNotice": "« {name} » retirée.",
  "settings.fonts.deleteFailedNotice": "Impossible de supprimer la police : {error}",
  "settings.lexurgy.heading": "Lexurgy",
  "settings.lexurgy.statusName": "État de Lexurgy",
  "settings.lexurgy.openReleases": "Ouvrir les versions officielles de Lexurgy",
  "settings.lexurgy.testButton": "Tester",
  "settings.lexurgy.testSuccess": "Lexurgy fonctionne ({version}).",
  "settings.lexurgy.testFailed": "Échec du test de Lexurgy : {error}",
  "settings.lexurgy.javaPathName": "Chemin de Java",
  "settings.lexurgy.javaPathDesc":
    "Laissez vide pour utiliser JAVA_HOME ou java dans PATH.",
  "settings.lexurgy.lexurgyPathName": "Chemin de Lexurgy",
  "settings.lexurgy.lexurgyPathDesc": "Dossier d’installation, script bin ou .jar.",
  "settings.lexurgy.thirdPartyName": "Avis tiers",
  "settings.lexurgy.thirdPartyDesc":
    "Lexurgy est un programme indépendant sous licence GPL-3.0 et n’est pas fourni avec Langscape.",
  "settings.lexurgy.desktopOnly":
    "Lexurgy et les recettes de changements phonétiques sont disponibles uniquement sur ordinateur.",
  "settings.lexurgy.getJava": "Obtenir Java",

  // Fonts
  "fonts.picker.title": "Insérer du texte en police personnalisée",
  "fonts.picker.desc":
    "Choisissez une police de votre coffre. La syntaxe insérée fonctionne dans l’Aperçu en direct, le Mode lecture et le HTML exporté.",
  "fonts.picker.filterPlaceholder": "Filtrer les polices…",
  "fonts.picker.noMatches": "Aucune police ne correspond à cette recherche.",
  "fonts.picker.empty":
    "Aucune police trouvée pour l’instant. Déposez un fichier .ttf/.otf/.woff/.woff2 n’importe où dans le coffre.",
  "fonts.picker.vaultFont": "police du coffre",
  "fonts.picker.webFont": "police web",
  "fonts.render.editPlaceholderTitle": "Modifier le texte en {name}",
  "fonts.render.typeToPreview": "Saisissez du texte pour prévisualiser…",
  "fonts.manager.fileNotFound": "Fichier de police personnalisée introuvable : {path}",
  "fonts.manager.couldNotRead": "Impossible de lire {path} : {error}",
  "fonts.manager.sourceUnreadable": "Impossible de lire la source de la police.",
  "fonts.manager.unknownError": "Erreur de police inconnue",

  // Path picker
  "pathPicker.noMatches": "Aucun résultat",
  "pathPicker.create": "Créer « {path} »",

  // Syntax trees
  "tree.addChildNode": "Ajouter un nœud enfant",
  "tree.addSubtext": "Ajouter un sous-texte",
  "tree.editSubtext": "Modifier le sous-texte",
  "tree.addNodeSubtextAria": "Ajouter un sous-texte au nœud",
  "tree.editNodeSubtextAria": "Modifier le sous-texte du nœud",
  "tree.subtextPlaceholder": "trait",
  "tree.deleteNode": "Supprimer le nœud",
  "tree.deleteTree": "Supprimer l’arbre",
  "tree.alignLeft": "Aligner l’arbre à gauche",
  "tree.alignCenter": "Centrer l’arbre",
  "tree.confirmDeleteTitle": "Supprimer le sous-arbre ?",
  "tree.thisNode": "ce nœud",
  "tree.confirmDeleteBodyOne": "Supprimer « {label} » et son descendant ?",
  "tree.confirmDeleteBodyMany": "Supprimer « {label} » et ses {count} descendants ?",
  "tree.drag.hint": "Déposez sur une étiquette ou un repère latéral",
  "tree.drag.child": "Ajouter comme dernier enfant",
  "tree.drag.before": "Insérer avant",
  "tree.drag.after": "Insérer après",

  // Tables
  "table.error.cursorNotInTable":
    "Placez d’abord le curseur dans un tableau Markdown.",
  "table.error.selectionOutsideTable":
    "La sélection doit rester dans un seul tableau Markdown.",
  "table.error.selectAtLeastTwo":
    "Sélectionnez au moins deux cellules à fusionner.",
  "table.error.notMerged": "Cette cellule n’est pas fusionnée.",
  "table.error.noCellLeft": "Il n’y a aucune cellule à gauche.",
  "table.error.noCellRight": "Il n’y a aucune cellule à droite.",
  "table.error.noCellUp": "Il n’y a aucune cellule au-dessus.",
  "table.error.noCellDown": "Il n’y a aucune cellule en dessous.",

  // Sound changes & test bench
  "soundchange.viewTitle": "Changements phonétiques",
  "soundchange.notChecked": "Non vérifié",
  "soundchange.resizerAria": "Redimensionner le banc d’essai",
  "soundchange.resizerTitle":
    "Faites glisser pour redimensionner le banc d’essai · double-cliquez pour réinitialiser",
  "soundchange.compiles": "Compile",
  "soundchange.validLexurgy": "Lexurgy valide",
  "soundchange.errorStatus": "Erreur",
  "soundchange.errorStatusLine": "Erreur · ligne {line}",
  "soundchange.invalidFile": "Fichier Lexurgy invalide",
  "soundchange.lineLabel": "Ligne {line}",
  "soundchange.lineError": "Ligne {line} : {message}",
  "soundchange.clickToJumpError": "Cliquer pour accéder à l’erreur",
  "soundchange.testBench": "Banc d’essai",
  "soundchange.runAria": "Appliquer les changements phonétiques aux mots de test",
  "soundchange.run": "Exécuter",
  "soundchange.running": "Exécution…",
  "soundchange.docsAria": "Ouvrir la documentation de Lexurgy",
  "soundchange.docs": "Docs",
  "soundchange.openDocsFailed":
    "Impossible d’ouvrir l’onglet de documentation de Lexurgy.",
  "soundchange.words": "Mots",
  "soundchange.fromRule": "Depuis la règle",
  "soundchange.allRules": "Toutes les règles",
  "soundchange.stopBefore": "S’arrêter avant",
  "soundchange.endOfFile": "Fin du fichier",
  "soundchange.traceAppliedRules": "Tracer les règles appliquées",
  "soundchange.checkingLexurgy": "Vérification de Lexurgy…",
  "soundchange.lexurgyReady": "Lexurgy prêt",
  "soundchange.lexurgyReadyVersion": "Lexurgy prêt · {version}",
  "soundchange.lexurgyNotFound": "Lexurgy introuvable",
  "soundchange.lexurgyUnavailable": "Lexurgy indisponible",
  "soundchange.enterWordError": "Saisissez au moins un mot à tester.",
  "soundchange.tooManyWordsError":
    "Trop de mots ({count}) ; le banc d’essai est limité à {max}.",
  "soundchange.emptyFileError": "Le fichier de changements phonétiques est vide.",
  "soundchange.lexurgyRequired": "Lexurgy est requis",
  "soundchange.whatIsLexurgy": "Qu’est-ce que Lexurgy ?",
  "soundchange.tableInput": "Entrée",
  "soundchange.tableOutput": "Sortie",
  "soundchange.tableTrace": "Trace",
  "soundchange.showTraceForAria": "Afficher la trace pour {word}",
  "soundchange.noTraceCollected":
    "Aucune trace n’a été recueillie pour cette exécution. Relancez avec « Tracer les règles appliquées » activé.",
  "soundchange.noRulesChanged": "Aucune règle n’a modifié les mots sélectionnés.",
  "soundchange.scrollTraceLeft": "Faire défiler la trace vers la gauche",
  "soundchange.scrollTraceRight": "Faire défiler la trace vers la droite",
  "soundchange.traceTableAria":
    "Tableau de trace ; faites défiler latéralement pour voir plus de mots",
  "soundchange.traceTableTitle": "Faites défiler latéralement pour voir plus de mots",
  "soundchange.tableIteration": "Itération",

  // Lexurgy docs & environment
  "lexurgy.setupHint":
    "Téléchargez et extrayez vous-même la CLI officielle de Lexurgy, puis définissez le chemin de Lexurgy dans les paramètres de Langscape ou ajoutez lexurgy au PATH.",
  "lexurgy.docs.title": "Documentation de Lexurgy",
  "lexurgy.docs.contents": "Sommaire",
  "lexurgy.docs.jumpToSection": "Aller à la section",
  "lexurgy.docs.viewOnline": "Voir en ligne",
  "lexurgy.docs.loading": "Chargement de la documentation de Lexurgy…",
  "lexurgy.docs.loadFailed":
    "Impossible de charger la documentation de Lexurgy. Vérifiez votre connexion, réessayez ou utilisez Voir en ligne.",
  "lexurgy.docs.inputWords": "Mots d’entrée",
  "lexurgy.docs.examplesUnavailable":
    "Les exemples ne sont pas disponibles dans cet onglet. ",
  "lexurgy.docs.viewInteractiveOnline": "Voir les exemples interactifs en ligne",
  "lexurgy.docs.noArticle": "Le manuel officiel n’a renvoyé aucun article.",
  "lexurgy.error.desktopOnly": "Lexurgy est disponible uniquement sur ordinateur.",
  "lexurgy.error.javaNotFound":
    "Java est introuvable. Lexurgy recommande Java 17 ou version ultérieure. Installez un JRE, puis indiquez son chemin dans les paramètres de Langscape (ou ajoutez java au PATH).",
  "lexurgy.error.configuredPathUnusable":
    "Le chemin Lexurgy configuré est inutilisable : {path}",
  "lexurgy.error.notFound":
    "Lexurgy est introuvable. Téléchargez et extrayez la CLI officielle séparément, ou indiquez une installation existante dans les paramètres de Langscape.",
  "lexurgy.error.notInstalled": "Lexurgy n’est pas installé.",
  "lexurgy.error.notInstalledHint":
    "Lexurgy n’est pas installé. Téléchargez-le séparément, puis configurez son chemin dans les paramètres de Langscape.",
  "lexurgy.error.serverStopped": "Le serveur Lexurgy a été arrêté.",
  "lexurgy.error.startTimeout":
    "Lexurgy n’a pas démarré dans les {seconds} secondes. Vérifiez les chemins de Java et de Lexurgy dans les paramètres de Langscape.",
  "lexurgy.error.responseTimeout":
    "Lexurgy a mis plus de {seconds} secondes à répondre. Le processus a été redémarré.",
  "lexurgy.error.unexpectedApplyResponse":
    "Lexurgy a renvoyé une réponse inattendue à une requête d’application.",
  "lexurgy.error.writeFailed": "Impossible d’écrire vers Lexurgy : {error}",
  "lexurgy.error.exitedUnexpectedly":
    "Le processus Lexurgy s’est arrêté de façon inattendue ({reason}). Vérifiez que Java et Lexurgy sont correctement installés.",
  "lexurgy.error.unknownReason": "inconnue",
  "lexurgy.error.commandNotFound":
    "Impossible de trouver « {command} ». Installez Lexurgy ou définissez les chemins Java/Lexurgy dans les paramètres.",
  "lexurgy.error.couldNotStart": "Impossible de démarrer Lexurgy ({command}) : {error}",
  "lexurgy.error.unknownProtocolError": "Erreur Lexurgy inconnue",
  "lexurgy.install.onPath": "Lexurgy dans PATH ({path})",
  "lexurgy.install.existing": "Lexurgy existant",
  "lexurgy.install.existingVersion": "Lexurgy existant {version}",
  "lexurgy.install.jar": "Jar Lexurgy ({path})",
  "lexurgy.install.executable": "Exécutable Lexurgy ({path})",

  // Recipes
  "recipe.title": "Recette de changements phonétiques",
  "recipe.subtitle":
    "Appliquez une suite ordonnée de changements phonétiques à une propriété de vos notes de mots.",
  "recipe.settingsAria": "Paramètres de la recette",
  "recipe.section.inputTitle": "Entrée",
  "recipe.section.inputHint":
    "Choisissez un dossier, puis transformez les titres de notes ou une propriété texte.",
  "recipe.inputFolder": "Dossier d’entrée",
  "recipe.chooseInputFolder": "Choisir le dossier d’entrée",
  "recipe.property": "Propriété",
  "recipe.section.changesTitle": "Changements phonétiques",
  "recipe.section.changesHint":
    "Les fichiers s’exécutent de haut en bas. Chaque étape peut ignorer des règles précises.",
  "recipe.addSoundChangesButton": "Ajouter des changements phonétiques…",
  "recipe.addSoundChangesTitle": "Ajouter des changements phonétiques",
  "recipe.section.outputTitle": "Sortie",
  "recipe.section.outputHint":
    "Écrit des copies des notes correspondantes dans un autre dossier. Chaque exécution remplace les notes de sortie portant le même nom de fichier.",
  "recipe.outputFolder": "Dossier de sortie",
  "recipe.chooseOutputFolder": "Choisir le dossier de sortie",
  "recipe.runButton": "Exécuter la recette",
  "recipe.recovery.title": "Impossible de lire cette recette",
  "recipe.recovery.desc":
    "Les fichiers de recette utilisent le format JSON, pas YAML. Corrigez la source ci-dessous ou effacez-la pour repartir de zéro. Rien n’est enregistré tant que vous n’appliquez pas une source lisible.",
  "recipe.recovery.sourceAria": "Source de la recette",
  "recipe.recovery.applySource": "Appliquer la source",
  "recipe.vaultRoot": "Racine du coffre (/)",
  "recipe.chooseFolder": "Choisir un dossier…",
  "recipe.folderAriaValue": "{label} : {path}",
  "recipe.searchFoldersOrNew": "Rechercher un dossier ou saisir un nouveau chemin…",
  "recipe.searchFolders": "Rechercher des dossiers…",
  "recipe.searchLscFiles": "Rechercher des fichiers .lsc…",
  "recipe.choosePropertyOption": "Choisir le titre ou une propriété…",
  "recipe.noteTitleOption": "Titre de la note (nom de fichier)",
  "recipe.hint.titleTarget":
    "Modifie le nom de fichier de chaque copie, pas son contenu.",
  "recipe.hint.findingProperties": "Recherche des propriétés texte…",
  "recipe.hint.propertyUnavailable":
    "« {property} » n’est pas disponible dans ce dossier.",
  "recipe.hint.noPropertiesFound":
    "Aucune propriété texte non vide trouvée dans les notes de ce dossier.",
  "recipe.hint.chooseInputForProperties":
    "Choisissez un dossier d’entrée pour afficher ses propriétés texte.",
  "recipe.hint.addLscToRun":
    "Ajoutez au moins un fichier .lsc pour exécuter la recette.",
  "recipe.moveChangeUp": "Monter {path} (étape {step})",
  "recipe.moveChangeDown": "Descendre {path} (étape {step})",
  "recipe.removeChange": "Retirer {path} (étape {step})",
  "recipe.rulesSkipped": " · {count} ignorées",
  "recipe.readingRules": "Lecture des règles…",
  "recipe.uncheckRuleHint": "Décochez une règle pour l’ignorer à cette étape.",
  "recipe.noNamedRules": "Aucune règle nommée trouvée dans ce fichier.",
  "recipe.savedRulesMissing": "Règles enregistrées introuvables : {rules}.",
  "recipe.clearMissingRules": "Effacer les règles manquantes",
  "recipe.blocker.chooseInput": "Choisissez un dossier d’entrée.",
  "recipe.blocker.findingProperties": "Recherche des propriétés…",
  "recipe.blocker.couldNotReadProperties":
    "Impossible de lire les propriétés du dossier d’entrée.",
  "recipe.blocker.chooseProperty":
    "Choisissez le titre de la note ou une propriété texte.",
  "recipe.blocker.addChange": "Ajoutez un fichier de changements phonétiques.",
  "recipe.blocker.chooseOutput": "Choisissez un dossier de sortie.",
  "recipe.blocker.sameFolders":
    "Choisissez un dossier de sortie différent du dossier d’entrée.",
  "recipe.status.running": "Exécution de la recette…",
  "recipe.status.waiting": "En attente de l’exécution précédente…",
  "recipe.status.ready": "Prête à être exécutée.",
  "recipe.result.wroteOne": "1 note écrite.",
  "recipe.result.wroteMany": "{count} notes écrites.",
  "recipe.result.wroteOneWithSkipped": "1 note écrite · {skipped} ignorées.",
  "recipe.result.wroteManyWithSkipped": "{count} notes écrites · {skipped} ignorées.",
  "recipe.error.noLscFiles": "Aucun fichier .lsc trouvé dans le coffre.",
  "recipe.error.lscNotFound":
    "Ce fichier de changements phonétiques est introuvable.",
  "recipe.error.chooseFolders":
    "Choisissez un dossier d’entrée et un dossier de sortie avant d’exécuter la recette.",
  "recipe.error.chooseProperty":
    "Choisissez le titre de la note ou une propriété texte du frontmatter avant d’exécuter la recette.",
  "recipe.error.addChange":
    "Ajoutez un fichier de changements phonétiques avant d’exécuter la recette.",
  "recipe.error.differentFolders":
    "Les dossiers d’entrée et de sortie de la recette doivent être différents.",
  "recipe.error.lscMissing": "Fichier de changements phonétiques (.lsc) introuvable.",
  "recipe.error.lexurgyResultCount":
    "Lexurgy n’a pas renvoyé un résultat texte pour chacune des {count} entrées.",
  "recipe.error.inputFolderMissing": "Le dossier d’entrée « {path} » n’existe pas.",
  "recipe.error.invalidVaultPath": "Chemin de coffre invalide « {path} ».",
  "recipe.error.outputFolderOccupied":
    "Le chemin du dossier de sortie « {path} » est occupé par un fichier.",
  "recipe.error.duplicateOutput":
    "Plusieurs notes d’entrée produiraient « {path} ».",
  "recipe.error.outputNotOrdinaryFile":
    "Le chemin de sortie « {path} » n’est pas un fichier ordinaire ; la recette ne le remplacera pas.",
  "recipe.error.outputNotWritableNote":
    "Le chemin de sortie « {path} » existe déjà mais n’est pas une note Markdown modifiable.",
  "recipe.error.invalidTitleEmpty":
    "Titre de note invalide {title} : il est vide ou ne contient que des espaces.",
  "recipe.error.invalidTitleDot":
    "Titre de note invalide {title} : il commence par un point, qu’Obsidian traite comme caché.",
  "recipe.error.invalidTitleIllegalChar":
    "Titre de note invalide {title} : il contient un caractère interdit dans les noms de fichiers.",
  "recipe.error.invalidTitleReserved":
    "Titre de note invalide {title} : il s’agit d’un nom de périphérique réservé.",
  "recipe.error.invalidTitleTooLong":
    "Titre de note invalide {title} : le nom de fichier dépasse 255 octets.",
  "recipe.error.yamlLocateFailed":
    "Impossible de localiser la valeur YAML sélectionnée.",
  "recipe.error.yamlAnchorReferenced":
    "La valeur YAML sélectionnée est une ancre utilisée ailleurs dans la note.",
  "recipe.error.yamlReplaceFailed":
    "Impossible de remplacer en toute sécurité le texte YAML sélectionné.",
  "recipe.error.folderIsLink":
    "Le dossier « {path} » est un lien. Choisissez plutôt son emplacement d’origine.",
  "recipe.error.folderOccupied":
    "Le chemin du dossier « {path} » est occupé par un fichier.",
  "recipe.error.folderNestedVault":
    "Le dossier « {path} » appartient à un autre coffre Obsidian.",
  "recipe.error.disabledRuleNotFound":
    "La règle désactivée « {name} » est introuvable.",
  "recipe.error.ambiguousRuleBody":
    "Impossible d’identifier le corps de la règle « {name} » à la ligne {line}.",
  "recipe.error.invalidJson": "JSON de recette invalide : {error}",
  "recipe.error.expectedObject": "Recette invalide : un objet JSON est attendu.",
  "recipe.error.invalidTarget":
    'Recette invalide : s’il est défini, target doit être "title".',
  "recipe.error.invalidFolders":
    'Recette invalide : inputFolder et outputFolder doivent être des chemins ("/" pour la racine du coffre) ou null.',
  "recipe.error.invalidProperty": "Recette invalide : property doit être du texte.",
  "recipe.error.invalidChanges": "Recette invalide : changes doit être un tableau.",
  "recipe.error.invalidChangeItem":
    "Recette invalide : le changement {index} nécessite un chemin de fichier et un tableau disabledRules de noms de règles.",

  // Starter vault / demo
  "demo.noticeDesktop":
    "Coffre de démarrage Langscape créé. Ouvrez Demo.recipe et cliquez sur Exécuter la recette.",
  "demo.noticeMobile":
    "Coffre de démarrage Langscape créé. Essayez les notes de démonstration de polices et d’arbres syntaxiques.",
  "demo.tree.heading": "Arbres syntaxiques",
  "demo.tree.intro": "Un arbre occupe sa propre ligne Markdown :",
  "demo.tree.desktopTip":
    "Les polices s’affichent dans les étiquettes des nœuds. Survolez un nœud pour afficher les commandes d’ajout et de suppression, cliquez sur une étiquette pour la renommer, faites glisser un nœud pour déplacer son sous-arbre et utilisez le bouton en haut à droite pour aligner l’arbre.",
  "demo.tree.mobileTip":
    "Les polices s’affichent dans les étiquettes des nœuds. Passez en Mode lecture pour voir l’arbre affiché.",
  "demo.font.heading": "Systèmes d’écriture personnalisés",
  "demo.font.intro1":
    "Langscape charge tout fichier `.ttf`, `.otf`, `.woff` ou `.woff2` du coffre et lui attribue une famille CSS.",
  "demo.font.intro2":
    "Utilisez la syntaxe en ligne ci-dessous dans l’Aperçu en direct ou le Mode lecture :",
  "demo.font.rendersAs":
    "`{Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}` s’affiche comme {Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}.",
  "demo.font.frontmatterIntro":
    "Pour définir une police pour toute une note, utilisez le frontmatter :",
  "demo.font.commandTip":
    "Essayez la commande **Langscape: {command}** pour choisir une police visuellement.",
  "demo.readme.heading": "Démo Langscape",
  "demo.readme.intro":
    "Ce dossier a été créé par la commande **Langscape: {command}**.",
  "demo.readme.recipeItem":
    "- `Recipes/Demo.recipe` — applique des changements Lexurgy à la propriété `word`.",
  "demo.readme.protoItem":
    "- `Words/Proto` — une note par proto-mot, avec `word:` dans le frontmatter.",
  "demo.readme.changesItem": "- `Changes/Demo.lsc` — changements phonétiques Lexurgy.",
  "demo.readme.fontFileItem":
    "- `Fonts/NotoSansGothic-Regular.ttf` — une police OFL utilisée par la démo de polices.",
  "demo.readme.fontDemoItem":
    "- `Notes/Font demo.md` — exemples en ligne `{nickname: text}`.",
  "demo.readme.treeDemoItem":
    "- `Notes/Tree demo.md` — un arbre syntaxique contenant une police dans l’étiquette d’un nœud.",
  "demo.readme.runTip":
    "Ouvrez la recette et cliquez sur **{runButton}**. Les copies apparaissent dans `Words/Modern` ; les notes proto restent intactes.",
  "demo.readme.installTip":
    "Installez séparément la CLI officielle de Lexurgy, puis ajoutez-la à PATH ou configurez-la dans les paramètres de Langscape.",
  "demo.proto.apaDesc": "Une proto-forme reconstruite utilisée par la recette de démonstration.",
};
