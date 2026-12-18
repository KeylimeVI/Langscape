import type { TranslationCatalog } from "../types";

export const hi: TranslationCatalog = {
  // Common
  "common.cancel": "रद्द करें",
  "common.ok": "ठीक है",
  "common.continue": "जारी रखें",
  "common.save": "सहेजें",
  "common.delete": "मिटाएँ",
  "common.remove": "हटाएँ",
  "common.insert": "डालें",
  "common.search": "खोजें",
  "common.settings": "सेटिंग्स",
  "common.advanced": "उन्नत",
  "common.retry": "पुनः प्रयास करें",
  "common.back": "वापस",
  "common.checking": "जाँच हो रही है…",
  "common.notFound": "नहीं मिला",

  // Commands
  "commands.insertFontSpan": "कस्टम-फ़ॉन्ट टेक्स्ट डालें",
  "commands.insertSyntaxTree": "सिंटैक्स ट्री डालें",
  "commands.mergeTableCells": "तालिका के सेल मर्ज करें",
  "commands.splitTableCell": "मर्ज किए गए तालिका सेल को विभाजित करें",
  "commands.rescanFonts": "वॉल्ट फ़ॉन्ट फिर से स्कैन करें",
  "commands.createStarterVault": "स्टार्टर वॉल्ट बनाएँ",
  "commands.openSettings": "सेटिंग्स खोलें",
  "commands.createSoundChangeFile": "ध्वनि-परिवर्तन फ़ाइल बनाएँ",
  "commands.createRecipe": "रेसिपी बनाएँ",

  // Context menus
  "menus.syntaxTree": "सिंटैक्स ट्री",
  "menus.newLexurgyFile": "नई Lexurgy फ़ाइल",
  "menus.newRecipe": "नई रेसिपी",
  "menus.mergeCells": "सेल मर्ज करें",
  "menus.splitCells": "सेल विभाजित करें",

  // Notices & desktop defaults
  "notices.openMarkdownForFont":
    "कस्टम-फ़ॉन्ट टेक्स्ट डालने के लिए कोई Markdown नोट खोलें।",
  "notices.noFontsLoaded":
    "कोई फ़ॉन्ट लोड नहीं है। वॉल्ट में कहीं भी कोई फ़ॉन्ट फ़ाइल डालें।",
  "notices.openMarkdownForTree":
    "सिंटैक्स ट्री डालने के लिए कोई Markdown नोट खोलें।",
  "notices.loadedFontsOne": "Langscape ने 1 फ़ॉन्ट लोड किया।",
  "notices.loadedFontsMany": "Langscape ने {count} फ़ॉन्ट लोड किए।",
  "notices.createStarterVaultFailed": "स्टार्टर वॉल्ट नहीं बनाया जा सका: {error}",
  "notices.createFileFailed": ".{extension} फ़ाइल नहीं बनाई जा सकी: {error}",
  "desktop.defaultSoundChangeFileName": "ध्वनि परिवर्तन",
  "desktop.defaultRecipeFileName": "रेसिपी",

  // Settings
  "settings.fonts.heading": "फ़ॉन्ट",
  "settings.fonts.vaultFontsName": "वॉल्ट फ़ॉन्ट",
  "settings.fonts.vaultFontsDesc":
    "वॉल्ट में हर जगह से फ़ॉन्ट अपने-आप खोजे जाते हैं। नोट्स में {nickname: text} उपयोग करने के लिए एक छोटा उपनाम सेट करें।",
  "settings.fonts.rescan": "फिर से स्कैन करें",
  "settings.fonts.discoveredName": "खोजे गए फ़ॉन्ट",
  "settings.fonts.loadedOne": "1 फ़ॉन्ट लोड हुआ।",
  "settings.fonts.loadedMany": "{count} फ़ॉन्ट लोड हुए।",
  "settings.fonts.empty":
    "कोई फ़ॉन्ट नहीं मिला। वॉल्ट में कहीं भी .ttf/.otf/.woff/.woff2 फ़ाइल डालें, फिर “फिर से स्कैन करें” दबाएँ।",
  "settings.fonts.sourceVault": "वॉल्ट",
  "settings.fonts.sourceWeb": "वेब",
  "settings.fonts.loadError": "फ़ॉन्ट लोड नहीं हो सका: {error}",
  "settings.fonts.setNicknameAria": "फ़ॉन्ट उपनाम सेट करें",
  "settings.fonts.moreOptionsAria": "{name} के लिए अधिक विकल्प",
  "settings.fonts.disableHeaderBold": "शीर्षकों में बोल्ड अक्षर बंद करें",
  "settings.fonts.deleteFontAria": "फ़ॉन्ट मिटाएँ",
  "settings.fonts.removeFontAria": "फ़ॉन्ट हटाएँ",
  "settings.fonts.nicknameModalTitle": "फ़ॉन्ट उपनाम",
  "settings.fonts.nicknameModalDesc":
    "{nickname: text} के लिए एक छोटा कोड। अक्षरों, अंकों, अंडरस्कोर या हाइफ़न का उपयोग करें; फ़ॉन्ट के नाम का उपयोग करने के लिए इसे खाली छोड़ दें।",
  "settings.fonts.nicknameInvalid":
    "उपनाम में केवल अक्षर, अंक, अंडरस्कोर और हाइफ़न ही हो सकते हैं।",
  "settings.fonts.nicknameInUse": "यह फ़ॉन्ट उपनाम पहले से उपयोग में है।",
  "settings.fonts.deleteConfirmTitle": '"{name}" को मिटाएँ?',
  "settings.fonts.removeConfirmTitle": '"{name}" को हटाएँ?',
  "settings.fonts.deleteConfirmBody": 'यह "{path}" को ट्रैश में ले जाता है।',
  "settings.fonts.removeConfirmBody":
    "यह Langscape सेटिंग्स से फ़ॉन्ट प्रविष्टि को हटाता है।",
  "settings.fonts.deletedNotice": '"{name}" को मिटा दिया गया।',
  "settings.fonts.removedNotice": '"{name}" को हटा दिया गया।',
  "settings.fonts.deleteFailedNotice": "फ़ॉन्ट मिटाया नहीं जा सका: {error}",
  "settings.lexurgy.heading": "Lexurgy",
  "settings.lexurgy.statusName": "Lexurgy स्थिति",
  "settings.lexurgy.openReleases": "आधिकारिक Lexurgy रिलीज़ खोलें",
  "settings.lexurgy.testButton": "परीक्षण करें",
  "settings.lexurgy.testSuccess": "Lexurgy काम कर रहा है ({version})।",
  "settings.lexurgy.testFailed": "Lexurgy परीक्षण विफल रहा: {error}",
  "settings.lexurgy.javaPathName": "Java पथ",
  "settings.lexurgy.javaPathDesc":
    "खाली छोड़ने पर JAVA_HOME या PATH में मौजूद java का उपयोग होता है।",
  "settings.lexurgy.lexurgyPathName": "Lexurgy पथ",
  "settings.lexurgy.lexurgyPathDesc": "इंस्टॉल डायरेक्टरी, bin स्क्रिप्ट, या .jar।",
  "settings.lexurgy.thirdPartyName": "तृतीय-पक्ष सूचना",
  "settings.lexurgy.thirdPartyDesc":
    "Lexurgy एक अलग GPL-3.0 प्रोग्राम है और यह Langscape के साथ बंडल नहीं है।",
  "settings.lexurgy.desktopOnly":
    "Lexurgy और ध्वनि-परिवर्तन रेसिपी केवल डेस्कटॉप पर उपलब्ध हैं।",
  "settings.lexurgy.getJava": "Java प्राप्त करें",

  // Fonts
  "fonts.picker.title": "कस्टम-फ़ॉन्ट टेक्स्ट डालें",
  "fonts.picker.desc":
    "अपने वॉल्ट से कोई फ़ॉन्ट चुनें। डाला गया मार्कअप लाइव प्रीव्यू, रीडिंग व्यू और निर्यात किए गए HTML में काम करता है।",
  "fonts.picker.filterPlaceholder": "फ़ॉन्ट फ़िल्टर करें…",
  "fonts.picker.noMatches": "उस खोज से कोई फ़ॉन्ट मेल नहीं खाता।",
  "fonts.picker.empty":
    "अभी तक कोई फ़ॉन्ट नहीं मिला। वॉल्ट में कहीं भी .ttf/.otf/.woff/.woff2 फ़ाइल डालें।",
  "fonts.picker.vaultFont": "वॉल्ट फ़ॉन्ट",
  "fonts.picker.webFont": "वेब फ़ॉन्ट",
  "fonts.render.editPlaceholderTitle": "{name} टेक्स्ट संपादित करें",
  "fonts.render.typeToPreview": "प्रीव्यू देखने के लिए टाइप करें…",
  "fonts.manager.fileNotFound": "कस्टम फ़ॉन्ट फ़ाइल नहीं मिली: {path}",
  "fonts.manager.couldNotRead": "{path} पढ़ा नहीं जा सका: {error}",
  "fonts.manager.sourceUnreadable": "फ़ॉन्ट स्रोत पढ़ा नहीं जा सका।",
  "fonts.manager.unknownError": "अज्ञात फ़ॉन्ट त्रुटि",

  // Path picker
  "pathPicker.noMatches": "कोई परिणाम नहीं",
  "pathPicker.create": "“{path}” बनाएँ",

  // Syntax trees
  "tree.addChildNode": "चाइल्ड नोड जोड़ें",
  "tree.addSubtext": "उप-टेक्स्ट जोड़ें",
  "tree.editSubtext": "उप-टेक्स्ट संपादित करें",
  "tree.addNodeSubtextAria": "नोड उप-टेक्स्ट जोड़ें",
  "tree.editNodeSubtextAria": "नोड उप-टेक्स्ट संपादित करें",
  "tree.subtextPlaceholder": "विशेषता",
  "tree.deleteNode": "नोड मिटाएँ",
  "tree.deleteTree": "ट्री मिटाएँ",
  "tree.alignLeft": "ट्री को बाएँ संरेखित करें",
  "tree.alignCenter": "ट्री को केंद्र में रखें",
  "tree.confirmDeleteTitle": "सबट्री मिटाएँ?",
  "tree.thisNode": "यह नोड",
  "tree.confirmDeleteBodyOne": "“{label}” और इसके 1 अधीन नोड को मिटाएँ?",
  "tree.confirmDeleteBodyMany": "“{label}” और इसके {count} अधीन नोड्स को मिटाएँ?",
  "tree.drag.hint": "किसी लेबल या साइड मार्क पर छोड़ें",
  "tree.drag.child": "अंतिम चाइल्ड के रूप में जोड़ें",
  "tree.drag.before": "इससे पहले डालें",
  "tree.drag.after": "इसके बाद डालें",

  // Tables
  "table.error.cursorNotInTable": "पहले कर्सर को किसी Markdown तालिका में रखें।",
  "table.error.selectionOutsideTable":
    "चयन एक ही Markdown तालिका के भीतर रहना चाहिए।",
  "table.error.selectAtLeastTwo": "मर्ज करने के लिए कम से कम दो सेल चुनें।",
  "table.error.notMerged": "यह सेल मर्ज नहीं किया गया है।",
  "table.error.noCellLeft": "बाईं ओर कोई सेल नहीं है।",
  "table.error.noCellRight": "दाईं ओर कोई सेल नहीं है।",
  "table.error.noCellUp": "ऊपर कोई सेल नहीं है।",
  "table.error.noCellDown": "नीचे कोई सेल नहीं है।",

  // Sound changes & test bench
  "soundchange.viewTitle": "ध्वनि परिवर्तन",
  "soundchange.notChecked": "जाँचा नहीं गया",
  "soundchange.resizerAria": "टेस्ट बेंच का आकार बदलें",
  "soundchange.resizerTitle":
    "टेस्ट बेंच का आकार बदलने के लिए खींचें · रीसेट करने के लिए डबल-क्लिक करें",
  "soundchange.compiles": "कंपाइल होता है",
  "soundchange.validLexurgy": "मान्य Lexurgy",
  "soundchange.errorStatus": "त्रुटि",
  "soundchange.errorStatusLine": "त्रुटि · पंक्ति {line}",
  "soundchange.invalidFile": "अमान्य Lexurgy फ़ाइल",
  "soundchange.lineLabel": "पंक्ति {line}",
  "soundchange.lineError": "पंक्ति {line}: {message}",
  "soundchange.clickToJumpError": "त्रुटि पर जाने के लिए क्लिक करें",
  "soundchange.testBench": "टेस्ट बेंच",
  "soundchange.runAria": "परीक्षण शब्दों पर ध्वनि परिवर्तन लागू करें",
  "soundchange.run": "चलाएँ",
  "soundchange.running": "चल रहा है…",
  "soundchange.docsAria": "Lexurgy दस्तावेज़ खोलें",
  "soundchange.docs": "दस्तावेज़",
  "soundchange.openDocsFailed": "Lexurgy दस्तावेज़ टैब नहीं खोला जा सका।",
  "soundchange.words": "शब्द",
  "soundchange.fromRule": "इस नियम से",
  "soundchange.allRules": "सभी नियम",
  "soundchange.stopBefore": "इससे पहले रोकें",
  "soundchange.endOfFile": "फ़ाइल का अंत",
  "soundchange.traceAppliedRules": "लागू नियमों को ट्रेस करें",
  "soundchange.checkingLexurgy": "Lexurgy की जाँच हो रही है…",
  "soundchange.lexurgyReady": "Lexurgy तैयार है",
  "soundchange.lexurgyReadyVersion": "Lexurgy तैयार है · {version}",
  "soundchange.lexurgyNotFound": "Lexurgy नहीं मिला",
  "soundchange.lexurgyUnavailable": "Lexurgy अनुपलब्ध है",
  "soundchange.enterWordError": "परीक्षण के लिए कम से कम एक शब्द दर्ज करें।",
  "soundchange.tooManyWordsError":
    "बहुत अधिक शब्द ({count}); टेस्ट बेंच की सीमा {max} है।",
  "soundchange.emptyFileError": "ध्वनि-परिवर्तन फ़ाइल खाली है।",
  "soundchange.lexurgyRequired": "Lexurgy आवश्यक है",
  "soundchange.whatIsLexurgy": "Lexurgy क्या है?",
  "soundchange.tableInput": "इनपुट",
  "soundchange.tableOutput": "आउटपुट",
  "soundchange.tableTrace": "ट्रेस",
  "soundchange.showTraceForAria": "{word} का ट्रेस दिखाएँ",
  "soundchange.noTraceCollected":
    "इस रन के लिए कोई ट्रेस एकत्र नहीं किया गया। “लागू नियमों को ट्रेस करें” सक्षम करके फिर से चलाएँ।",
  "soundchange.noRulesChanged": "किसी भी नियम ने चयनित शब्दों को नहीं बदला।",
  "soundchange.scrollTraceLeft": "ट्रेस को बाएँ स्क्रॉल करें",
  "soundchange.scrollTraceRight": "ट्रेस को दाएँ स्क्रॉल करें",
  "soundchange.traceTableAria":
    "ट्रेस तालिका; अधिक शब्द देखने के लिए दाएँ-बाएँ स्क्रॉल करें",
  "soundchange.traceTableTitle": "अधिक शब्द देखने के लिए दाएँ-बाएँ स्क्रॉल करें",
  "soundchange.tableIteration": "पुनरावृत्ति",

  // Lexurgy docs & environment
  "lexurgy.setupHint":
    "आधिकारिक Lexurgy CLI को स्वयं डाउनलोड और एक्सट्रैक्ट करें, फिर Langscape सेटिंग्स में Lexurgy पथ सेट करें या PATH में lexurgy जोड़ें।",
  "lexurgy.docs.title": "Lexurgy दस्तावेज़",
  "lexurgy.docs.contents": "विषय-सूची",
  "lexurgy.docs.jumpToSection": "अनुभाग पर जाएँ",
  "lexurgy.docs.viewOnline": "ऑनलाइन देखें",
  "lexurgy.docs.loading": "Lexurgy दस्तावेज़ लोड हो रहे हैं…",
  "lexurgy.docs.loadFailed":
    "Lexurgy दस्तावेज़ लोड नहीं हो सके। अपना कनेक्शन जाँचें, पुनः प्रयास करें, या “ऑनलाइन देखें” का उपयोग करें।",
  "lexurgy.docs.inputWords": "इनपुट शब्द",
  "lexurgy.docs.examplesUnavailable": "इस टैब में उदाहरण उपलब्ध नहीं हैं। ",
  "lexurgy.docs.viewInteractiveOnline": "ऑनलाइन इंटरैक्टिव उदाहरण देखें",
  "lexurgy.docs.noArticle": "आधिकारिक मैनुअल ने कोई लेख वापस नहीं किया।",
  "lexurgy.error.desktopOnly": "Lexurgy केवल डेस्कटॉप पर उपलब्ध है।",
  "lexurgy.error.javaNotFound":
    "Java नहीं मिला। Lexurgy के लिए Java 17 या उससे नए संस्करण की अनुशंसा की जाती है। एक JRE इंस्टॉल करें, फिर Langscape सेटिंग्स में उसका पथ सेट करें (या PATH में java जोड़ें)।",
  "lexurgy.error.configuredPathUnusable":
    "कॉन्फ़िगर किया गया Lexurgy पथ उपयोग योग्य नहीं था: {path}",
  "lexurgy.error.notFound":
    "Lexurgy नहीं मिला। आधिकारिक CLI को अलग से डाउनलोड और एक्सट्रैक्ट करें, या सेटिंग्स में Langscape को किसी मौजूदा इंस्टॉलेशन पर इंगित करें।",
  "lexurgy.error.notInstalled": "Lexurgy इंस्टॉल नहीं है।",
  "lexurgy.error.notInstalledHint":
    "Lexurgy इंस्टॉल नहीं है। इसे अलग से डाउनलोड करें, फिर Langscape सेटिंग्स में इसका पथ कॉन्फ़िगर करें।",
  "lexurgy.error.serverStopped": "Lexurgy सर्वर रोक दिया गया था।",
  "lexurgy.error.startTimeout":
    "Lexurgy {seconds} सेकंड के भीतर शुरू नहीं हुआ। Langscape सेटिंग्स में Java और Lexurgy पथ जाँचें।",
  "lexurgy.error.responseTimeout":
    "Lexurgy ने उत्तर देने में {seconds} सेकंड से अधिक समय लिया। प्रक्रिया को पुनः प्रारंभ कर दिया गया है।",
  "lexurgy.error.unexpectedApplyResponse":
    "Lexurgy ने apply अनुरोध के लिए अप्रत्याशित उत्तर दिया।",
  "lexurgy.error.writeFailed": "Lexurgy में लिखा नहीं जा सका: {error}",
  "lexurgy.error.exitedUnexpectedly":
    "Lexurgy प्रक्रिया अप्रत्याशित रूप से बंद हो गई ({reason})। जाँचें कि Java और Lexurgy सही ढंग से इंस्टॉल हैं।",
  "lexurgy.error.unknownReason": "अज्ञात",
  "lexurgy.error.commandNotFound":
    '"{command}" नहीं मिला। Lexurgy इंस्टॉल करें या सेटिंग्स में Java/Lexurgy पथ सेट करें।',
  "lexurgy.error.couldNotStart": "Lexurgy ({command}) शुरू नहीं हो सका: {error}",
  "lexurgy.error.unknownProtocolError": "अज्ञात Lexurgy त्रुटि",
  "lexurgy.install.onPath": "PATH पर Lexurgy ({path})",
  "lexurgy.install.existing": "मौजूदा Lexurgy",
  "lexurgy.install.existingVersion": "मौजूदा Lexurgy {version}",
  "lexurgy.install.jar": "Lexurgy jar ({path})",
  "lexurgy.install.executable": "Lexurgy निष्पादन योग्य फ़ाइल ({path})",

  // Recipes
  "recipe.title": "ध्वनि-परिवर्तन रेसिपी",
  "recipe.subtitle":
    "अपने शब्द नोट्स की किसी प्रॉपर्टी पर ध्वनि परिवर्तनों का एक क्रमबद्ध समूह लागू करें।",
  "recipe.settingsAria": "रेसिपी सेटिंग्स",
  "recipe.section.inputTitle": "इनपुट",
  "recipe.section.inputHint":
    "एक फ़ोल्डर चुनें, फिर नोट शीर्षक या किसी टेक्स्ट प्रॉपर्टी को रूपांतरित करें।",
  "recipe.inputFolder": "इनपुट फ़ोल्डर",
  "recipe.chooseInputFolder": "इनपुट फ़ोल्डर चुनें",
  "recipe.property": "प्रॉपर्टी",
  "recipe.section.changesTitle": "ध्वनि परिवर्तन",
  "recipe.section.changesHint":
    "फ़ाइलें ऊपर से नीचे के क्रम में चलती हैं। प्रत्येक चरण में अलग-अलग नियमों को छोड़ा जा सकता है।",
  "recipe.addSoundChangesButton": "ध्वनि परिवर्तन जोड़ें…",
  "recipe.addSoundChangesTitle": "ध्वनि परिवर्तन जोड़ें",
  "recipe.section.outputTitle": "आउटपुट",
  "recipe.section.outputHint":
    "मेल खाने वाले नोट्स की प्रतियाँ एक अलग फ़ोल्डर में लिखता है। प्रत्येक रन समान फ़ाइल नाम वाले आउटपुट नोट्स को बदल देता है।",
  "recipe.outputFolder": "आउटपुट फ़ोल्डर",
  "recipe.chooseOutputFolder": "आउटपुट फ़ोल्डर चुनें",
  "recipe.runButton": "रेसिपी चलाएँ",
  "recipe.recovery.title": "यह रेसिपी पढ़ी नहीं जा सकी",
  "recipe.recovery.desc":
    "रेसिपी फ़ाइलें YAML नहीं, बल्कि JSON का उपयोग करती हैं। नीचे दिए गए स्रोत को सुधारें, या नए सिरे से शुरू करने के लिए इसे साफ़ करें। जब तक आप पठनीय स्रोत लागू नहीं करते, तब तक कुछ भी सहेजा नहीं जाता।",
  "recipe.recovery.sourceAria": "रेसिपी स्रोत",
  "recipe.recovery.applySource": "स्रोत लागू करें",
  "recipe.vaultRoot": "वॉल्ट रूट (/)",
  "recipe.chooseFolder": "फ़ोल्डर चुनें…",
  "recipe.folderAriaValue": "{label}: {path}",
  "recipe.searchFoldersOrNew": "फ़ोल्डर खोजें या नया पथ टाइप करें…",
  "recipe.searchFolders": "फ़ोल्डर खोजें…",
  "recipe.searchLscFiles": ".lsc फ़ाइलें खोजें…",
  "recipe.choosePropertyOption": "शीर्षक या प्रॉपर्टी चुनें…",
  "recipe.noteTitleOption": "नोट शीर्षक (फ़ाइल नाम)",
  "recipe.hint.titleTarget":
    "प्रत्येक प्रति का फ़ाइल नाम बदलता है, उसकी सामग्री नहीं।",
  "recipe.hint.findingProperties": "टेक्स्ट प्रॉपर्टीज़ खोजी जा रही हैं…",
  "recipe.hint.propertyUnavailable": "“{property}” इस फ़ोल्डर में उपलब्ध नहीं है।",
  "recipe.hint.noPropertiesFound":
    "इस फ़ोल्डर के नोट्स में कोई गैर-रिक्त टेक्स्ट प्रॉपर्टी नहीं मिली।",
  "recipe.hint.chooseInputForProperties":
    "उसकी टेक्स्ट प्रॉपर्टीज़ देखने के लिए एक इनपुट फ़ोल्डर चुनें।",
  "recipe.hint.addLscToRun":
    "रेसिपी चलाने के लिए कम से कम एक .lsc फ़ाइल जोड़ें।",
  "recipe.moveChangeUp": "{path} (चरण {step}) को ऊपर ले जाएँ",
  "recipe.moveChangeDown": "{path} (चरण {step}) को नीचे ले जाएँ",
  "recipe.removeChange": "{path} (चरण {step}) हटाएँ",
  "recipe.rulesSkipped": " · {count} छोड़े गए",
  "recipe.readingRules": "नियम पढ़े जा रहे हैं…",
  "recipe.uncheckRuleHint":
    "इस चरण में किसी नियम को छोड़ने के लिए उसे अनचेक करें।",
  "recipe.noNamedRules": "इस फ़ाइल में कोई नामित नियम नहीं मिला।",
  "recipe.savedRulesMissing": "सहेजे गए नियम अब नहीं मिले: {rules}।",
  "recipe.clearMissingRules": "लापता नियम साफ़ करें",
  "recipe.blocker.chooseInput": "एक इनपुट फ़ोल्डर चुनें।",
  "recipe.blocker.findingProperties": "प्रॉपर्टीज़ खोजी जा रही हैं…",
  "recipe.blocker.couldNotReadProperties":
    "इनपुट फ़ोल्डर से प्रॉपर्टीज़ नहीं पढ़ी जा सकीं।",
  "recipe.blocker.chooseProperty": "नोट शीर्षक या कोई टेक्स्ट प्रॉपर्टी चुनें।",
  "recipe.blocker.addChange": "एक ध्वनि-परिवर्तन फ़ाइल जोड़ें।",
  "recipe.blocker.chooseOutput": "एक आउटपुट फ़ोल्डर चुनें।",
  "recipe.blocker.sameFolders":
    "इनपुट फ़ोल्डर से अलग कोई आउटपुट फ़ोल्डर चुनें।",
  "recipe.status.running": "रेसिपी चल रही है…",
  "recipe.status.waiting": "पिछले रन की प्रतीक्षा हो रही है…",
  "recipe.status.ready": "चलने के लिए तैयार।",
  "recipe.result.wroteOne": "1 नोट लिखा गया।",
  "recipe.result.wroteMany": "{count} नोट्स लिखे गए।",
  "recipe.result.wroteOneWithSkipped": "1 नोट लिखा गया · {skipped} छोड़े गए।",
  "recipe.result.wroteManyWithSkipped":
    "{count} नोट्स लिखे गए · {skipped} छोड़े गए।",
  "recipe.error.noLscFiles": "वॉल्ट में कोई .lsc फ़ाइल नहीं मिली।",
  "recipe.error.lscNotFound": "यह ध्वनि-परिवर्तन फ़ाइल नहीं मिल सकी।",
  "recipe.error.chooseFolders":
    "रेसिपी चलाने से पहले एक इनपुट और एक आउटपुट फ़ोल्डर चुनें।",
  "recipe.error.chooseProperty":
    "रेसिपी चलाने से पहले नोट शीर्षक या कोई टेक्स्ट फ्रंटमैटर प्रॉपर्टी चुनें।",
  "recipe.error.addChange":
    "रेसिपी चलाने से पहले एक ध्वनि-परिवर्तन फ़ाइल जोड़ें।",
  "recipe.error.differentFolders":
    "रेसिपी के इनपुट और आउटपुट फ़ोल्डर अलग-अलग होने चाहिए।",
  "recipe.error.lscMissing": "ध्वनि-परिवर्तन फ़ाइल (.lsc) नहीं मिली।",
  "recipe.error.lexurgyResultCount":
    "Lexurgy ने {count} इनपुट में से प्रत्येक के लिए एक टेक्स्ट परिणाम वापस नहीं किया।",
  "recipe.error.inputFolderMissing": 'इनपुट फ़ोल्डर "{path}" मौजूद नहीं है।',
  "recipe.error.invalidVaultPath": 'अमान्य वॉल्ट पथ "{path}"।',
  "recipe.error.outputFolderOccupied":
    'आउटपुट फ़ोल्डर पथ "{path}" पर पहले से एक फ़ाइल मौजूद है।',
  "recipe.error.duplicateOutput":
    'एक से अधिक इनपुट नोट "{path}" बनाएँगे।',
  "recipe.error.outputNotOrdinaryFile":
    'आउटपुट पथ "{path}" कोई सामान्य फ़ाइल नहीं है; रेसिपी इसे नहीं बदलेगी।',
  "recipe.error.outputNotWritableNote":
    'आउटपुट पथ "{path}" पहले से मौजूद है, लेकिन यह लिखने योग्य Markdown नोट नहीं है।',
  "recipe.error.invalidTitleEmpty":
    "अमान्य नोट शीर्षक {title}: यह खाली है या इसमें केवल रिक्त स्थान हैं।",
  "recipe.error.invalidTitleDot":
    "अमान्य नोट शीर्षक {title}: यह बिंदु (.) से शुरू होता है, जिसे Obsidian छिपा हुआ मानता है।",
  "recipe.error.invalidTitleIllegalChar":
    "अमान्य नोट शीर्षक {title}: इसमें ऐसा वर्ण है जिसकी फ़ाइल नामों में अनुमति नहीं है।",
  "recipe.error.invalidTitleReserved":
    "अमान्य नोट शीर्षक {title}: यह एक आरक्षित डिवाइस नाम है।",
  "recipe.error.invalidTitleTooLong":
    "अमान्य नोट शीर्षक {title}: फ़ाइल नाम 255 बाइट से अधिक लंबा है।",
  "recipe.error.yamlLocateFailed": "चयनित YAML मान का पता नहीं लगाया जा सका।",
  "recipe.error.yamlAnchorReferenced":
    "चयनित YAML मान एक एंकर है जिसका उपयोग नोट में कहीं और किया गया है।",
  "recipe.error.yamlReplaceFailed":
    "चयनित YAML टेक्स्ट को सुरक्षित रूप से बदला नहीं जा सका।",
  "recipe.error.folderIsLink":
    'फ़ोल्डर "{path}" एक लिंक है। इसके बजाय इसका मूल स्थान चुनें।',
  "recipe.error.folderOccupied":
    'फ़ोल्डर पथ "{path}" पर पहले से एक फ़ाइल मौजूद है।',
  "recipe.error.folderNestedVault":
    'फ़ोल्डर "{path}" किसी अन्य Obsidian वॉल्ट से संबंधित है।',
  "recipe.error.disabledRuleNotFound": 'अक्षम नियम "{name}" नहीं मिला।',
  "recipe.error.ambiguousRuleBody":
    'पंक्ति {line} पर नियम "{name}" के मुख्य भाग की पहचान नहीं की जा सकी।',
  "recipe.error.invalidJson": "अमान्य रेसिपी JSON: {error}",
  "recipe.error.expectedObject": "अमान्य रेसिपी: एक JSON ऑब्जेक्ट अपेक्षित था।",
  "recipe.error.invalidTarget":
    'अमान्य रेसिपी: यदि सेट किया गया हो, तो target का मान "title" होना चाहिए।',
  "recipe.error.invalidFolders":
    'अमान्य रेसिपी: inputFolder और outputFolder पथ (वॉल्ट रूट के लिए "/") या null होने चाहिए।',
  "recipe.error.invalidProperty": "अमान्य रेसिपी: property टेक्स्ट होना चाहिए।",
  "recipe.error.invalidChanges": "अमान्य रेसिपी: changes एक सारणी (array) होना चाहिए।",
  "recipe.error.invalidChangeItem":
    "अमान्य रेसिपी: परिवर्तन {index} के लिए एक फ़ाइल पथ और नियम नामों की disabledRules सारणी आवश्यक है।",

  // Starter vault / demo
  "demo.noticeDesktop":
    "Langscape स्टार्टर वॉल्ट बनाया गया। Demo.recipe खोलें और “रेसिपी चलाएँ” दबाएँ।",
  "demo.noticeMobile":
    "Langscape स्टार्टर वॉल्ट बनाया गया। फ़ॉन्ट और सिंटैक्स ट्री डेमो नोट्स आज़माएँ।",
  "demo.tree.heading": "सिंटैक्स ट्री",
  "demo.tree.intro": "एक ट्री अपनी अलग Markdown पंक्ति में रहता है:",
  "demo.tree.desktopTip":
    "फ़ॉन्ट नोड लेबल के अंदर रेंडर होते हैं। जोड़ने और मिटाने के नियंत्रणों के लिए किसी नोड पर होवर करें, नाम बदलने के लिए लेबल पर क्लिक करें, सबट्री को स्थानांतरित करने के लिए नोड को खींचें, और ट्री को संरेखित करने के लिए ऊपर-दाएँ टॉगल का उपयोग करें।",
  "demo.tree.mobileTip":
    "फ़ॉन्ट नोड लेबल के अंदर रेंडर होते हैं। रेंडर किया गया ट्री देखने के लिए रीडिंग व्यू पर स्विच करें।",
  "demo.font.heading": "कस्टम लेखन प्रणालियाँ",
  "demo.font.intro1":
    "Langscape वॉल्ट में मौजूद किसी भी `.ttf`, `.otf`, `.woff`, या `.woff2` फ़ाइल को लोड करता है और उसे एक CSS फ़ैमिली देता है।",
  "demo.font.intro2":
    "लाइव प्रीव्यू या रीडिंग व्यू में नीचे दिए गए इनलाइन सिंटैक्स का उपयोग करें:",
  "demo.font.rendersAs":
    "`{Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}` इस प्रकार दिखता है: {Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}।",
  "demo.font.frontmatterIntro":
    "संपूर्ण नोट के लिए फ़ॉन्ट सेट करने के लिए फ्रंटमैटर का उपयोग करें:",
  "demo.font.commandTip":
    "फ़ॉन्ट को विज़ुअल रूप से चुनने के लिए **Langscape: {command}** कमांड आज़माएँ।",
  "demo.readme.heading": "Langscape डेमो",
  "demo.readme.intro":
    "यह फ़ोल्डर **Langscape: {command}** कमांड द्वारा बनाया गया था।",
  "demo.readme.recipeItem":
    "- `Recipes/Demo.recipe` — `word` प्रॉपर्टी पर Lexurgy परिवर्तन लागू करता है।",
  "demo.readme.protoItem":
    "- `Words/Proto` — प्रति प्रोटो-शब्द एक नोट, `word:` फ्रंटमैटर के साथ।",
  "demo.readme.changesItem": "- `Changes/Demo.lsc` — Lexurgy ध्वनि परिवर्तन।",
  "demo.readme.fontFileItem":
    "- `Fonts/NotoSansGothic-Regular.ttf` — फ़ॉन्ट डेमो द्वारा उपयोग किया गया एक OFL फ़ॉन्ट।",
  "demo.readme.fontDemoItem":
    "- `Notes/Font demo.md` — इनलाइन `{nickname: text}` उदाहरण।",
  "demo.readme.treeDemoItem":
    "- `Notes/Tree demo.md` — नोड लेबल के अंदर फ़ॉन्ट वाला एक सिंटैक्स ट्री।",
  "demo.readme.runTip":
    "रेसिपी खोलें और **{runButton}** दबाएँ। प्रतियाँ `Words/Modern` में दिखाई देती हैं; प्रोटो नोट्स अपरिवर्तित रहते हैं।",
  "demo.readme.installTip":
    "आधिकारिक Lexurgy CLI को अलग से इंस्टॉल करें, फिर इसे PATH में जोड़ें या Langscape सेटिंग्स में कॉन्फ़िगर करें।",
  "demo.proto.apaDesc":
    "डेमो रेसिपी द्वारा उपयोग किया गया एक पुनर्निर्मित प्रोटो-रूप।",
};
