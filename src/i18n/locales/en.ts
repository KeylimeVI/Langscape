// New features; locales without translations fall back to these English defaults.
export const lashEn = {
  "lash.title": "Lash script",
  "lash.workbench": "Workbench",
  "lash.newScript": "New Lash script",
  "lash.createScript": "Create Lash script",
  "lash.subtitle": "Preview this script before applying any vault changes.",
  "lash.source": "Script",
  "lash.args": "Arguments",
  "lash.argsHint": "One argument per line, starting with $1. Blank lines between arguments count as empty arguments.",
  "lash.preview": "Preview",
  "lash.apply": "Apply",
  "lash.undo": "Undo",
  "lash.ready": "Select Preview to run the script without writing changes.",
  "lash.previewing": "Preparing preview…",
  "lash.applying": "Applying changes…",
  "lash.undoing": "Undoing changes…",
  "lash.review": "Review the pending changes before applying them.",
  "lash.noChanges": "No file changes to apply.",
  "lash.applied": "Changes applied.",
  "lash.undone": "Changes undone.",
  "lash.stale": "The script, arguments, or vault changed. Preview again before applying.",
  "lash.previewError": "Preview failed: {error}",
  "lash.applyError": "Could not apply all changes: {error}",
  "lash.undoError": "Could not undo changes: {error}",
  "lash.pendingChanges": "Pending changes",
  "lash.appliedChanges": "Applied changes",
  "lash.undoneChanges": "Undone changes",
  "lash.create": "Create",
  "lash.overwrite": "Overwrite",
  "lash.removed": "Removed",
  "lash.restored": "Restored",
  "lash.before": "Before",
  "lash.after": "After",
  "lash.results": "Results",
  "lash.syntaxValid": "Valid",
  "lash.syntaxEmpty": "Empty",
  "lash.syntaxErrorLine": "Error · line {line}",
  "lash.resizerAria": "Resize Lash workbench panel",
  "lash.resizerTitle": "Drag to resize panel (double-click to reset)",
  "menus.addProperty": "Add property",
  "propertyModal.title": "Add property",
  "propertyModal.nameLabel": "Property name",
  "propertyModal.namePlaceholder": "e.g., proto, gloss, pos",
  "propertyModal.valueLabel": "Value",
  "propertyModal.valuePlaceholder": "Optional value",
  "propertyModal.add": "Add property",
  "propertyModal.emptyName": "Enter a property name.",
  "propertyModal.noActiveNote": "Open a Markdown note to add a property.",
  "propertyModal.failed": "Could not add property: {error}",
} as const;

