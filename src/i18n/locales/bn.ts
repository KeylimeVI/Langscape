import type { TranslationCatalog } from "../types";

export const bn: TranslationCatalog = {
  // Common
  "common.cancel": "বাতিল করুন",
  "common.ok": "ঠিক আছে",
  "common.continue": "চালিয়ে যান",
  "common.save": "সংরক্ষণ করুন",
  "common.delete": "মুছুন",
  "common.remove": "সরান",
  "common.insert": "সন্নিবেশ করুন",
  "common.search": "অনুসন্ধান করুন",
  "common.settings": "সেটিংস",
  "common.advanced": "উন্নত",
  "common.retry": "আবার চেষ্টা করুন",
  "common.back": "পেছনে",
  "common.checking": "পরীক্ষা করা হচ্ছে…",
  "common.notFound": "পাওয়া যায়নি",

  // Commands
  "commands.insertFontSpan": "কাস্টম-ফন্ট টেক্সট সন্নিবেশ করুন",
  "commands.insertSyntaxTree": "সিনট্যাক্স ট্রি সন্নিবেশ করুন",
  "commands.mergeTableCells": "টেবিলের সেল একত্র করুন",
  "commands.splitTableCell": "একত্রিত টেবিল সেল বিভক্ত করুন",
  "commands.rescanFonts": "ভল্টের ফন্ট পুনরায় স্ক্যান করুন",
  "commands.createStarterVault": "স্টার্টার ভল্ট তৈরি করুন",
  "commands.openSettings": "সেটিংস খুলুন",
  "commands.createSoundChangeFile": "ধ্বনি-পরিবর্তন ফাইল তৈরি করুন",
  "commands.createRecipe": "রেসিপি তৈরি করুন",

  // Context menus
  "menus.syntaxTree": "সিনট্যাক্স ট্রি",
  "menus.newLexurgyFile": "নতুন Lexurgy ফাইল",
  "menus.newRecipe": "নতুন রেসিপি",
  "menus.mergeCells": "সেল একত্র করুন",
  "menus.splitCells": "সেল বিভক্ত করুন",

  // Notices & desktop defaults
  "notices.openMarkdownForFont":
    "কাস্টম-ফন্ট টেক্সট সন্নিবেশ করতে একটি Markdown নোট খুলুন।",
  "notices.noFontsLoaded":
    "কোনো ফন্ট লোড করা হয়নি। ভল্টের যেকোনো জায়গায় একটি ফন্ট ফাইল রাখুন।",
  "notices.openMarkdownForTree":
    "সিনট্যাক্স ট্রি সন্নিবেশ করতে একটি Markdown নোট খুলুন।",
  "notices.loadedFontsOne": "Langscape 1টি ফন্ট লোড করেছে।",
  "notices.loadedFontsMany": "Langscape {count}টি ফন্ট লোড করেছে।",
  "notices.createStarterVaultFailed": "স্টার্টার ভল্ট তৈরি করা যায়নি: {error}",
  "notices.createFileFailed": ".{extension} ফাইল তৈরি করা যায়নি: {error}",
  "desktop.defaultSoundChangeFileName": "ধ্বনি পরিবর্তন",
  "desktop.defaultRecipeFileName": "রেসিপি",

  // Settings
  "settings.fonts.heading": "ফন্ট",
  "settings.fonts.vaultFontsName": "ভল্টের ফন্ট",
  "settings.fonts.vaultFontsDesc":
    "ভল্টের সর্বত্র থেকে ফন্ট স্বয়ংক্রিয়ভাবে খুঁজে নেওয়া হয়। নোটে {nickname: text} ব্যবহার করতে একটি ছোট ডাকনাম নির্ধারণ করুন।",
  "settings.fonts.rescan": "পুনরায় স্ক্যান করুন",
  "settings.fonts.discoveredName": "খুঁজে পাওয়া ফন্ট",
  "settings.fonts.loadedOne": "1টি ফন্ট লোড হয়েছে।",
  "settings.fonts.loadedMany": "{count}টি ফন্ট লোড হয়েছে।",
  "settings.fonts.empty":
    "কোনো ফন্ট পাওয়া যায়নি। ভল্টের যেকোনো জায়গায় একটি .ttf/.otf/.woff/.woff2 ফাইল রাখুন, তারপর “পুনরায় স্ক্যান করুন” চাপুন।",
  "settings.fonts.sourceVault": "ভল্ট",
  "settings.fonts.sourceWeb": "ওয়েব",
  "settings.fonts.loadError": "ফন্ট লোড করা যায়নি: {error}",
  "settings.fonts.setNicknameAria": "ফন্টের ডাকনাম নির্ধারণ করুন",
  "settings.fonts.moreOptionsAria": "{name}-এর আরও বিকল্প",
  "settings.fonts.disableHeaderBold": "শিরোনামে বোল্ড বন্ধ করুন",
  "settings.fonts.deleteFontAria": "ফন্ট মুছুন",
  "settings.fonts.removeFontAria": "ফন্ট সরান",
  "settings.fonts.nicknameModalTitle": "ফন্টের ডাকনাম",
  "settings.fonts.nicknameModalDesc":
    "{nickname: text}-এর জন্য একটি সংক্ষিপ্ত কোড। অক্ষর, সংখ্যা, আন্ডারস্কোর বা হাইফেন ব্যবহার করুন; ফন্টের নাম ব্যবহার করতে এটি ফাঁকা রাখুন।",
  "settings.fonts.nicknameInvalid":
    "ডাকনামে কেবল অক্ষর, সংখ্যা, আন্ডারস্কোর এবং হাইফেন থাকতে পারে।",
  "settings.fonts.nicknameInUse": "এই ফন্টের ডাকনামটি ইতিমধ্যেই ব্যবহৃত হচ্ছে।",
  "settings.fonts.deleteConfirmTitle": '"{name}" মুছবেন?',
  "settings.fonts.removeConfirmTitle": '"{name}" সরাবেন?',
  "settings.fonts.deleteConfirmBody": 'এটি "{path}"-কে ট্র্যাশে সরিয়ে নেবে।',
  "settings.fonts.removeConfirmBody":
    "এটি Langscape সেটিংস থেকে ফন্ট এন্ট্রিটি সরিয়ে দেয়।",
  "settings.fonts.deletedNotice": '"{name}" মুছে ফেলা হয়েছে।',
  "settings.fonts.removedNotice": '"{name}" সরানো হয়েছে।',
  "settings.fonts.deleteFailedNotice": "ফন্ট মোছা যায়নি: {error}",
  "settings.lexurgy.heading": "Lexurgy",
  "settings.lexurgy.statusName": "Lexurgy অবস্থা",
  "settings.lexurgy.openReleases": "অফিশিয়াল Lexurgy রিলিজ খুলুন",
  "settings.lexurgy.testButton": "পরীক্ষা করুন",
  "settings.lexurgy.testSuccess": "Lexurgy কাজ করছে ({version})।",
  "settings.lexurgy.testFailed": "Lexurgy পরীক্ষা ব্যর্থ হয়েছে: {error}",
  "settings.lexurgy.javaPathName": "Java পাথ",
  "settings.lexurgy.javaPathDesc":
    "ফাঁকা রাখলে JAVA_HOME অথবা PATH-এ থাকা java ব্যবহৃত হয়।",
  "settings.lexurgy.lexurgyPathName": "Lexurgy পাথ",
  "settings.lexurgy.lexurgyPathDesc": "ইনস্টল ডিরেক্টরি, bin স্ক্রিপ্ট, বা .jar।",
  "settings.lexurgy.thirdPartyName": "তৃতীয় পক্ষের বিজ্ঞপ্তি",
  "settings.lexurgy.thirdPartyDesc":
    "Lexurgy একটি পৃথক GPL-3.0 প্রোগ্রাম এবং এটি Langscape-এর সাথে যুক্ত নয়।",
  "settings.lexurgy.desktopOnly":
    "Lexurgy এবং ধ্বনি-পরিবর্তন রেসিপি কেবল ডেস্কটপে উপলব্ধ।",
  "settings.lexurgy.getJava": "Java ডাউনলোড করুন",

  // Fonts
  "fonts.picker.title": "কাস্টম-ফন্ট টেক্সট সন্নিবেশ করুন",
  "fonts.picker.desc":
    "আপনার ভল্ট থেকে একটি ফন্ট বেছে নিন। সন্নিবেশিত মার্কআপ লাইভ প্রিভিউ, রিডিং ভিউ এবং এক্সপোর্ট করা HTML-এ কাজ করে।",
  "fonts.picker.filterPlaceholder": "ফন্ট ফিল্টার করুন…",
  "fonts.picker.noMatches": "এই অনুসন্ধানের সাথে কোনো ফন্ট মেলেনি।",
  "fonts.picker.empty":
    "এখনও কোনো ফন্ট পাওয়া যায়নি। ভল্টের যেকোনো জায়গায় একটি .ttf/.otf/.woff/.woff2 ফাইল রাখুন।",
  "fonts.picker.vaultFont": "ভল্ট ফন্ট",
  "fonts.picker.webFont": "ওয়েব ফন্ট",
  "fonts.render.editPlaceholderTitle": "{name} টেক্সট সম্পাদনা করুন",
  "fonts.render.typeToPreview": "প্রিভিউ দেখতে টাইপ করুন…",
  "fonts.manager.fileNotFound": "কাস্টম ফন্ট ফাইল পাওয়া যায়নি: {path}",
  "fonts.manager.couldNotRead": "{path} পড়া যায়নি: {error}",
  "fonts.manager.sourceUnreadable": "ফন্ট সোর্স পড়া যায়নি।",
  "fonts.manager.unknownError": "অজানা ফন্ট ত্রুটি",

  // Path picker
  "pathPicker.noMatches": "কোনো মিল পাওয়া যায়নি",
  "pathPicker.create": "“{path}” তৈরি করুন",

  // Syntax trees
  "tree.addChildNode": "চাইল্ড নোড যোগ করুন",
  "tree.addSubtext": "সাবটেক্সট যোগ করুন",
  "tree.editSubtext": "সাবটেক্সট সম্পাদনা করুন",
  "tree.addNodeSubtextAria": "নোডের সাবটেক্সট যোগ করুন",
  "tree.editNodeSubtextAria": "নোডের সাবটেক্সট সম্পাদনা করুন",
  "tree.subtextPlaceholder": "বৈশিষ্ট্য",
  "tree.deleteNode": "নোড মুছুন",
  "tree.deleteTree": "ট্রি মুছুন",
  "tree.alignLeft": "ট্রি বাঁদিকে সারিবদ্ধ করুন",
  "tree.alignCenter": "ট্রি মাঝখানে রাখুন",
  "tree.confirmDeleteTitle": "সাবট্রি মুছবেন?",
  "tree.thisNode": "এই নোড",
  "tree.confirmDeleteBodyOne": "“{label}” এবং এর 1টি অধীনস্থ নোড মুছবেন?",
  "tree.confirmDeleteBodyMany": "“{label}” এবং এর {count}টি অধীনস্থ নোড মুছবেন?",
  "tree.drag.hint": "কোনো লেবেল বা পাশের চিহ্নে ছাড়ুন",
  "tree.drag.child": "শেষ চাইল্ড হিসেবে যোগ করুন",
  "tree.drag.before": "আগে সন্নিবেশ করুন",
  "tree.drag.after": "পরে সন্নিবেশ করুন",

  // Tables
  "table.error.cursorNotInTable": "প্রথমে কার্সারটি একটি Markdown টেবিলে রাখুন।",
  "table.error.selectionOutsideTable":
    "নির্বাচনটি একই Markdown টেবিলের ভেতরে থাকতে হবে।",
  "table.error.selectAtLeastTwo": "একত্র করতে কমপক্ষে দুটি সেল নির্বাচন করুন।",
  "table.error.notMerged": "এই সেলটি একত্রিত নয়।",
  "table.error.noCellLeft": "বাঁদিকে কোনো সেল নেই।",
  "table.error.noCellRight": "ডানদিকে কোনো সেল নেই।",
  "table.error.noCellUp": "উপরে কোনো সেল নেই।",
  "table.error.noCellDown": "নিচে কোনো সেল নেই।",

  // Sound changes & test bench
  "soundchange.viewTitle": "ধ্বনি পরিবর্তন",
  "soundchange.notChecked": "পরীক্ষা করা হয়নি",
  "soundchange.resizerAria": "টেস্ট বেঞ্চের আকার পরিবর্তন করুন",
  "soundchange.resizerTitle":
    "টেস্ট বেঞ্চের আকার বদলাতে টানুন · রিসেট করতে ডাবল-ক্লিক করুন",
  "soundchange.compiles": "কম্পাইল হয়",
  "soundchange.validLexurgy": "বৈধ Lexurgy",
  "soundchange.errorStatus": "ত্রুটি",
  "soundchange.errorStatusLine": "ত্রুটি · লাইন {line}",
  "soundchange.invalidFile": "অবৈধ Lexurgy ফাইল",
  "soundchange.lineLabel": "লাইন {line}",
  "soundchange.lineError": "লাইন {line}: {message}",
  "soundchange.clickToJumpError": "ত্রুটিতে যেতে ক্লিক করুন",
  "soundchange.testBench": "টেস্ট বেঞ্চ",
  "soundchange.runAria": "পরীক্ষামূলক শব্দগুলোতে ধ্বনি পরিবর্তন প্রয়োগ করুন",
  "soundchange.run": "চালান",
  "soundchange.running": "চলছে…",
  "soundchange.docsAria": "Lexurgy ডকুমেন্টেশন খুলুন",
  "soundchange.docs": "ডকুমেন্টেশন",
  "soundchange.openDocsFailed": "Lexurgy ডকুমেন্টেশন ট্যাব খোলা যায়নি।",
  "soundchange.words": "শব্দ",
  "soundchange.fromRule": "এই নিয়ম থেকে",
  "soundchange.allRules": "সব নিয়ম",
  "soundchange.stopBefore": "এর আগে থামুন",
  "soundchange.endOfFile": "ফাইলের শেষ",
  "soundchange.traceAppliedRules": "প্রয়োগকৃত নিয়ম ট্রেস করুন",
  "soundchange.checkingLexurgy": "Lexurgy পরীক্ষা করা হচ্ছে…",
  "soundchange.lexurgyReady": "Lexurgy প্রস্তুত",
  "soundchange.lexurgyReadyVersion": "Lexurgy প্রস্তুত · {version}",
  "soundchange.lexurgyNotFound": "Lexurgy পাওয়া যায়নি",
  "soundchange.lexurgyUnavailable": "Lexurgy অনুপলব্ধ",
  "soundchange.enterWordError": "পরীক্ষার জন্য কমপক্ষে একটি শব্দ লিখুন।",
  "soundchange.tooManyWordsError":
    "অনেক বেশি শব্দ ({count}); টেস্ট বেঞ্চ সর্বোচ্চ {max}টি শব্দে সীমাবদ্ধ।",
  "soundchange.emptyFileError": "ধ্বনি-পরিবর্তন ফাইলটি ফাঁকা।",
  "soundchange.lexurgyRequired": "Lexurgy প্রয়োজন",
  "soundchange.whatIsLexurgy": "Lexurgy কী?",
  "soundchange.tableInput": "ইনপুট",
  "soundchange.tableOutput": "আউটপুট",
  "soundchange.tableTrace": "ট্রেস",
  "soundchange.showTraceForAria": "{word}-এর ট্রেস দেখান",
  "soundchange.noTraceCollected":
    "এই রানের জন্য কোনো ট্রেস সংগৃহীত হয়নি। “প্রয়োগকৃত নিয়ম ট্রেস করুন” সক্রিয় করে আবার চালান।",
  "soundchange.noRulesChanged": "কোনো নিয়ম নির্বাচিত শব্দগুলোকে পরিবর্তন করেনি।",
  "soundchange.scrollTraceLeft": "ট্রেস বাঁদিকে স্ক্রল করুন",
  "soundchange.scrollTraceRight": "ট্রেস ডানদিকে স্ক্রল করুন",
  "soundchange.traceTableAria":
    "ট্রেস টেবিল; আরও শব্দ দেখতে পাশাপাশি স্ক্রল করুন",
  "soundchange.traceTableTitle": "আরও শব্দ দেখতে পাশাপাশি স্ক্রল করুন",
  "soundchange.tableIteration": "পুনরাবৃত্তি",

  // Lexurgy docs & environment
  "lexurgy.setupHint":
    "অফিশিয়াল Lexurgy CLI নিজে ডাউনলোড ও এক্সট্র্যাক্ট করুন, তারপর Langscape সেটিংসে Lexurgy পাথ নির্ধারণ করুন বা PATH-এ lexurgy যোগ করুন।",
  "lexurgy.docs.title": "Lexurgy ডকুমেন্টেশন",
  "lexurgy.docs.contents": "সূচিপত্র",
  "lexurgy.docs.jumpToSection": "বিভাগে যান",
  "lexurgy.docs.viewOnline": "অনলাইনে দেখুন",
  "lexurgy.docs.loading": "Lexurgy ডকুমেন্টেশন লোড হচ্ছে…",
  "lexurgy.docs.loadFailed":
    "Lexurgy ডকুমেন্টেশন লোড করা যায়নি। আপনার সংযোগ পরীক্ষা করুন, আবার চেষ্টা করুন, অথবা “অনলাইনে দেখুন” ব্যবহার করুন।",
  "lexurgy.docs.inputWords": "ইনপুট শব্দ",
  "lexurgy.docs.examplesUnavailable": "এই ট্যাবে উদাহরণগুলো উপলব্ধ নয়। ",
  "lexurgy.docs.viewInteractiveOnline": "অনলাইনে ইন্টারঅ্যাক্টিভ উদাহরণ দেখুন",
  "lexurgy.docs.noArticle": "অফিশিয়াল ম্যানুয়াল কোনো নিবন্ধ ফেরত দেয়নি।",
  "lexurgy.error.desktopOnly": "Lexurgy কেবল ডেস্কটপে উপলব্ধ।",
  "lexurgy.error.javaNotFound":
    "Java পাওয়া যায়নি। Lexurgy-এর জন্য Java 17 বা তার পরবর্তী সংস্করণ সুপারিশ করা হয়। একটি JRE ইনস্টল করুন, তারপর Langscape সেটিংসে এর পাথ নির্ধারণ করুন (অথবা PATH-এ java যোগ করুন)।",
  "lexurgy.error.configuredPathUnusable":
    "কনফিগার করা Lexurgy পাথটি ব্যবহারযোগ্য ছিল না: {path}",
  "lexurgy.error.notFound":
    "Lexurgy পাওয়া যায়নি। অফিশিয়াল CLI আলাদাভাবে ডাউনলোড ও এক্সট্র্যাক্ট করুন, অথবা সেটিংসে Langscape-কে বিদ্যমান কোনো ইনস্টলেশনে নির্দেশ করুন।",
  "lexurgy.error.notInstalled": "Lexurgy ইনস্টল করা নেই।",
  "lexurgy.error.notInstalledHint":
    "Lexurgy ইনস্টল করা নেই। এটি আলাদাভাবে ডাউনলোড করুন, তারপর Langscape সেটিংসে এর পাথ কনফিগার করুন।",
  "lexurgy.error.serverStopped": "Lexurgy সার্ভার বন্ধ করা হয়েছে।",
  "lexurgy.error.startTimeout":
    "Lexurgy {seconds} সেকেন্ডের মধ্যে চালু হয়নি। Langscape সেটিংসে Java এবং Lexurgy পাথ পরীক্ষা করুন।",
  "lexurgy.error.responseTimeout":
    "Lexurgy উত্তর দিতে {seconds} সেকেন্ডের বেশি সময় নিয়েছে। প্রক্রিয়াটি পুনরায় চালু করা হয়েছে।",
  "lexurgy.error.unexpectedApplyResponse":
    "Lexurgy একটি apply অনুরোধের অপ্রত্যাশিত উত্তর দিয়েছে।",
  "lexurgy.error.writeFailed": "Lexurgy-তে লেখা যায়নি: {error}",
  "lexurgy.error.exitedUnexpectedly":
    "Lexurgy প্রক্রিয়া অপ্রত্যাশিতভাবে বন্ধ হয়ে গেছে ({reason})। Java এবং Lexurgy সঠিকভাবে ইনস্টল করা আছে কি না পরীক্ষা করুন।",
  "lexurgy.error.unknownReason": "অজানা",
  "lexurgy.error.commandNotFound":
    '"{command}" পাওয়া যায়নি। Lexurgy ইনস্টল করুন অথবা সেটিংসে Java/Lexurgy পাথ নির্ধারণ করুন।',
  "lexurgy.error.couldNotStart": "Lexurgy ({command}) চালু করা যায়নি: {error}",
  "lexurgy.error.unknownProtocolError": "অজানা Lexurgy ত্রুটি",
  "lexurgy.install.onPath": "PATH-এ Lexurgy ({path})",
  "lexurgy.install.existing": "বিদ্যমান Lexurgy",
  "lexurgy.install.existingVersion": "বিদ্যমান Lexurgy {version}",
  "lexurgy.install.jar": "Lexurgy jar ({path})",
  "lexurgy.install.executable": "Lexurgy এক্সিকিউটেবল ({path})",

  // Recipes
  "recipe.title": "ধ্বনি-পরিবর্তন রেসিপি",
  "recipe.subtitle":
    "আপনার শব্দ নোটগুলোর একটি প্রপার্টিতে ধ্বনি পরিবর্তনের একটি ক্রমবদ্ধ সেট প্রয়োগ করুন।",
  "recipe.settingsAria": "রেসিপি সেটিংস",
  "recipe.section.inputTitle": "ইনপুট",
  "recipe.section.inputHint":
    "একটি ফোল্ডার বেছে নিন, তারপর নোটের শিরোনাম বা একটি টেক্সট প্রপার্টি রূপান্তর করুন।",
  "recipe.inputFolder": "ইনপুট ফোল্ডার",
  "recipe.chooseInputFolder": "ইনপুট ফোল্ডার বেছে নিন",
  "recipe.property": "প্রপার্টি",
  "recipe.section.changesTitle": "ধ্বনি পরিবর্তন",
  "recipe.section.changesHint":
    "ফাইলগুলো উপর থেকে নিচে চলে। প্রতিটি ধাপে আলাদা নিয়ম এড়িয়ে যাওয়া যায়।",
  "recipe.addSoundChangesButton": "ধ্বনি পরিবর্তন যোগ করুন…",
  "recipe.addSoundChangesTitle": "ধ্বনি পরিবর্তন যোগ করুন",
  "recipe.section.outputTitle": "আউটপুট",
  "recipe.section.outputHint":
    "মিলে যাওয়া নোটগুলোর অনুলিপি একটি আলাদা ফোল্ডারে লেখে। প্রতিটি রান একই ফাইলের নামের আউটপুট নোটগুলো প্রতিস্থাপন করে।",
  "recipe.outputFolder": "আউটপুট ফোল্ডার",
  "recipe.chooseOutputFolder": "আউটপুট ফোল্ডার বেছে নিন",
  "recipe.runButton": "রেসিপি চালান",
  "recipe.recovery.title": "এই রেসিপিটি পড়া যায়নি",
  "recipe.recovery.desc":
    "রেসিপি ফাইলগুলো YAML নয়, JSON ব্যবহার করে। নিচের সোর্সটি ঠিক করুন, অথবা নতুন করে শুরু করতে এটি মুছে ফেলুন। পঠনযোগ্য সোর্স প্রয়োগ না করা পর্যন্ত কিছুই সংরক্ষণ করা হয় না।",
  "recipe.recovery.sourceAria": "রেসিপি সোর্স",
  "recipe.recovery.applySource": "সোর্স প্রয়োগ করুন",
  "recipe.vaultRoot": "ভল্ট রুট (/)",
  "recipe.chooseFolder": "ফোল্ডার বেছে নিন…",
  "recipe.folderAriaValue": "{label}: {path}",
  "recipe.searchFoldersOrNew": "ফোল্ডার খুঁজুন বা নতুন পাথ টাইপ করুন…",
  "recipe.searchFolders": "ফোল্ডার খুঁজুন…",
  "recipe.searchLscFiles": ".lsc ফাইল খুঁজুন…",
  "recipe.choosePropertyOption": "শিরোনাম বা প্রপার্টি বেছে নিন…",
  "recipe.noteTitleOption": "নোটের শিরোনাম (ফাইলের নাম)",
  "recipe.hint.titleTarget":
    "প্রতিটি অনুলিপির ফাইলের নাম পরিবর্তন করে, এর বিষয়বস্তু নয়।",
  "recipe.hint.findingProperties": "টেক্সট প্রপার্টি খোঁজা হচ্ছে…",
  "recipe.hint.propertyUnavailable": "“{property}” এই ফোল্ডারে উপলব্ধ নয়।",
  "recipe.hint.noPropertiesFound":
    "এই ফোল্ডারের নোটগুলোতে ফাঁকা নয় এমন কোনো টেক্সট প্রপার্টি পাওয়া যায়নি।",
  "recipe.hint.chooseInputForProperties":
    "এর টেক্সট প্রপার্টিগুলো দেখতে একটি ইনপুট ফোল্ডার বেছে নিন।",
  "recipe.hint.addLscToRun":
    "রেসিপি চালানোর জন্য কমপক্ষে একটি .lsc ফাইল যোগ করুন।",
  "recipe.moveChangeUp": "{path} (ধাপ {step}) উপরে সরান",
  "recipe.moveChangeDown": "{path} (ধাপ {step}) নিচে সরান",
  "recipe.removeChange": "{path} (ধাপ {step}) সরান",
  "recipe.rulesSkipped": " · {count}টি এড়ানো হয়েছে",
  "recipe.readingRules": "নিয়ম পড়া হচ্ছে…",
  "recipe.uncheckRuleHint":
    "এই ধাপের জন্য কোনো নিয়ম এড়িয়ে যেতে তার টিক চিহ্ন তুলে দিন।",
  "recipe.noNamedRules": "এই ফাইলে কোনো নামযুক্ত নিয়ম পাওয়া যায়নি।",
  "recipe.savedRulesMissing": "সংরক্ষিত নিয়মগুলো আর পাওয়া যাচ্ছে না: {rules}।",
  "recipe.clearMissingRules": "অনুপস্থিত নিয়মগুলো মুছে ফেলুন",
  "recipe.blocker.chooseInput": "একটি ইনপুট ফোল্ডার বেছে নিন।",
  "recipe.blocker.findingProperties": "প্রপার্টি খোঁজা হচ্ছে…",
  "recipe.blocker.couldNotReadProperties":
    "ইনপুট ফোল্ডার থেকে প্রপার্টিগুলো পড়া যায়নি।",
  "recipe.blocker.chooseProperty":
    "নোটের শিরোনাম বা একটি টেক্সট প্রপার্টি বেছে নিন।",
  "recipe.blocker.addChange": "একটি ধ্বনি-পরিবর্তন ফাইল যোগ করুন।",
  "recipe.blocker.chooseOutput": "একটি আউটপুট ফোল্ডার বেছে নিন।",
  "recipe.blocker.sameFolders":
    "ইনপুট ফোল্ডার থেকে ভিন্ন একটি আউটপুট ফোল্ডার বেছে নিন।",
  "recipe.status.running": "রেসিপি চলছে…",
  "recipe.status.waiting": "আগের রানের জন্য অপেক্ষা করা হচ্ছে…",
  "recipe.status.ready": "চালানোর জন্য প্রস্তুত।",
  "recipe.result.wroteOne": "1টি নোট লেখা হয়েছে।",
  "recipe.result.wroteMany": "{count}টি নোট লেখা হয়েছে।",
  "recipe.result.wroteOneWithSkipped":
    "1টি নোট লেখা হয়েছে · {skipped}টি এড়ানো হয়েছে।",
  "recipe.result.wroteManyWithSkipped":
    "{count}টি নোট লেখা হয়েছে · {skipped}টি এড়ানো হয়েছে।",
  "recipe.error.noLscFiles": "ভল্টে কোনো .lsc ফাইল পাওয়া যায়নি।",
  "recipe.error.lscNotFound": "এই ধ্বনি-পরিবর্তন ফাইলটি পাওয়া যায়নি।",
  "recipe.error.chooseFolders":
    "রেসিপি চালানোর আগে একটি ইনপুট এবং একটি আউটপুট ফোল্ডার বেছে নিন।",
  "recipe.error.chooseProperty":
    "রেসিপি চালানোর আগে নোটের শিরোনাম বা একটি টেক্সট ফ্রন্টম্যাটার প্রপার্টি বেছে নিন।",
  "recipe.error.addChange":
    "রেসিপি চালানোর আগে একটি ধ্বনি-পরিবর্তন ফাইল যোগ করুন।",
  "recipe.error.differentFolders":
    "রেসিপির ইনপুট এবং আউটপুট ফোল্ডার ভিন্ন হতে হবে।",
  "recipe.error.lscMissing": "ধ্বনি-পরিবর্তন ফাইল (.lsc) পাওয়া যায়নি।",
  "recipe.error.lexurgyResultCount":
    "Lexurgy {count}টি ইনপুটের প্রতিটির জন্য একটি করে টেক্সট ফলাফল ফেরত দেয়নি।",
  "recipe.error.inputFolderMissing": 'ইনপুট ফোল্ডার "{path}" বিদ্যমান নেই।',
  "recipe.error.invalidVaultPath": 'অবৈধ ভল্ট পাথ "{path}"।',
  "recipe.error.outputFolderOccupied":
    'আউটপুট ফোল্ডার পাথ "{path}" একটি ফাইল দ্বারা দখলকৃত।',
  "recipe.error.duplicateOutput":
    'একাধিক ইনপুট নোট "{path}" তৈরি করবে।',
  "recipe.error.outputNotOrdinaryFile":
    'আউটপুট পাথ "{path}" কোনো সাধারণ ফাইল নয়; রেসিপি এটি প্রতিস্থাপন করবে না।',
  "recipe.error.outputNotWritableNote":
    'আউটপুট পাথ "{path}" ইতিমধ্যেই বিদ্যমান, কিন্তু এটি লেখার যোগ্য Markdown নোট নয়।',
  "recipe.error.invalidTitleEmpty":
    "অবৈধ নোটের শিরোনাম {title}: এটি ফাঁকা বা কেবল হোয়াইটস্পেস রয়েছে।",
  "recipe.error.invalidTitleDot":
    "অবৈধ নোটের শিরোনাম {title}: এটি ডট (.) দিয়ে শুরু হয়েছে, যা Obsidian লুকানো হিসেবে গণ্য করে।",
  "recipe.error.invalidTitleIllegalChar":
    "অবৈধ নোটের শিরোনাম {title}: এতে ফাইলের নামে অননুমোদিত অক্ষর রয়েছে।",
  "recipe.error.invalidTitleReserved":
    "অবৈধ নোটের শিরোনাম {title}: এটি একটি সংরক্ষিত ডিভাইসের নাম।",
  "recipe.error.invalidTitleTooLong":
    "অবৈধ নোটের শিরোনাম {title}: ফাইলের নাম 255 বাইটের বেশি।",
  "recipe.error.yamlLocateFailed": "নির্বাচিত YAML মানটি খুঁজে পাওয়া যায়নি।",
  "recipe.error.yamlAnchorReferenced":
    "নির্বাচিত YAML মানটি একটি অ্যাঙ্কর, যা নোটের অন্য কোথাও ব্যবহৃত হয়েছে।",
  "recipe.error.yamlReplaceFailed":
    "নির্বাচিত YAML টেক্সট নিরাপদে প্রতিস্থাপন করা যায়নি।",
  "recipe.error.folderIsLink":
    'ফোল্ডার "{path}" একটি লিংক। এর পরিবর্তে এর মূল অবস্থান বেছে নিন।',
  "recipe.error.folderOccupied":
    'ফোল্ডার পাথ "{path}" একটি ফাইল দ্বারা দখলকৃত।',
  "recipe.error.folderNestedVault":
    'ফোল্ডার "{path}" অন্য একটি Obsidian ভল্টের অন্তর্গত।',
  "recipe.error.disabledRuleNotFound": 'নিষ্ক্রিয় নিয়ম "{name}" পাওয়া যায়নি।',
  "recipe.error.ambiguousRuleBody":
    'লাইন {line}-এ নিয়ম "{name}"-এর মূল অংশ শনাক্ত করা যায়নি।',
  "recipe.error.invalidJson": "অবৈধ রেসিপি JSON: {error}",
  "recipe.error.expectedObject": "অবৈধ রেসিপি: একটি JSON অবজেক্ট প্রত্যাশিত।",
  "recipe.error.invalidTarget":
    'অবৈধ রেসিপি: নির্ধারিত থাকলে target অবশ্যই "title" হতে হবে।',
  "recipe.error.invalidFolders":
    'অবৈধ রেসিপি: inputFolder এবং outputFolder অবশ্যই পাথ (ভল্ট রুটের জন্য "/") অথবা null হতে হবে।',
  "recipe.error.invalidProperty": "অবৈধ রেসিপি: property অবশ্যই টেক্সট হতে হবে।",
  "recipe.error.invalidChanges": "অবৈধ রেসিপি: changes অবশ্যই একটি অ্যারে হতে হবে।",
  "recipe.error.invalidChangeItem":
    "অবৈধ রেসিপি: পরিবর্তন {index}-এর জন্য একটি ফাইল পাথ এবং নিয়মের নামের একটি disabledRules অ্যারে প্রয়োজন।",

  // Starter vault / demo
  "demo.noticeDesktop":
    "Langscape স্টার্টার ভল্ট তৈরি হয়েছে। Demo.recipe খুলুন এবং “রেসিপি চালান” চাপুন।",
  "demo.noticeMobile":
    "Langscape স্টার্টার ভল্ট তৈরি হয়েছে। ফন্ট এবং সিনট্যাক্স ট্রি ডেমো নোটগুলো দেখুন।",
  "demo.tree.heading": "সিনট্যাক্স ট্রি",
  "demo.tree.intro": "একটি ট্রি তার নিজস্ব Markdown লাইনে থাকে:",
  "demo.tree.desktopTip":
    "নোড লেবেলের ভেতরে ফন্ট রেন্ডার হয়। যোগ করা ও মোছার নিয়ন্ত্রণের জন্য কোনো নোডের ওপর মাউস রাখুন, নাম বদলাতে লেবেলে ক্লিক করুন, সাবট্রি সরাতে নোড টেনে নিন, এবং ট্রি সারিবদ্ধ করতে উপরের ডানদিকের টগল ব্যবহার করুন।",
  "demo.tree.mobileTip":
    "নোড লেবেলের ভেতরে ফন্ট রেন্ডার হয়। রেন্ডার হওয়া ট্রি দেখতে রিডিং ভিউয়ে যান।",
  "demo.font.heading": "কাস্টম লিখন পদ্ধতি",
  "demo.font.intro1":
    "Langscape ভল্টের যেকোনো `.ttf`, `.otf`, `.woff`, বা `.woff2` ফাইল লোড করে এবং সেটিকে একটি CSS ফ্যামিলি দেয়।",
  "demo.font.intro2":
    "লাইভ প্রিভিউ বা রিডিং ভিউয়ে নিচের ইনলাইন সিনট্যাক্স ব্যবহার করুন:",
  "demo.font.rendersAs":
    "`{Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}` এভাবে প্রদর্শিত হয়: {Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}।",
  "demo.font.frontmatterIntro":
    "সম্পূর্ণ নোটের জন্য একটি ফন্ট নির্ধারণ করতে ফ্রন্টম্যাটার ব্যবহার করুন:",
  "demo.font.commandTip":
    "ভিজ্যুয়ালি ফন্ট বেছে নিতে **Langscape: {command}** কমান্ডটি ব্যবহার করে দেখুন।",
  "demo.readme.heading": "Langscape ডেমো",
  "demo.readme.intro":
    "এই ফোল্ডারটি **Langscape: {command}** কমান্ড দিয়ে তৈরি করা হয়েছে।",
  "demo.readme.recipeItem":
    "- `Recipes/Demo.recipe` — `word` প্রপার্টিতে Lexurgy পরিবর্তন প্রয়োগ করে।",
  "demo.readme.protoItem":
    "- `Words/Proto` — প্রতি প্রোটো-শব্দের জন্য একটি নোট, `word:` ফ্রন্টম্যাটারসহ।",
  "demo.readme.changesItem": "- `Changes/Demo.lsc` — Lexurgy ধ্বনি পরিবর্তন।",
  "demo.readme.fontFileItem":
    "- `Fonts/NotoSansGothic-Regular.ttf` — ফন্ট ডেমোতে ব্যবহৃত একটি OFL ফন্ট।",
  "demo.readme.fontDemoItem":
    "- `Notes/Font demo.md` — ইনলাইন `{nickname: text}` উদাহরণ।",
  "demo.readme.treeDemoItem":
    "- `Notes/Tree demo.md` — নোড লেবেলের ভেতরে ফন্টসহ একটি সিনট্যাক্স ট্রি।",
  "demo.readme.runTip":
    "রেসিপিটি খুলুন এবং **{runButton}** চাপুন। অনুলিপিগুলো `Words/Modern`-এ দেখা যাবে; প্রোটো নোটগুলো অক্ষত থাকবে।",
  "demo.readme.installTip":
    "অফিশিয়াল Lexurgy CLI আলাদাভাবে ইনস্টল করুন, তারপর এটিকে PATH-এ যোগ করুন বা Langscape সেটিংসে কনফিগার করুন।",
  "demo.proto.apaDesc":
    "ডেমো রেসিপিতে ব্যবহৃত একটি পুনর্গঠিত প্রোটো-রূপ।",
};
