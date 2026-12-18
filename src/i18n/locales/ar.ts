import type { TranslationCatalog } from "../types";

export const ar: TranslationCatalog = {
  // Common
  "common.cancel": "إلغاء",
  "common.ok": "موافق",
  "common.continue": "متابعة",
  "common.save": "حفظ",
  "common.delete": "حذف",
  "common.remove": "إزالة",
  "common.insert": "إدراج",
  "common.search": "بحث",
  "common.settings": "الإعدادات",
  "common.advanced": "متقدّم",
  "common.retry": "إعادة المحاولة",
  "common.back": "رجوع",
  "common.checking": "جارٍ التحقّق…",
  "common.notFound": "غير موجود",

  // Commands
  "commands.insertFontSpan": "إدراج نص بخط مخصّص",
  "commands.insertSyntaxTree": "إدراج شجرة نحوية",
  "commands.mergeTableCells": "دمج خلايا الجدول",
  "commands.splitTableCell": "تقسيم خلية الجدول المدمجة",
  "commands.rescanFonts": "إعادة فحص خطوط الخزنة",
  "commands.createStarterVault": "إنشاء خزنة بداية",
  "commands.openSettings": "فتح الإعدادات",
  "commands.createSoundChangeFile": "إنشاء ملف تغيّرات صوتية",
  "commands.createRecipe": "إنشاء وصفة",

  // Context menus
  "menus.syntaxTree": "شجرة نحوية",
  "menus.newLexurgyFile": "ملف Lexurgy جديد",
  "menus.newRecipe": "وصفة جديدة",
  "menus.mergeCells": "دمج الخلايا",
  "menus.splitCells": "تقسيم الخلايا",

  // Notices & desktop defaults
  "notices.openMarkdownForFont": "افتح ملاحظة Markdown لإدراج نص بخط مخصّص.",
  "notices.noFontsLoaded": "لا توجد خطوط محمّلة. أسقط ملف خط في أي مكان داخل الخزنة.",
  "notices.openMarkdownForTree": "افتح ملاحظة Markdown لإدراج شجرة نحوية.",
  "notices.loadedFontsOne": "حمّل Langscape خطًا واحدًا.",
  "notices.loadedFontsMany": "حمّل Langscape {count} من الخطوط.",
  "notices.createStarterVaultFailed": "تعذّر إنشاء خزنة البداية: {error}",
  "notices.createFileFailed": "تعذّر إنشاء ملف .{extension}: {error}",
  "desktop.defaultSoundChangeFileName": "التغيّرات الصوتية",
  "desktop.defaultRecipeFileName": "وصفة",

  // Settings
  "settings.fonts.heading": "الخطوط",
  "settings.fonts.vaultFontsName": "خطوط الخزنة",
  "settings.fonts.vaultFontsDesc":
    "تُكتشف الخطوط في أي مكان داخل الخزنة. عيّن اسمًا مختصرًا لاستخدام {nickname: text} في الملاحظات.",
  "settings.fonts.rescan": "إعادة الفحص",
  "settings.fonts.discoveredName": "الخطوط المكتشفة",
  "settings.fonts.loadedOne": "تم تحميل خط واحد.",
  "settings.fonts.loadedMany": "تم تحميل {count} من الخطوط.",
  "settings.fonts.empty":
    "لم يُعثر على أي خطوط. أسقط ملف .ttf/.otf/.woff/.woff2 في أي مكان داخل الخزنة، ثم اضغط «إعادة الفحص».",
  "settings.fonts.sourceVault": "الخزنة",
  "settings.fonts.sourceWeb": "الويب",
  "settings.fonts.loadError": "تعذّر تحميل الخط: {error}",
  "settings.fonts.setNicknameAria": "تعيين اسم مختصر للخط",
  "settings.fonts.moreOptionsAria": "خيارات إضافية لـ {name}",
  "settings.fonts.disableHeaderBold": "تعطيل الخط العريض في العناوين",
  "settings.fonts.deleteFontAria": "حذف الخط",
  "settings.fonts.removeFontAria": "إزالة الخط",
  "settings.fonts.nicknameModalTitle": "الاسم المختصر للخط",
  "settings.fonts.nicknameModalDesc":
    "رمز قصير لـ {nickname: text}. استخدم حروفًا أو أرقامًا أو شرطات سفلية أو شرطات عادية؛ اتركه فارغًا لاستخدام اسم الخط.",
  "settings.fonts.nicknameInvalid":
    "لا يمكن أن تحتوي الأسماء المختصرة إلا على حروف وأرقام وشرطات سفلية وشرطات عادية.",
  "settings.fonts.nicknameInUse": "هذا الاسم المختصر للخط قيد الاستخدام بالفعل.",
  "settings.fonts.deleteConfirmTitle": "حذف «{name}»؟",
  "settings.fonts.removeConfirmTitle": "إزالة «{name}»؟",
  "settings.fonts.deleteConfirmBody": "سيؤدي هذا إلى نقل «{path}» إلى سلة المهملات.",
  "settings.fonts.removeConfirmBody": "سيؤدي هذا إلى إزالة مدخل الخط من إعدادات Langscape.",
  "settings.fonts.deletedNotice": "تم حذف «{name}».",
  "settings.fonts.removedNotice": "تمت إزالة «{name}».",
  "settings.fonts.deleteFailedNotice": "تعذّر حذف الخط: {error}",
  "settings.lexurgy.heading": "Lexurgy",
  "settings.lexurgy.statusName": "حالة Lexurgy",
  "settings.lexurgy.openReleases": "فتح إصدارات Lexurgy الرسمية",
  "settings.lexurgy.testButton": "اختبار",
  "settings.lexurgy.testSuccess": "يعمل Lexurgy بنجاح ({version}).",
  "settings.lexurgy.testFailed": "فشل اختبار Lexurgy: {error}",
  "settings.lexurgy.javaPathName": "مسار Java",
  "settings.lexurgy.javaPathDesc": "تركه فارغًا يستخدم JAVA_HOME أو java في PATH.",
  "settings.lexurgy.lexurgyPathName": "مسار Lexurgy",
  "settings.lexurgy.lexurgyPathDesc": "مجلد التثبيت أو سكربت bin أو ملف .jar.",
  "settings.lexurgy.thirdPartyName": "إشعار الطرف الثالث",
  "settings.lexurgy.thirdPartyDesc":
    "Lexurgy برنامج مستقل برخصة GPL-3.0 وليس مدمجًا مع Langscape.",
  "settings.lexurgy.desktopOnly":
    "لا يتوفر Lexurgy ووصفات التغيّرات الصوتية إلا على سطح المكتب.",
  "settings.lexurgy.getJava": "الحصول على Java",

  // Fonts
  "fonts.picker.title": "إدراج نص بخط مخصّص",
  "fonts.picker.desc":
    "اختر خطًا من خزنتك. يعمل الترميز المُدرَج في المعاينة الحية وعرض القراءة وملفات HTML المُصدَّرة.",
  "fonts.picker.filterPlaceholder": "تصفية الخطوط…",
  "fonts.picker.noMatches": "لا توجد خطوط تطابق هذا البحث.",
  "fonts.picker.empty":
    "لم يُعثر على خطوط بعد. أسقط ملف .ttf/.otf/.woff/.woff2 في أي مكان داخل الخزنة.",
  "fonts.picker.vaultFont": "خط من الخزنة",
  "fonts.picker.webFont": "خط ويب",
  "fonts.render.editPlaceholderTitle": "تحرير نص {name}",
  "fonts.render.typeToPreview": "اكتب للمعاينة…",
  "fonts.manager.fileNotFound": "لم يُعثر على ملف الخط المخصّص: {path}",
  "fonts.manager.couldNotRead": "تعذّرت قراءة {path}: {error}",
  "fonts.manager.sourceUnreadable": "تعذّرت قراءة مصدر الخط.",
  "fonts.manager.unknownError": "خطأ غير معروف في الخط",

  // Path picker
  "pathPicker.noMatches": "لا توجد نتائج مطابقة",
  "pathPicker.create": "إنشاء «{path}»",

  // Syntax trees
  "tree.addChildNode": "إضافة عقدة فرعية",
  "tree.addSubtext": "إضافة نص فرعي",
  "tree.editSubtext": "تحرير النص الفرعي",
  "tree.addNodeSubtextAria": "إضافة نص فرعي للعقدة",
  "tree.editNodeSubtextAria": "تحرير النص الفرعي للعقدة",
  "tree.subtextPlaceholder": "سمة",
  "tree.deleteNode": "حذف العقدة",
  "tree.deleteTree": "حذف الشجرة",
  "tree.alignLeft": "محاذاة الشجرة لليسار",
  "tree.alignCenter": "توسيط الشجرة",
  "tree.confirmDeleteTitle": "حذف الشجرة الفرعية؟",
  "tree.thisNode": "هذه العقدة",
  "tree.confirmDeleteBodyOne": "حذف «{label}» وعقدتها التابعة الواحدة؟",
  "tree.confirmDeleteBodyMany": "حذف «{label}» و{count} من العقد التابعة لها؟",
  "tree.drag.hint": "أسقط على تسمية أو علامة جانبية",
  "tree.drag.child": "إضافة كآخر عقدة فرعية",
  "tree.drag.before": "إدراج قبل",
  "tree.drag.after": "إدراج بعد",

  // Tables
  "table.error.cursorNotInTable": "ضع المؤشّر داخل جدول Markdown أولًا.",
  "table.error.selectionOutsideTable": "يجب أن يبقى التحديد داخل جدول Markdown واحد.",
  "table.error.selectAtLeastTwo": "حدّد خليّتَين على الأقل لدمجهما.",
  "table.error.notMerged": "هذه الخلية غير مدمجة.",
  "table.error.noCellLeft": "لا توجد خلية على اليسار.",
  "table.error.noCellRight": "لا توجد خلية على اليمين.",
  "table.error.noCellUp": "لا توجد خلية في الأعلى.",
  "table.error.noCellDown": "لا توجد خلية في الأسفل.",

  // Sound changes & test bench
  "soundchange.viewTitle": "التغيّرات الصوتية",
  "soundchange.notChecked": "لم يُفحص بعد",
  "soundchange.resizerAria": "تغيير حجم منصة الاختبار",
  "soundchange.resizerTitle": "اسحب لتغيير حجم منصة الاختبار · انقر نقرًا مزدوجًا لإعادة التعيين",
  "soundchange.compiles": "صالح للتجميع",
  "soundchange.validLexurgy": "ملف Lexurgy صالح",
  "soundchange.errorStatus": "خطأ",
  "soundchange.errorStatusLine": "خطأ · السطر {line}",
  "soundchange.invalidFile": "ملف Lexurgy غير صالح",
  "soundchange.lineLabel": "السطر {line}",
  "soundchange.lineError": "السطر {line}: {message}",
  "soundchange.clickToJumpError": "انقر للانتقال إلى الخطأ",
  "soundchange.testBench": "منصة الاختبار",
  "soundchange.runAria": "تطبيق التغيّرات الصوتية على كلمات الاختبار",
  "soundchange.run": "تشغيل",
  "soundchange.running": "جارٍ التشغيل…",
  "soundchange.docsAria": "فتح توثيق Lexurgy",
  "soundchange.docs": "التوثيق",
  "soundchange.openDocsFailed": "تعذّر فتح تبويب توثيق Lexurgy.",
  "soundchange.words": "الكلمات",
  "soundchange.fromRule": "من القاعدة",
  "soundchange.allRules": "جميع القواعد",
  "soundchange.stopBefore": "التوقّف قبل",
  "soundchange.endOfFile": "نهاية الملف",
  "soundchange.traceAppliedRules": "تتبّع القواعد المطبّقة",
  "soundchange.checkingLexurgy": "جارٍ التحقّق من Lexurgy…",
  "soundchange.lexurgyReady": "Lexurgy جاهز",
  "soundchange.lexurgyReadyVersion": "Lexurgy جاهز · {version}",
  "soundchange.lexurgyNotFound": "لم يُعثر على Lexurgy",
  "soundchange.lexurgyUnavailable": "Lexurgy غير متاح",
  "soundchange.enterWordError": "أدخل كلمة واحدة على الأقل للاختبار.",
  "soundchange.tooManyWordsError":
    "عدد الكلمات كبير جدًا ({count})؛ تقتصر منصة الاختبار على {max} كلمة.",
  "soundchange.emptyFileError": "ملف التغيّرات الصوتية فارغ.",
  "soundchange.lexurgyRequired": "يتطلّب Lexurgy",
  "soundchange.whatIsLexurgy": "ما هو Lexurgy؟",
  "soundchange.tableInput": "المدخل",
  "soundchange.tableOutput": "المخرج",
  "soundchange.tableTrace": "التتبّع",
  "soundchange.showTraceForAria": "عرض التتبّع للكلمة {word}",
  "soundchange.noTraceCollected":
    "لم يُجمَع أي تتبّع لهذا التشغيل. شغّل مجددًا مع تفعيل «تتبّع القواعد المطبّقة».",
  "soundchange.noRulesChanged": "لم تغيّر أي قاعدة الكلمات المحدّدة.",
  "soundchange.scrollTraceLeft": "تمرير التتبّع لليسار",
  "soundchange.scrollTraceRight": "تمرير التتبّع لليمين",
  "soundchange.traceTableAria": "جدول التتبّع؛ مرّر أفقيًا لرؤية المزيد من الكلمات",
  "soundchange.traceTableTitle": "مرّر أفقيًا لرؤية المزيد من الكلمات",
  "soundchange.tableIteration": "التكرار",

  // Lexurgy docs & environment
  "lexurgy.setupHint":
    "نزّل أداة سطر أوامر Lexurgy الرسمية وفكّ ضغطها بنفسك، ثم عيّن مسار Lexurgy في إعدادات Langscape أو أضف lexurgy إلى PATH.",
  "lexurgy.docs.title": "توثيق Lexurgy",
  "lexurgy.docs.contents": "المحتويات",
  "lexurgy.docs.jumpToSection": "الانتقال إلى قسم",
  "lexurgy.docs.viewOnline": "عرض عبر الإنترنت",
  "lexurgy.docs.loading": "جارٍ تحميل توثيق Lexurgy…",
  "lexurgy.docs.loadFailed":
    "تعذّر تحميل توثيق Lexurgy. تحقّق من اتصالك أو أعد المحاولة أو استخدم «عرض عبر الإنترنت».",
  "lexurgy.docs.inputWords": "كلمات الإدخال",
  "lexurgy.docs.examplesUnavailable": "الأمثلة غير متاحة في هذا التبويب. ",
  "lexurgy.docs.viewInteractiveOnline": "اعرض الأمثلة التفاعلية عبر الإنترنت",
  "lexurgy.docs.noArticle": "لم يُرجع الدليل الرسمي أي مقال.",
  "lexurgy.error.desktopOnly": "لا يتوفر Lexurgy إلا على سطح المكتب.",
  "lexurgy.error.javaNotFound":
    "لم يُعثر على Java. يوصي Lexurgy بإصدار Java 17 أو أحدث. ثبّت بيئة JRE ثم عيّن مسارها في إعدادات Langscape (أو أضف java إلى PATH).",
  "lexurgy.error.configuredPathUnusable": "مسار Lexurgy المُعدّ غير قابل للاستخدام: {path}",
  "lexurgy.error.notFound":
    "لم يُعثر على Lexurgy. نزّل أداة سطر الأوامر الرسمية وفكّ ضغطها بشكل مستقل، أو وجّه Langscape إلى تثبيت قائم من الإعدادات.",
  "lexurgy.error.notInstalled": "Lexurgy غير مثبّت.",
  "lexurgy.error.notInstalledHint":
    "Lexurgy غير مثبّت. نزّله بشكل مستقل، ثم اضبط مساره في إعدادات Langscape.",
  "lexurgy.error.serverStopped": "توقّف خادم Lexurgy.",
  "lexurgy.error.startTimeout":
    "لم يبدأ Lexurgy خلال {seconds} ثانية. تحقّق من مسارَي Java وLexurgy في إعدادات Langscape.",
  "lexurgy.error.responseTimeout":
    "استغرق Lexurgy أكثر من {seconds} ثانية للاستجابة. أُعيد تشغيل العملية.",
  "lexurgy.error.unexpectedApplyResponse":
    "أرجع Lexurgy استجابة غير متوقّعة لطلب التطبيق.",
  "lexurgy.error.writeFailed": "تعذّرت الكتابة إلى Lexurgy: {error}",
  "lexurgy.error.exitedUnexpectedly":
    "انتهت عملية Lexurgy على نحو غير متوقّع ({reason}). تحقّق من تثبيت Java وLexurgy بشكل صحيح.",
  "lexurgy.error.unknownReason": "غير معروف",
  "lexurgy.error.commandNotFound":
    "تعذّر العثور على «{command}». ثبّت Lexurgy أو عيّن مسارَي Java وLexurgy في الإعدادات.",
  "lexurgy.error.couldNotStart": "تعذّر بدء تشغيل Lexurgy ({command}): {error}",
  "lexurgy.error.unknownProtocolError": "خطأ غير معروف في Lexurgy",
  "lexurgy.install.onPath": "Lexurgy في PATH ({path})",
  "lexurgy.install.existing": "تثبيت Lexurgy قائم",
  "lexurgy.install.existingVersion": "تثبيت Lexurgy قائم {version}",
  "lexurgy.install.jar": "ملف Lexurgy jar ({path})",
  "lexurgy.install.executable": "ملف Lexurgy التنفيذي ({path})",

  // Recipes
  "recipe.title": "وصفة تغيّرات صوتية",
  "recipe.subtitle":
    "طبّق مجموعة مرتّبة من التغيّرات الصوتية على خاصية في ملاحظات كلماتك.",
  "recipe.settingsAria": "إعدادات الوصفة",
  "recipe.section.inputTitle": "الإدخال",
  "recipe.section.inputHint":
    "اختر مجلدًا، ثم حوّل عناوين الملاحظات أو خاصية نصية.",
  "recipe.inputFolder": "مجلد الإدخال",
  "recipe.chooseInputFolder": "اختيار مجلد الإدخال",
  "recipe.property": "الخاصية",
  "recipe.section.changesTitle": "التغيّرات الصوتية",
  "recipe.section.changesHint":
    "تُشغَّل الملفات من الأعلى إلى الأسفل. يمكن لكل خطوة تخطّي قواعد فردية.",
  "recipe.addSoundChangesButton": "إضافة تغيّرات صوتية…",
  "recipe.addSoundChangesTitle": "إضافة تغيّرات صوتية",
  "recipe.section.outputTitle": "الإخراج",
  "recipe.section.outputHint":
    "يكتب نسخًا من الملاحظات المطابقة في مجلد منفصل. يستبدل كل تشغيل ملاحظات الإخراج ذات أسماء الملفات نفسها.",
  "recipe.outputFolder": "مجلد الإخراج",
  "recipe.chooseOutputFolder": "اختيار مجلد الإخراج",
  "recipe.runButton": "تشغيل الوصفة",
  "recipe.recovery.title": "تعذّرت قراءة هذه الوصفة",
  "recipe.recovery.desc":
    "تستخدم ملفات الوصفات صيغة JSON لا YAML. صحّح المصدر أدناه أو امسحه للبدء من جديد. لن يُحفظ أي شيء حتى تطبّق مصدرًا قابلًا للقراءة.",
  "recipe.recovery.sourceAria": "مصدر الوصفة",
  "recipe.recovery.applySource": "تطبيق المصدر",
  "recipe.vaultRoot": "جذر الخزنة (/)",
  "recipe.chooseFolder": "اختيار مجلد…",
  "recipe.folderAriaValue": "{label}: {path}",
  "recipe.searchFoldersOrNew": "ابحث في المجلدات أو اكتب مسارًا جديدًا…",
  "recipe.searchFolders": "البحث في المجلدات…",
  "recipe.searchLscFiles": "البحث في ملفات .lsc…",
  "recipe.choosePropertyOption": "اختر العنوان أو خاصية…",
  "recipe.noteTitleOption": "عنوان الملاحظة (اسم الملف)",
  "recipe.hint.titleTarget": "يغيّر اسم الملف لكل نسخة، وليس محتواها.",
  "recipe.hint.findingProperties": "جارٍ البحث عن الخصائص النصية…",
  "recipe.hint.propertyUnavailable": "الخاصية «{property}» غير متوفرة في هذا المجلد.",
  "recipe.hint.noPropertiesFound":
    "لم يُعثر على خصائص نصية غير فارغة في ملاحظات هذا المجلد.",
  "recipe.hint.chooseInputForProperties":
    "اختر مجلد إدخال لعرض خصائصه النصية.",
  "recipe.hint.addLscToRun": "أضف ملف .lsc واحدًا على الأقل لتشغيل الوصفة.",
  "recipe.moveChangeUp": "نقل {path} (الخطوة {step}) لأعلى",
  "recipe.moveChangeDown": "نقل {path} (الخطوة {step}) لأسفل",
  "recipe.removeChange": "إزالة {path} (الخطوة {step})",
  "recipe.rulesSkipped": " · تم تخطّي {count}",
  "recipe.readingRules": "جارٍ قراءة القواعد…",
  "recipe.uncheckRuleHint": "ألغِ تحديد قاعدة لتخطّيها في هذه الخطوة.",
  "recipe.noNamedRules": "لم يُعثر على قواعد مسمّاة في هذا الملف.",
  "recipe.savedRulesMissing": "لم تعد القواعد المحفوظة موجودة: {rules}.",
  "recipe.clearMissingRules": "مسح القواعد المفقودة",
  "recipe.blocker.chooseInput": "اختر مجلد إدخال.",
  "recipe.blocker.findingProperties": "جارٍ البحث عن الخصائص…",
  "recipe.blocker.couldNotReadProperties":
    "تعذّرت قراءة الخصائص من مجلد الإدخال.",
  "recipe.blocker.chooseProperty": "اختر عنوان الملاحظة أو خاصية نصية.",
  "recipe.blocker.addChange": "أضف ملف تغيّرات صوتية.",
  "recipe.blocker.chooseOutput": "اختر مجلد إخراج.",
  "recipe.blocker.sameFolders":
    "اختر مجلد إخراج مختلفًا عن مجلد الإدخال.",
  "recipe.status.running": "جارٍ تشغيل الوصفة…",
  "recipe.status.waiting": "بانتظار انتهاء التشغيل السابق…",
  "recipe.status.ready": "جاهز للتشغيل.",
  "recipe.result.wroteOne": "تمت كتابة ملاحظة واحدة.",
  "recipe.result.wroteMany": "تمت كتابة {count} من الملاحظات.",
  "recipe.result.wroteOneWithSkipped": "تمت كتابة ملاحظة واحدة · تم تخطّي {skipped}.",
  "recipe.result.wroteManyWithSkipped": "تمت كتابة {count} من الملاحظات · تم تخطّي {skipped}.",
  "recipe.error.noLscFiles": "لم يُعثر على ملفات .lsc في الخزنة.",
  "recipe.error.lscNotFound": "تعذّر العثور على ملف التغيّرات الصوتية هذا.",
  "recipe.error.chooseFolders":
    "اختر مجلد إدخال ومجلد إخراج قبل تشغيل الوصفة.",
  "recipe.error.chooseProperty":
    "اختر عنوان الملاحظة أو خاصية بيانات وصفية نصية قبل تشغيل الوصفة.",
  "recipe.error.addChange": "أضف ملف تغيّرات صوتية قبل تشغيل الوصفة.",
  "recipe.error.differentFolders":
    "يجب أن يكون مجلد الإدخال ومجلد الإخراج في الوصفة مختلفَين.",
  "recipe.error.lscMissing": "لم يُعثر على ملف التغيّرات الصوتية (.lsc).",
  "recipe.error.lexurgyResultCount":
    "لم يُرجع Lexurgy نتيجة نصية واحدة لكل مدخل من المدخلات البالغ عددها {count}.",
  "recipe.error.inputFolderMissing": "مجلد الإدخال «{path}» غير موجود.",
  "recipe.error.invalidVaultPath": "مسار الخزنة «{path}» غير صالح.",
  "recipe.error.outputFolderOccupied": "مسار مجلد الإخراج «{path}» يشغله ملف.",
  "recipe.error.duplicateOutput": "ستنشئ أكثر من ملاحظة إدخال واحدة المسار «{path}».",
  "recipe.error.outputNotOrdinaryFile":
    "مسار الإخراج «{path}» ليس ملفًا عاديًا؛ لن تستبدله الوصفة.",
  "recipe.error.outputNotWritableNote":
    "مسار الإخراج «{path}» موجود بالفعل ولكنه ليس ملاحظة Markdown قابلة للكتابة.",
  "recipe.error.invalidTitleEmpty":
    "عنوان الملاحظة غير صالح {title}: فارغ أو يحتوي على مسافات فقط.",
  "recipe.error.invalidTitleDot":
    "عنوان الملاحظة غير صالح {title}: يبدأ بنقطة، وهو ما يعدّه Obsidian مخفيًا.",
  "recipe.error.invalidTitleIllegalChar":
    "عنوان الملاحظة غير صالح {title}: يحتوي على حرف غير مسموح به في أسماء الملفات.",
  "recipe.error.invalidTitleReserved":
    "عنوان الملاحظة غير صالح {title}: اسم جهاز محجوز.",
  "recipe.error.invalidTitleTooLong":
    "عنوان الملاحظة غير صالح {title}: يتجاوز اسم الملف 255 بايت.",
  "recipe.error.yamlLocateFailed": "تعذّر تحديد موقع قيمة YAML المحدّدة.",
  "recipe.error.yamlAnchorReferenced":
    "قيمة YAML المحدّدة هي مرساة مُستخدمة في موضع آخر من الملاحظة.",
  "recipe.error.yamlReplaceFailed": "تعذّر استبدال نص YAML المحدّد بأمان.",
  "recipe.error.folderIsLink":
    "المجلد «{path}» هو رابط. اختر موقعه الأصلي بدلًا من ذلك.",
  "recipe.error.folderOccupied": "مسار المجلد «{path}» يشغله ملف.",
  "recipe.error.folderNestedVault":
    "المجلد «{path}» ينتمي إلى خزنة Obsidian أخرى.",
  "recipe.error.disabledRuleNotFound": "لم يُعثر على القاعدة المعطّلة «{name}».",
  "recipe.error.ambiguousRuleBody":
    "تعذّر تحديد متن القاعدة «{name}» في السطر {line}.",
  "recipe.error.invalidJson": "صيغة JSON في الوصفة غير صالحة: {error}",
  "recipe.error.expectedObject": "وصفة غير صالحة: يُتوقّع كائن JSON.",
  "recipe.error.invalidTarget": 'وصفة غير صالحة: يجب أن تكون قيمة target هي "title" عند تعيينها.',
  "recipe.error.invalidFolders":
    'وصفة غير صالحة: يجب أن يكون inputFolder وoutputFolder مسارَين ("/" لجذر الخزنة) أو null.',
  "recipe.error.invalidProperty": "وصفة غير صالحة: يجب أن تكون قيمة property نصًا.",
  "recipe.error.invalidChanges": "وصفة غير صالحة: يجب أن تكون قيمة changes مصفوفة.",
  "recipe.error.invalidChangeItem":
    "وصفة غير صالحة: يحتاج التغيير {index} إلى مسار ملف ومصفوفة disabledRules بأسماء القواعد.",

  // Starter vault / demo
  "demo.noticeDesktop":
    "تم إنشاء خزنة بداية Langscape. افتح Demo.recipe واضغط «تشغيل الوصفة».",
  "demo.noticeMobile":
    "تم إنشاء خزنة بداية Langscape. جرّب ملاحظتَي عرض الخطوط والأشجار النحوية.",
  "demo.tree.heading": "الأشجار النحوية",
  "demo.tree.intro": "تُكتب الشجرة في سطر Markdown مستقل:",
  "demo.tree.desktopTip":
    "تُعرَض الخطوط داخل تسميات العقد. مرّر المؤشّر فوق عقدة لإظهار أدوات الإضافة والحذف، وانقر على تسمية لإعادة تسميتها، واسحب عقدة لنقل شجرتها الفرعية، واستخدم مفتاح التبديل أعلى اليمين لمحاذاة الشجرة.",
  "demo.tree.mobileTip":
    "تُعرَض الخطوط داخل تسميات العقد. بدّل إلى عرض القراءة لرؤية الشجرة المعروضة.",
  "demo.font.heading": "أنظمة كتابة مخصّصة",
  "demo.font.intro1":
    "يحمّل Langscape أي ملف `.ttf` أو `.otf` أو `.woff` أو `.woff2` في الخزنة ويمنحه عائلة CSS.",
  "demo.font.intro2": "استخدم الصياغة المضمّنة أدناه في المعاينة الحية أو عرض القراءة:",
  "demo.font.rendersAs":
    "`{Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}` يُعرَض كـ {Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}.",
  "demo.font.frontmatterIntro": "لتعيين خط لملاحظة كاملة، استخدم البيانات الوصفية:",
  "demo.font.commandTip":
    "جرّب الأمر **Langscape: {command}** لاختيار خط بصريًا.",
  "demo.readme.heading": "عرض Langscape التوضيحي",
  "demo.readme.intro":
    "أُنشئ هذا المجلد عبر الأمر **Langscape: {command}**.",
  "demo.readme.recipeItem":
    "- `Recipes/Demo.recipe` — يطبّق تغيّرات Lexurgy على الخاصية `word`.",
  "demo.readme.protoItem":
    "- `Words/Proto` — ملاحظة واحدة لكل كلمة أصلية، مع بيانات وصفية `word:`.",
  "demo.readme.changesItem": "- `Changes/Demo.lsc` — تغيّرات Lexurgy الصوتية.",
  "demo.readme.fontFileItem":
    "- `Fonts/NotoSansGothic-Regular.ttf` — خط برخصة OFL مستخدم في عرض الخطوط.",
  "demo.readme.fontDemoItem":
    "- `Notes/Font demo.md` — أمثلة مضمّنة لصياغة `{nickname: text}`.",
  "demo.readme.treeDemoItem":
    "- `Notes/Tree demo.md` — شجرة نحوية تحتوي على خط داخل تسمية عقدة.",
  "demo.readme.runTip":
    "افتح الوصفة واضغط **{runButton}**. ستظهر النسخ في `Words/Modern`؛ بينما تبقى ملاحظات الكلمات الأصلية دون تغيير.",
  "demo.readme.installTip":
    "ثبّت أداة سطر أوامر Lexurgy الرسمية بشكل مستقل، ثم أضفها إلى PATH أو اضبطها في إعدادات Langscape.",
  "demo.proto.apaDesc": "صيغة أصلية مُعاد بناؤها تُستخدم في الوصفة التوضيحية.",
};