export const en = {
  ...lashEn,
  // Common
  "common.cancel": "Cancel",
  "common.ok": "OK",
  "common.continue": "Continue",
  "common.save": "Save",
  "common.delete": "Delete",
  "common.remove": "Remove",
  "common.insert": "Insert",
  "common.search": "Search",
  "common.settings": "Settings",
  "common.advanced": "Advanced",
  "common.retry": "Retry",
  "common.back": "Back",
  "common.checking": "Checking…",
  "common.notFound": "not found",

  // Commands
  "commands.insertFontSpan": "Insert custom-font text",
  "commands.insertSyntaxTree": "Insert syntax tree",
  "commands.mergeTableCells": "Merge table cells",
  "commands.splitTableCell": "Split merged table cell",
  "commands.rescanFonts": "Rescan vault fonts",
  "commands.createStarterVault": "Create starter vault",
  "commands.openSettings": "Open settings",
  "commands.createSoundChangeFile": "Create sound-change file",
  "commands.createRecipe": "Create recipe",

  // Context menus
  "menus.syntaxTree": "Syntax tree",
  "menus.newLexurgyFile": "New Lexurgy file",
  "menus.newRecipe": "New recipe",
  "menus.mergeCells": "Merge cells",
  "menus.splitCells": "Split cells",

  // Notices & desktop defaults
  "notices.openMarkdownForFont": "Open a Markdown note to insert custom-font text.",
  "notices.noFontsLoaded": "No fonts are loaded. Drop a font file anywhere in the vault.",
  "notices.openMarkdownForTree": "Open a Markdown note to insert a syntax tree.",
  "notices.loadedFontsOne": "Langscape loaded 1 font.",
  "notices.loadedFontsMany": "Langscape loaded {count} fonts.",
  "notices.createStarterVaultFailed": "Could not create the starter vault: {error}",
  "notices.createFileFailed": "Could not create .{extension} file: {error}",
  "desktop.defaultSoundChangeFileName": "Sound Changes",
  "desktop.defaultRecipeFileName": "Recipe",

  // Settings
  "settings.fonts.heading": "Fonts",
  "settings.fonts.vaultFontsName": "Vault fonts",
  "settings.fonts.vaultFontsDesc":
    "Fonts are discovered everywhere in the vault. Set a short nickname to use {nickname: text} in notes.",
  "settings.fonts.rescan": "Rescan",
  "settings.fonts.discoveredName": "Discovered fonts",
  "settings.fonts.loadedOne": "Loaded 1 font.",
  "settings.fonts.loadedMany": "Loaded {count} fonts.",
  "settings.fonts.empty":
    "No fonts found. Drop a .ttf/.otf/.woff/.woff2 file anywhere in the vault, then press Rescan.",
  "settings.fonts.sourceVault": "vault",
  "settings.fonts.sourceWeb": "web",
  "settings.fonts.loadError": "Could not load font: {error}",
  "settings.fonts.setNicknameAria": "Set font nickname",
  "settings.fonts.deleteFontAria": "Delete font",
  "settings.fonts.removeFontAria": "Remove font",
  "settings.fonts.nicknameModalTitle": "Font nickname",
  "settings.fonts.nicknameModalDesc":
    "A short code for {nickname: text}. Use letters, numbers, underscores, or hyphens; leave blank to use the font name.",
  "settings.fonts.nicknameInvalid":
    "Nicknames can only contain letters, numbers, underscores, and hyphens.",
  "settings.fonts.nicknameInUse": "That font nickname is already in use.",
  "settings.fonts.deleteConfirmTitle": 'Delete "{name}"?',
  "settings.fonts.removeConfirmTitle": 'Remove "{name}"?',
  "settings.fonts.deleteConfirmBody": 'This moves "{path}" to trash.',
  "settings.fonts.removeConfirmBody": "This removes the font entry from Langscape settings.",
  "settings.fonts.deletedNotice": 'Deleted "{name}".',
  "settings.fonts.removedNotice": 'Removed "{name}".',
  "settings.fonts.deleteFailedNotice": "Could not delete font: {error}",
  "settings.lexurgy.heading": "Lexurgy",
  "settings.lexurgy.statusName": "Lexurgy status",
  "settings.lexurgy.openReleases": "Open official Lexurgy releases",
  "settings.lexurgy.testButton": "Test",
  "settings.lexurgy.testSuccess": "Lexurgy works ({version}).",
  "settings.lexurgy.testFailed": "Lexurgy test failed: {error}",
  "settings.lexurgy.javaPathName": "Java path",
  "settings.lexurgy.javaPathDesc": "Blank uses JAVA_HOME or java on PATH.",
  "settings.lexurgy.lexurgyPathName": "Lexurgy path",
  "settings.lexurgy.lexurgyPathDesc": "Install directory, bin script, or .jar.",
  "settings.lexurgy.thirdPartyName": "Third-party notice",
  "settings.lexurgy.thirdPartyDesc":
    "Lexurgy is a separate GPL-3.0 program and is not bundled with Langscape.",
  "settings.lexurgy.desktopOnly":
    "Lexurgy and sound-change recipes are available on desktop only.",
  "settings.lexurgy.getJava": "Get Java",

  // Fonts
  "fonts.picker.title": "Insert custom-font text",
  "fonts.picker.desc":
    "Pick a font from your vault. The inserted markup works in Live Preview, Reading view, and exported HTML.",
  "fonts.picker.filterPlaceholder": "Filter fonts…",
  "fonts.picker.noMatches": "No fonts match that search.",
  "fonts.picker.empty":
    "No fonts found yet. Drop a .ttf/.otf/.woff/.woff2 file anywhere in the vault.",
  "fonts.picker.vaultFont": "vault font",
  "fonts.picker.webFont": "web font",
  "fonts.render.editPlaceholderTitle": "Edit {name} text",
  "fonts.render.typeToPreview": "Type to preview…",
  "fonts.manager.fileNotFound": "Custom font file not found: {path}",
  "fonts.manager.couldNotRead": "Could not read {path}: {error}",
  "fonts.manager.sourceUnreadable": "Font source could not be read.",
  "fonts.manager.unknownError": "Unknown font error",

  // Path picker
  "pathPicker.noMatches": "No matches",
  "pathPicker.create": "Create “{path}”",

  // Syntax trees
  "tree.addChildNode": "Add child node",
  "tree.addSubtext": "Add subtext",
  "tree.editSubtext": "Edit subtext",
  "tree.addNodeSubtextAria": "Add node subtext",
  "tree.editNodeSubtextAria": "Edit node subtext",
  "tree.subtextPlaceholder": "feature",
  "tree.deleteNode": "Delete node",
  "tree.deleteTree": "Delete tree",
  "tree.alignLeft": "Align tree left",
  "tree.alignCenter": "Center tree",
  "tree.confirmDeleteTitle": "Delete subtree?",
  "tree.thisNode": "this node",
  "tree.confirmDeleteBodyOne": "Delete “{label}” and its 1 descendant?",
  "tree.confirmDeleteBodyMany": "Delete “{label}” and its {count} descendants?",
  "tree.drag.hint": "Drop on a label or a side mark",
  "tree.drag.child": "Add as last child",
  "tree.drag.before": "Insert before",
  "tree.drag.after": "Insert after",

  // Tables
  "table.error.cursorNotInTable": "Put the cursor in a Markdown table first.",
  "table.error.selectionOutsideTable": "The selection must stay inside one Markdown table.",
  "table.error.selectAtLeastTwo": "Select at least two cells to merge.",
  "table.error.notMerged": "This cell is not merged.",
  "table.error.noCellLeft": "There is no cell to the left.",
  "table.error.noCellRight": "There is no cell to the right.",
  "table.error.noCellUp": "There is no cell above.",
  "table.error.noCellDown": "There is no cell below.",

  // Sound changes & test bench
  "soundchange.viewTitle": "Sound changes",
  "soundchange.notChecked": "Not checked",
  "soundchange.resizerAria": "Resize the test bench",
  "soundchange.resizerTitle": "Drag to resize the test bench · double-click to reset",
  "soundchange.compiles": "Compiles",
  "soundchange.validLexurgy": "Valid Lexurgy",
  "soundchange.errorStatus": "Error",
  "soundchange.errorStatusLine": "Error · line {line}",
  "soundchange.invalidFile": "Invalid Lexurgy file",
  "soundchange.lineLabel": "Line {line}",
  "soundchange.lineError": "Line {line}: {message}",
  "soundchange.clickToJumpError": "Click to jump to the error",
  "soundchange.testBench": "Test bench",
  "soundchange.runAria": "Apply sound changes to the test words",
  "soundchange.run": "Run",
  "soundchange.running": "Running…",
  "soundchange.docsAria": "Open Lexurgy documentation",
  "soundchange.docs": "Docs",
  "soundchange.openDocsFailed": "Could not open the Lexurgy Docs tab.",
  "soundchange.words": "Words",
  "soundchange.fromRule": "From rule",
  "soundchange.allRules": "All rules",
  "soundchange.stopBefore": "Stop before",
  "soundchange.endOfFile": "End of file",
  "soundchange.traceAppliedRules": "Trace applied rules",
  "soundchange.checkingLexurgy": "Checking Lexurgy…",
  "soundchange.lexurgyReady": "Lexurgy ready",
  "soundchange.lexurgyReadyVersion": "Lexurgy ready · {version}",
  "soundchange.lexurgyNotFound": "Lexurgy not found",
  "soundchange.lexurgyUnavailable": "Lexurgy unavailable",
  "soundchange.enterWordError": "Enter at least one word to test.",
  "soundchange.tooManyWordsError":
    "Too many words ({count}); the test bench is limited to {max}.",
  "soundchange.emptyFileError": "The sound-change file is empty.",
  "soundchange.lexurgyRequired": "Lexurgy is required",
  "soundchange.whatIsLexurgy": "What is Lexurgy?",
  "soundchange.tableInput": "Input",
  "soundchange.tableOutput": "Output",
  "soundchange.tableTrace": "Trace",
  "soundchange.showTraceForAria": "Show trace for {word}",
  "soundchange.noTraceCollected":
    "No trace was collected for this run. Run again with “Trace applied rules” enabled.",
  "soundchange.noRulesChanged": "No rules changed the selected words.",
  "soundchange.scrollTraceLeft": "Scroll trace left",
  "soundchange.scrollTraceRight": "Scroll trace right",
  "soundchange.traceTableAria": "Trace table; scroll sideways to see more words",
  "soundchange.traceTableTitle": "Scroll sideways to see more words",
  "soundchange.tableIteration": "Iteration",

  // Lexurgy docs & environment
  "lexurgy.setupHint":
    "Download and extract the official Lexurgy CLI yourself, then set the Lexurgy path in Langscape settings or add lexurgy to PATH.",
  "lexurgy.docs.title": "Lexurgy Docs",
  "lexurgy.docs.contents": "Contents",
  "lexurgy.docs.jumpToSection": "Jump to section",
  "lexurgy.docs.viewOnline": "View online",
  "lexurgy.docs.loading": "Loading Lexurgy documentation…",
  "lexurgy.docs.loadFailed":
    "Could not load the Lexurgy documentation. Check your connection, try again, or use View online.",
  "lexurgy.docs.inputWords": "Input words",
  "lexurgy.docs.examplesUnavailable": "Examples are unavailable in this tab. ",
  "lexurgy.docs.viewInteractiveOnline": "View the interactive examples online",
  "lexurgy.docs.noArticle": "The official manual did not return an article.",
  "lexurgy.error.desktopOnly": "Lexurgy is only available on desktop.",
  "lexurgy.error.javaNotFound":
    "Java was not found. Lexurgy recommends Java 17 or newer. Install a JRE, then set its path in Langscape settings (or add java to PATH).",
  "lexurgy.error.configuredPathUnusable": "The configured Lexurgy path was not usable: {path}",
  "lexurgy.error.notFound":
    "Lexurgy was not found. Download and extract the official CLI separately, or point Langscape at an existing installation in settings.",
  "lexurgy.error.notInstalled": "Lexurgy is not installed.",
  "lexurgy.error.notInstalledHint":
    "Lexurgy is not installed. Download it separately, then configure its path in Langscape settings.",
  "lexurgy.error.serverStopped": "Lexurgy server was stopped.",
  "lexurgy.error.startTimeout":
    "Lexurgy did not start within {seconds} seconds. Check the Java and Lexurgy paths in Langscape settings.",
  "lexurgy.error.responseTimeout":
    "Lexurgy took longer than {seconds} seconds to respond. The process has been restarted.",
  "lexurgy.error.unexpectedApplyResponse":
    "Lexurgy returned an unexpected response to an apply request.",
  "lexurgy.error.writeFailed": "Could not write to Lexurgy: {error}",
  "lexurgy.error.exitedUnexpectedly":
    "The Lexurgy process exited unexpectedly ({reason}). Check that Java and Lexurgy are installed correctly.",
  "lexurgy.error.unknownReason": "unknown",
  "lexurgy.error.commandNotFound":
    'Could not find "{command}". Install Lexurgy or set the Java/Lexurgy paths in settings.',
  "lexurgy.error.couldNotStart": "Could not start Lexurgy ({command}): {error}",
  "lexurgy.error.unknownProtocolError": "Unknown Lexurgy error",
  "lexurgy.install.onPath": "Lexurgy on PATH ({path})",
  "lexurgy.install.existing": "Existing Lexurgy",
  "lexurgy.install.existingVersion": "Existing Lexurgy {version}",
  "lexurgy.install.jar": "Lexurgy jar ({path})",
  "lexurgy.install.executable": "Lexurgy executable ({path})",

  // Recipes
  "recipe.title": "Sound change recipe",
  "recipe.subtitle":
    "Apply an ordered set of sound changes to a property on your word notes.",
  "recipe.settingsAria": "Recipe settings",
  "recipe.section.inputTitle": "Input",
  "recipe.section.inputHint":
    "Choose a folder, then transform note titles or a text property.",
  "recipe.inputFolder": "Input folder",
  "recipe.chooseInputFolder": "Choose input folder",
  "recipe.property": "Property",
  "recipe.section.changesTitle": "Sound changes",
  "recipe.section.changesHint":
    "Files run from top to bottom. Each step can skip individual rules.",
  "recipe.addSoundChangesButton": "Add sound changes…",
  "recipe.addSoundChangesTitle": "Add sound changes",
  "recipe.section.outputTitle": "Output",
  "recipe.section.outputHint":
    "Writes copies of matching notes to a separate folder. Each run replaces output notes with the same filenames.",
  "recipe.outputFolder": "Output folder",
  "recipe.chooseOutputFolder": "Choose output folder",
  "recipe.runButton": "Run recipe",
  "recipe.recovery.title": "This recipe couldn’t be read",
  "recipe.recovery.desc":
    "Recipe files use JSON, not YAML. Correct the source below, or clear it to start over. Nothing is saved until you apply readable source.",
  "recipe.recovery.sourceAria": "Recipe source",
  "recipe.recovery.applySource": "Apply source",
  "recipe.vaultRoot": "Vault root (/)",
  "recipe.chooseFolder": "Choose folder…",
  "recipe.folderAriaValue": "{label}: {path}",
  "recipe.searchFoldersOrNew": "Search folders or type a new path…",
  "recipe.searchFolders": "Search folders…",
  "recipe.searchLscFiles": "Search .lsc files…",
  "recipe.choosePropertyOption": "Choose title or property…",
  "recipe.noteTitleOption": "Note title (filename)",
  "recipe.hint.titleTarget": "Changes the filename of each copy, not its contents.",
  "recipe.hint.findingProperties": "Finding text properties…",
  "recipe.hint.propertyUnavailable": "“{property}” is not available in this folder.",
  "recipe.hint.noPropertiesFound":
    "No nonblank text properties found in this folder’s notes.",
  "recipe.hint.chooseInputForProperties":
    "Choose an input folder to see its text properties.",
  "recipe.hint.addLscToRun": "Add at least one .lsc file to run the recipe.",
  "recipe.moveChangeUp": "Move {path} (step {step}) up",
  "recipe.moveChangeDown": "Move {path} (step {step}) down",
  "recipe.removeChange": "Remove {path} (step {step})",
  "recipe.rulesSkipped": " · {count} skipped",
  "recipe.readingRules": "Reading rules…",
  "recipe.uncheckRuleHint": "Uncheck a rule to skip it for this step.",
  "recipe.noNamedRules": "No named rules found in this file.",
  "recipe.savedRulesMissing": "Saved rules no longer found: {rules}.",
  "recipe.clearMissingRules": "Clear missing rules",
  "recipe.blocker.chooseInput": "Choose an input folder.",
  "recipe.blocker.findingProperties": "Finding properties…",
  "recipe.blocker.couldNotReadProperties":
    "Couldn’t read properties from the input folder.",
  "recipe.blocker.chooseProperty": "Choose the note title or a text property.",
  "recipe.blocker.addChange": "Add a sound-change file.",
  "recipe.blocker.chooseOutput": "Choose an output folder.",
  "recipe.blocker.sameFolders":
    "Choose an output folder different from the input folder.",
  "recipe.status.running": "Running recipe…",
  "recipe.status.waiting": "Waiting for the previous run…",
  "recipe.status.ready": "Ready to run.",
  "recipe.result.wroteOne": "Wrote 1 note.",
  "recipe.result.wroteMany": "Wrote {count} notes.",
  "recipe.result.wroteOneWithSkipped": "Wrote 1 note · {skipped} skipped.",
  "recipe.result.wroteManyWithSkipped": "Wrote {count} notes · {skipped} skipped.",
  "recipe.error.noLscFiles": "No .lsc files found in the vault.",
  "recipe.error.lscNotFound": "This sound-change file could not be found.",
  "recipe.error.chooseFolders":
    "Choose an input and an output folder before running the recipe.",
  "recipe.error.chooseProperty":
    "Choose the note title or a text frontmatter property before running the recipe.",
  "recipe.error.addChange": "Add a sound-change file before running the recipe.",
  "recipe.error.differentFolders":
    "The recipe input and output folders must be different.",
  "recipe.error.lscMissing": "Sound-change file (.lsc) not found.",
  "recipe.error.lexurgyResultCount":
    "Lexurgy did not return one text result for each of the {count} inputs.",
  "recipe.error.inputFolderMissing": 'Input folder "{path}" does not exist.',
  "recipe.error.invalidVaultPath": 'Invalid vault path "{path}".',
  "recipe.error.outputFolderOccupied": 'Output folder path "{path}" is occupied by a file.',
  "recipe.error.duplicateOutput": 'More than one input note would create "{path}".',
  "recipe.error.outputNotOrdinaryFile":
    'Output path "{path}" is not an ordinary file; the recipe won\'t replace it.',
  "recipe.error.outputNotWritableNote":
    'Output path "{path}" already exists but is not a writable Markdown note.',
  "recipe.error.invalidTitleEmpty":
    "Invalid note title {title}: it is empty or whitespace only.",
  "recipe.error.invalidTitleDot":
    "Invalid note title {title}: it begins with a dot, which Obsidian treats as hidden.",
  "recipe.error.invalidTitleIllegalChar":
    "Invalid note title {title}: it contains a character not allowed in filenames.",
  "recipe.error.invalidTitleReserved":
    "Invalid note title {title}: it is a reserved device name.",
  "recipe.error.invalidTitleTooLong":
    "Invalid note title {title}: the filename exceeds 255 bytes.",
  "recipe.error.yamlLocateFailed": "Could not locate the selected YAML value.",
  "recipe.error.yamlAnchorReferenced":
    "The selected YAML value is an anchor used elsewhere in the note.",
  "recipe.error.yamlReplaceFailed": "Could not safely replace the selected YAML text.",
  "recipe.error.folderIsLink":
    'Folder "{path}" is a link. Choose its original location instead.',
  "recipe.error.folderOccupied": 'Folder path "{path}" is occupied by a file.',
  "recipe.error.folderNestedVault":
    'Folder "{path}" belongs to another Obsidian vault.',
  "recipe.error.disabledRuleNotFound": 'Disabled rule "{name}" was not found.',
  "recipe.error.ambiguousRuleBody":
    'Cannot identify the body of rule "{name}" at line {line}.',
  "recipe.error.invalidJson": "Invalid recipe JSON: {error}",
  "recipe.error.expectedObject": "Invalid recipe: expected a JSON object.",
  "recipe.error.invalidTarget": 'Invalid recipe: target must be "title" if set.',
  "recipe.error.invalidFolders":
    'Invalid recipe: inputFolder and outputFolder must be paths ("/" for the vault root) or null.',
  "recipe.error.invalidProperty": "Invalid recipe: property must be text.",
  "recipe.error.invalidChanges": "Invalid recipe: changes must be an array.",
  "recipe.error.invalidChangeItem":
    "Invalid recipe: change {index} needs a file path and a disabledRules array of rule names.",

  // Starter vault / demo
  "demo.noticeDesktop":
    "Langscape starter vault created. Open Demo.recipe and press Run recipe.",
  "demo.noticeMobile":
    "Langscape starter vault created. Try the font and syntax tree demo notes.",
  "demo.tree.heading": "Syntax trees",
  "demo.tree.intro": "A tree lives on its own Markdown line:",
  "demo.tree.desktopTip":
    "Fonts render inside node labels. Hover a node for its add and delete controls, click a label to rename it, drag a node to move its subtree, and use the top-right toggle to align the tree.",
  "demo.tree.mobileTip":
    "Fonts render inside node labels. Switch to Reading view to see the rendered tree.",
  "demo.font.heading": "Custom writing systems",
  "demo.font.intro1":
    "Langscape loads any `.ttf`, `.otf`, `.woff`, or `.woff2` file in the vault and gives it a CSS family.",
  "demo.font.intro2": "Use the inline syntax below in Live Preview or Reading view:",
  "demo.font.rendersAs":
    "`{Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}` renders as {Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}.",
  "demo.font.frontmatterIntro": "To set a font for an entire note, use frontmatter:",
  "demo.font.commandTip":
    "Try the command **Langscape: {command}** to pick a font visually.",
  "demo.readme.heading": "Langscape demo",
  "demo.readme.intro":
    "This folder was created by the **Langscape: {command}** command.",
  "demo.readme.recipeItem":
    "- `Recipes/Demo.recipe` — applies Lexurgy changes to the `word` property.",
  "demo.readme.protoItem":
    "- `Words/Proto` — one note per proto-word, with `word:` frontmatter.",
  "demo.readme.changesItem": "- `Changes/Demo.lsc` — Lexurgy sound changes.",
  "demo.readme.fontFileItem":
    "- `Fonts/NotoSansGothic-Regular.ttf` — an OFL font used by the font demo.",
  "demo.readme.fontDemoItem":
    "- `Notes/Font demo.md` — inline `{nickname: text}` examples.",
  "demo.readme.treeDemoItem":
    "- `Notes/Tree demo.md` — a syntax tree with a font inside a node label.",
  "demo.readme.runTip":
    "Open the recipe and press **{runButton}**. The copies appear in `Words/Modern`; the proto notes stay untouched.",
  "demo.readme.installTip":
    "Install the official Lexurgy CLI separately, then add it to PATH or configure it in Langscape settings.",
  "demo.proto.apaDesc": "A reconstructed proto-form used by the demo recipe.",
} as const;
