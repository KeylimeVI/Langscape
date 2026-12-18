import type { TranslationCatalog } from "../types";

export const fa: TranslationCatalog = {
  // Common
  "common.cancel": "لغو",
  "common.ok": "تأیید",
  "common.continue": "ادامه",
  "common.save": "ذخیره",
  "common.delete": "حذف",
  "common.remove": "برداشتن",
  "common.insert": "درج",
  "common.search": "جستجو",
  "common.settings": "تنظیمات",
  "common.advanced": "پیشرفته",
  "common.retry": "تلاش مجدد",
  "common.back": "بازگشت",
  "common.checking": "در حال بررسی…",
  "common.notFound": "یافت نشد",

  // Commands
  "commands.insertFontSpan": "درج متن با فونت سفارشی",
  "commands.insertSyntaxTree": "درج درخت نحوی",
  "commands.mergeTableCells": "ادغام سلول‌های جدول",
  "commands.splitTableCell": "تفکیک سلول ادغام‌شدهٔ جدول",
  "commands.rescanFonts": "اسکن مجدد فونت‌های خزانه",
  "commands.createStarterVault": "ایجاد خزانهٔ آغازین",
  "commands.openSettings": "باز کردن تنظیمات",
  "commands.createSoundChangeFile": "ایجاد فایل تغییرات آوایی",
  "commands.createRecipe": "ایجاد دستورالعمل",

  // Context menus
  "menus.syntaxTree": "درخت نحوی",
  "menus.newLexurgyFile": "فایل Lexurgy جدید",
  "menus.newRecipe": "دستورالعمل جدید",
  "menus.mergeCells": "ادغام سلول‌ها",
  "menus.splitCells": "تفکیک سلول‌ها",

  // Notices & desktop defaults
  "notices.openMarkdownForFont": "برای درج متن با فونت سفارشی، یک یادداشت Markdown باز کنید.",
  "notices.noFontsLoaded": "هیچ فونتی بارگذاری نشده است. یک فایل فونت را در هر کجای خزانه قرار دهید.",
  "notices.openMarkdownForTree": "برای درج درخت نحوی، یک یادداشت Markdown باز کنید.",
  "notices.loadedFontsOne": "Langscape تعداد 1 فونت بارگذاری کرد.",
  "notices.loadedFontsMany": "Langscape تعداد {count} فونت بارگذاری کرد.",
  "notices.createStarterVaultFailed": "ایجاد خزانهٔ آغازین ممکن نشد: {error}",
  "notices.createFileFailed": "ایجاد فایل .{extension} ممکن نشد: {error}",
  "desktop.defaultSoundChangeFileName": "تغییرات آوایی",
  "desktop.defaultRecipeFileName": "دستورالعمل",

  // Settings
  "settings.fonts.heading": "فونت‌ها",
  "settings.fonts.vaultFontsName": "فونت‌های خزانه",
  "settings.fonts.vaultFontsDesc":
    "فونت‌ها در سراسر خزانه شناسایی می‌شوند. یک نام کوتاه تنظیم کنید تا از {nickname: text} در یادداشت‌ها استفاده کنید.",
  "settings.fonts.rescan": "اسکن مجدد",
  "settings.fonts.discoveredName": "فونت‌های شناسایی‌شده",
  "settings.fonts.loadedOne": "1 فونت بارگذاری شد.",
  "settings.fonts.loadedMany": "{count} فونت بارگذاری شد.",
  "settings.fonts.empty":
    "هیچ فونتی یافت نشد. یک فایل .ttf/.otf/.woff/.woff2 را در هر کجای خزانه قرار دهید، سپس «اسکن مجدد» را بزنید.",
  "settings.fonts.sourceVault": "خزانه",
  "settings.fonts.sourceWeb": "وب",
  "settings.fonts.loadError": "بارگذاری فونت ممکن نشد: {error}",
  "settings.fonts.setNicknameAria": "تنظیم نام کوتاه فونت",
  "settings.fonts.moreOptionsAria": "گزینه‌های بیشتر برای {name}",
  "settings.fonts.disableHeaderBold": "غیرفعال کردن پررنگ در عنوان‌ها",
  "settings.fonts.deleteFontAria": "حذف فونت",
  "settings.fonts.removeFontAria": "برداشتن فونت",
  "settings.fonts.nicknameModalTitle": "نام کوتاه فونت",
  "settings.fonts.nicknameModalDesc":
    "کدی کوتاه برای {nickname: text}. از حروف، ارقام، خط زیر یا خط تیره استفاده کنید؛ برای استفاده از نام فونت، خالی بگذارید.",
  "settings.fonts.nicknameInvalid":
    "نام‌های کوتاه فقط می‌توانند شامل حروف، ارقام، خط زیر و خط تیره باشند.",
  "settings.fonts.nicknameInUse": "این نام کوتاه فونت هم‌اکنون در حال استفاده است.",
  "settings.fonts.deleteConfirmTitle": "حذف «{name}»؟",
  "settings.fonts.removeConfirmTitle": "برداشتن «{name}»؟",
  "settings.fonts.deleteConfirmBody": "این کار «{path}» را به سطل زباله منتقل می‌کند.",
  "settings.fonts.removeConfirmBody": "این کار ورودی فونت را از تنظیمات Langscape حذف می‌کند.",
  "settings.fonts.deletedNotice": "«{name}» حذف شد.",
  "settings.fonts.removedNotice": "«{name}» برداشته شد.",
  "settings.fonts.deleteFailedNotice": "حذف فونت ممکن نشد: {error}",
  "settings.lexurgy.heading": "Lexurgy",
  "settings.lexurgy.statusName": "وضعیت Lexurgy",
  "settings.lexurgy.openReleases": "باز کردن نسخه‌های رسمی Lexurgy",
  "settings.lexurgy.testButton": "آزمون",
  "settings.lexurgy.testSuccess": "Lexurgy کار می‌کند ({version}).",
  "settings.lexurgy.testFailed": "آزمون Lexurgy ناموفق بود: {error}",
  "settings.lexurgy.javaPathName": "مسیر Java",
  "settings.lexurgy.javaPathDesc": "در صورت خالی بودن، از JAVA_HOME یا java در PATH استفاده می‌شود.",
  "settings.lexurgy.lexurgyPathName": "مسیر Lexurgy",
  "settings.lexurgy.lexurgyPathDesc": "پوشهٔ نصب، اسکریپت bin یا فایل .jar.",
  "settings.lexurgy.thirdPartyName": "اعلان شخص ثالث",
  "settings.lexurgy.thirdPartyDesc":
    "Lexurgy یک برنامهٔ مستقل با مجوز GPL-3.0 است و همراه با Langscape بسته‌بندی نشده است.",
  "settings.lexurgy.desktopOnly":
    "Lexurgy و دستورالعمل‌های تغییرات آوایی فقط در نسخهٔ دسکتاپ در دسترس هستند.",
  "settings.lexurgy.getJava": "دریافت Java",

  // Fonts
  "fonts.picker.title": "درج متن با فونت سفارشی",
  "fonts.picker.desc":
    "فونتی از خزانهٔ خود انتخاب کنید. نشانهٔ درج‌شده در پیش‌نمایش زنده، نمای خواندن و خروجی HTML کار می‌کند.",
  "fonts.picker.filterPlaceholder": "فیلتر کردن فونت‌ها…",
  "fonts.picker.noMatches": "هیچ فونتی با این جستجو مطابقت ندارد.",
  "fonts.picker.empty":
    "هنوز فونتی یافت نشده است. یک فایل .ttf/.otf/.woff/.woff2 را در هر کجای خزانه قرار دهید.",
  "fonts.picker.vaultFont": "فونت خزانه",
  "fonts.picker.webFont": "فونت وب",
  "fonts.render.editPlaceholderTitle": "ویرایش متن {name}",
  "fonts.render.typeToPreview": "برای پیش‌نمایش تایپ کنید…",
  "fonts.manager.fileNotFound": "فایل فونت سفارشی یافت نشد: {path}",
  "fonts.manager.couldNotRead": "خواندن {path} ممکن نشد: {error}",
  "fonts.manager.sourceUnreadable": "خواندن منبع فونت ممکن نشد.",
  "fonts.manager.unknownError": "خطای ناشناخته در فونت",

  // Path picker
  "pathPicker.noMatches": "موردی یافت نشد",
  "pathPicker.create": "ایجاد «{path}»",

  // Syntax trees
  "tree.addChildNode": "افزودن گره فرزند",
  "tree.addSubtext": "افزودن زیرمتن",
  "tree.editSubtext": "ویرایش زیرمتن",
  "tree.addNodeSubtextAria": "افزودن زیرمتن گره",
  "tree.editNodeSubtextAria": "ویرایش زیرمتن گره",
  "tree.subtextPlaceholder": "مشخصه",
  "tree.deleteNode": "حذف گره",
  "tree.deleteTree": "حذف درخت",
  "tree.alignLeft": "چپ‌چین کردن درخت",
  "tree.alignCenter": "وسط‌چین کردن درخت",
  "tree.confirmDeleteTitle": "حذف زیردرخت؟",
  "tree.thisNode": "این گره",
  "tree.confirmDeleteBodyOne": "«{label}» و 1 گره زیرشاخهٔ آن حذف شوند؟",
  "tree.confirmDeleteBodyMany": "«{label}» و {count} گره زیرشاخهٔ آن حذف شوند؟",
  "tree.drag.hint": "روی یک برچسب یا علامت کناری رها کنید",
  "tree.drag.child": "افزودن به‌عنوان آخرین فرزند",
  "tree.drag.before": "درج پیش از این",
  "tree.drag.after": "درج پس از این",

  // Tables
  "table.error.cursorNotInTable": "ابتدا مکان‌نما را درون یک جدول Markdown قرار دهید.",
  "table.error.selectionOutsideTable": "محدودهٔ انتخاب‌شده باید درون یک جدول Markdown باقی بماند.",
  "table.error.selectAtLeastTwo": "برای ادغام، دست‌کم دو سلول را انتخاب کنید.",
  "table.error.notMerged": "این سلول ادغام نشده است.",
  "table.error.noCellLeft": "سلولی در سمت چپ وجود ندارد.",
  "table.error.noCellRight": "سلولی در سمت راست وجود ندارد.",
  "table.error.noCellUp": "سلولی در بالا وجود ندارد.",
  "table.error.noCellDown": "سلولی در پایین وجود ندارد.",

  // Sound changes & test bench
  "soundchange.viewTitle": "تغییرات آوایی",
  "soundchange.notChecked": "بررسی نشده",
  "soundchange.resizerAria": "تغییر اندازهٔ محیط آزمون",
  "soundchange.resizerTitle": "برای تغییر اندازهٔ محیط آزمون بکشید · برای بازنشانی دو بار کلیک کنید",
  "soundchange.compiles": "کامپایل می‌شود",
  "soundchange.validLexurgy": "فایل Lexurgy معتبر",
  "soundchange.errorStatus": "خطا",
  "soundchange.errorStatusLine": "خطا · خط {line}",
  "soundchange.invalidFile": "فایل Lexurgy نامعتبر",
  "soundchange.lineLabel": "خط {line}",
  "soundchange.lineError": "خط {line}: {message}",
  "soundchange.clickToJumpError": "برای پرش به خطا کلیک کنید",
  "soundchange.testBench": "محیط آزمون",
  "soundchange.runAria": "اعمال تغییرات آوایی روی واژه‌های آزمون",
  "soundchange.run": "اجرا",
  "soundchange.running": "در حال اجرا…",
  "soundchange.docsAria": "باز کردن مستندات Lexurgy",
  "soundchange.docs": "مستندات",
  "soundchange.openDocsFailed": "باز کردن زبانهٔ مستندات Lexurgy ممکن نشد.",
  "soundchange.words": "واژه‌ها",
  "soundchange.fromRule": "از قاعده",
  "soundchange.allRules": "همهٔ قواعد",
  "soundchange.stopBefore": "توقف پیش از",
  "soundchange.endOfFile": "پایان فایل",
  "soundchange.traceAppliedRules": "ردیابی قواعد اعمال‌شده",
  "soundchange.checkingLexurgy": "در حال بررسی Lexurgy…",
  "soundchange.lexurgyReady": "Lexurgy آماده است",
  "soundchange.lexurgyReadyVersion": "Lexurgy آماده است · {version}",
  "soundchange.lexurgyNotFound": "Lexurgy یافت نشد",
  "soundchange.lexurgyUnavailable": "Lexurgy در دسترس نیست",
  "soundchange.enterWordError": "دست‌کم یک واژه برای آزمون وارد کنید.",
  "soundchange.tooManyWordsError":
    "تعداد واژه‌ها بیش از حد است ({count})؛ محیط آزمون به {max} واژه محدود است.",
  "soundchange.emptyFileError": "فایل تغییرات آوایی خالی است.",
  "soundchange.lexurgyRequired": "نیاز به Lexurgy است",
  "soundchange.whatIsLexurgy": "Lexurgy چیست؟",
  "soundchange.tableInput": "ورودی",
  "soundchange.tableOutput": "خروجی",
  "soundchange.tableTrace": "ردیابی",
  "soundchange.showTraceForAria": "نمایش ردیابی برای {word}",
  "soundchange.noTraceCollected":
    "در این اجرا ردیابی ثبت نشد. با فعال کردن «ردیابی قواعد اعمال‌شده» دوباره اجرا کنید.",
  "soundchange.noRulesChanged": "هیچ قاعده‌ای واژه‌های انتخاب‌شده را تغییر نداد.",
  "soundchange.scrollTraceLeft": "پیمایش ردیابی به چپ",
  "soundchange.scrollTraceRight": "پیمایش ردیابی به راست",
  "soundchange.traceTableAria": "جدول ردیابی؛ برای دیدن واژه‌های بیشتر به طرفین پیمایش کنید",
  "soundchange.traceTableTitle": "برای دیدن واژه‌های بیشتر به طرفین پیمایش کنید",
  "soundchange.tableIteration": "تکرار",

  // Lexurgy docs & environment
  "lexurgy.setupHint":
    "ابزار خط فرمان رسمی Lexurgy را خودتان دانلود و استخراج کنید، سپس مسیر Lexurgy را در تنظیمات Langscape تنظیم کنید یا lexurgy را به PATH بیفزایید.",
  "lexurgy.docs.title": "مستندات Lexurgy",
  "lexurgy.docs.contents": "فهرست مطالب",
  "lexurgy.docs.jumpToSection": "پرش به بخش",
  "lexurgy.docs.viewOnline": "مشاهدهٔ آنلاین",
  "lexurgy.docs.loading": "در حال بارگذاری مستندات Lexurgy…",
  "lexurgy.docs.loadFailed":
    "بارگذاری مستندات Lexurgy ممکن نشد. اتصال خود را بررسی کنید، دوباره تلاش کنید یا از «مشاهدهٔ آنلاین» استفاده کنید.",
  "lexurgy.docs.inputWords": "واژه‌های ورودی",
  "lexurgy.docs.examplesUnavailable": "مثال‌ها در این زبانه در دسترس نیستند. ",
  "lexurgy.docs.viewInteractiveOnline": "مشاهدهٔ مثال‌های تعاملی به‌صورت آنلاین",
  "lexurgy.docs.noArticle": "راهنمای رسمی مقاله‌ای برنگرداند.",
  "lexurgy.error.desktopOnly": "Lexurgy فقط در نسخهٔ دسکتاپ در دسترس است.",
  "lexurgy.error.javaNotFound":
    "Java یافت نشد. Lexurgy نسخهٔ Java 17 یا جدیدتر را توصیه می‌کند. یک JRE نصب کنید، سپس مسیر آن را در تنظیمات Langscape وارد کنید (یا java را به PATH بیفزایید).",
  "lexurgy.error.configuredPathUnusable": "مسیر پیکربندی‌شدهٔ Lexurgy قابل استفاده نیست: {path}",
  "lexurgy.error.notFound":
    "Lexurgy یافت نشد. ابزار خط فرمان رسمی را جداگانه دانلود و استخراج کنید، یا در تنظیمات، Langscape را به یک نصب موجود ارجاع دهید.",
  "lexurgy.error.notInstalled": "Lexurgy نصب نشده است.",
  "lexurgy.error.notInstalledHint":
    "Lexurgy نصب نشده است. آن را جداگانه دانلود کنید، سپس مسیرش را در تنظیمات Langscape پیکربندی کنید.",
  "lexurgy.error.serverStopped": "سرور Lexurgy متوقف شد.",
  "lexurgy.error.startTimeout":
    "Lexurgy ظرف {seconds} ثانیه آغاز به کار نکرد. مسیرهای Java و Lexurgy را در تنظیمات Langscape بررسی کنید.",
  "lexurgy.error.responseTimeout":
    "پاسخ‌دهی Lexurgy بیش از {seconds} ثانیه طول کشید. فرایند دوباره راه‌اندازی شد.",
  "lexurgy.error.unexpectedApplyResponse":
    "Lexurgy پاسخ غیرمنتظره‌ای به درخواست اعمال برگرداند.",
  "lexurgy.error.writeFailed": "نوشتن به Lexurgy ممکن نشد: {error}",
  "lexurgy.error.exitedUnexpectedly":
    "فرایند Lexurgy به‌طور غیرمنتظره بسته شد ({reason}). بررسی کنید که Java و Lexurgy به‌درستی نصب شده باشند.",
  "lexurgy.error.unknownReason": "نامشخص",
  "lexurgy.error.commandNotFound":
    "«{command}» یافت نشد. Lexurgy را نصب کنید یا مسیرهای Java/Lexurgy را در تنظیمات وارد کنید.",
  "lexurgy.error.couldNotStart": "راه‌اندازی Lexurgy ({command}) ممکن نشد: {error}",
  "lexurgy.error.unknownProtocolError": "خطای ناشناخته در Lexurgy",
  "lexurgy.install.onPath": "Lexurgy در PATH ({path})",
  "lexurgy.install.existing": "نصب موجود Lexurgy",
  "lexurgy.install.existingVersion": "نصب موجود Lexurgy {version}",
  "lexurgy.install.jar": "فایل Lexurgy jar ({path})",
  "lexurgy.install.executable": "فایل اجرایی Lexurgy ({path})",

  // Recipes
  "recipe.title": "دستورالعمل تغییرات آوایی",
  "recipe.subtitle":
    "مجموعه‌ای مرتب از تغییرات آوایی را روی یکی از ویژگی‌های یادداشت‌های واژگان خود اعمال کنید.",
  "recipe.settingsAria": "تنظیمات دستورالعمل",
  "recipe.section.inputTitle": "ورودی",
  "recipe.section.inputHint":
    "پوشه‌ای انتخاب کنید، سپس عنوان یادداشت‌ها یا یک ویژگی متنی را تبدیل کنید.",
  "recipe.inputFolder": "پوشهٔ ورودی",
  "recipe.chooseInputFolder": "انتخاب پوشهٔ ورودی",
  "recipe.property": "ویژگی",
  "recipe.section.changesTitle": "تغییرات آوایی",
  "recipe.section.changesHint":
    "فایل‌ها از بالا به پایین اجرا می‌شوند. هر مرحله می‌تواند از قواعد خاصی صرف‌نظر کند.",
  "recipe.addSoundChangesButton": "افزودن تغییرات آوایی…",
  "recipe.addSoundChangesTitle": "افزودن تغییرات آوایی",
  "recipe.section.outputTitle": "خروجی",
  "recipe.section.outputHint":
    "نسخه‌هایی از یادداشت‌های منطبق را در پوشه‌ای جداگانه می‌نویسد. هر اجرا یادداشت‌های خروجی هم‌نام را جایگزین می‌کند.",
  "recipe.outputFolder": "پوشهٔ خروجی",
  "recipe.chooseOutputFolder": "انتخاب پوشهٔ خروجی",
  "recipe.runButton": "اجرای دستورالعمل",
  "recipe.recovery.title": "خواندن این دستورالعمل ممکن نشد",
  "recipe.recovery.desc":
    "فایل‌های دستورالعمل از JSON استفاده می‌کنند، نه YAML. منبع زیر را اصلاح کنید یا آن را پاک کنید تا از نو شروع کنید. تا زمانی که منبع خواندنی اعمال نکنید، چیزی ذخیره نمی‌شود.",
  "recipe.recovery.sourceAria": "منبع دستورالعمل",
  "recipe.recovery.applySource": "اعمال منبع",
  "recipe.vaultRoot": "ریشهٔ خزانه (/)",
  "recipe.chooseFolder": "انتخاب پوشه…",
  "recipe.folderAriaValue": "{label}: {path}",
  "recipe.searchFoldersOrNew": "جستجوی پوشه‌ها یا نوشتن مسیر جدید…",
  "recipe.searchFolders": "جستجوی پوشه‌ها…",
  "recipe.searchLscFiles": "جستجوی فایل‌های .lsc…",
  "recipe.choosePropertyOption": "عنوان یا ویژگی را انتخاب کنید…",
  "recipe.noteTitleOption": "عنوان یادداشت (نام فایل)",
  "recipe.hint.titleTarget": "نام فایل هر نسخه را تغییر می‌دهد، نه محتوای آن را.",
  "recipe.hint.findingProperties": "در حال یافتن ویژگی‌های متنی…",
  "recipe.hint.propertyUnavailable": "«{property}» در این پوشه در دسترس نیست.",
  "recipe.hint.noPropertiesFound":
    "هیچ ویژگی متنی غیرخالی در یادداشت‌های این پوشه یافت نشد.",
  "recipe.hint.chooseInputForProperties":
    "برای دیدن ویژگی‌های متنی، یک پوشهٔ ورودی انتخاب کنید.",
  "recipe.hint.addLscToRun": "برای اجرای دستورالعمل، دست‌کم یک فایل .lsc اضافه کنید.",
  "recipe.moveChangeUp": "انتقال {path} (مرحلهٔ {step}) به بالا",
  "recipe.moveChangeDown": "انتقال {path} (مرحلهٔ {step}) به پایین",
  "recipe.removeChange": "برداشتن {path} (مرحلهٔ {step})",
  "recipe.rulesSkipped": " · {count} مورد نادیده گرفته شد",
  "recipe.readingRules": "در حال خواندن قواعد…",
  "recipe.uncheckRuleHint": "تیک هر قاعده‌ای را بردارید تا در این مرحله نادیده گرفته شود.",
  "recipe.noNamedRules": "هیچ قاعدهٔ نام‌گذاری‌شده‌ای در این فایل یافت نشد.",
  "recipe.savedRulesMissing": "قواعد ذخیره‌شده‌ای که دیگر یافت نمی‌شوند: {rules}.",
  "recipe.clearMissingRules": "پاک کردن قواعد گمشده",
  "recipe.blocker.chooseInput": "یک پوشهٔ ورودی انتخاب کنید.",
  "recipe.blocker.findingProperties": "در حال یافتن ویژگی‌ها…",
  "recipe.blocker.couldNotReadProperties":
    "خواندن ویژگی‌ها از پوشهٔ ورودی ممکن نشد.",
  "recipe.blocker.chooseProperty": "عنوان یادداشت یا یک ویژگی متنی را انتخاب کنید.",
  "recipe.blocker.addChange": "یک فایل تغییرات آوایی اضافه کنید.",
  "recipe.blocker.chooseOutput": "یک پوشهٔ خروجی انتخاب کنید.",
  "recipe.blocker.sameFolders":
    "پوشهٔ خروجی متفاوتی از پوشهٔ ورودی انتخاب کنید.",
  "recipe.status.running": "در حال اجرای دستورالعمل…",
  "recipe.status.waiting": "در انتظار پایان اجرای قبلی…",
  "recipe.status.ready": "آمادهٔ اجرا.",
  "recipe.result.wroteOne": "1 یادداشت نوشته شد.",
  "recipe.result.wroteMany": "{count} یادداشت نوشته شد.",
  "recipe.result.wroteOneWithSkipped": "1 یادداشت نوشته شد · {skipped} مورد نادیده گرفته شد.",
  "recipe.result.wroteManyWithSkipped": "{count} یادداشت نوشته شد · {skipped} مورد نادیده گرفته شد.",
  "recipe.error.noLscFiles": "هیچ فایل .lsc در خزانه یافت نشد.",
  "recipe.error.lscNotFound": "این فایل تغییرات آوایی یافت نشد.",
  "recipe.error.chooseFolders":
    "پیش از اجرای دستورالعمل، یک پوشهٔ ورودی و یک پوشهٔ خروجی انتخاب کنید.",
  "recipe.error.chooseProperty":
    "پیش از اجرای دستورالعمل، عنوان یادداشت یا یک ویژگی فرادادهٔ متنی انتخاب کنید.",
  "recipe.error.addChange": "پیش از اجرای دستورالعمل، یک فایل تغییرات آوایی اضافه کنید.",
  "recipe.error.differentFolders":
    "پوشهٔ ورودی و پوشهٔ خروجی دستورالعمل باید متفاوت باشند.",
  "recipe.error.lscMissing": "فایل تغییرات آوایی (.lsc) یافت نشد.",
  "recipe.error.lexurgyResultCount":
    "Lexurgy برای هر یک از {count} ورودی، یک نتیجهٔ متنی برنگرداند.",
  "recipe.error.inputFolderMissing": "پوشهٔ ورودی «{path}» وجود ندارد.",
  "recipe.error.invalidVaultPath": "مسیر خزانهٔ «{path}» نامعتبر است.",
  "recipe.error.outputFolderOccupied": "مسیر پوشهٔ خروجی «{path}» توسط یک فایل اشغال شده است.",
  "recipe.error.duplicateOutput": "بیش از یک یادداشت ورودی مسیر «{path}» را ایجاد می‌کند.",
  "recipe.error.outputNotOrdinaryFile":
    "مسیر خروجی «{path}» یک فایل عادی نیست؛ دستورالعمل آن را جایگزین نخواهد کرد.",
  "recipe.error.outputNotWritableNote":
    "مسیر خروجی «{path}» هم‌اکنون وجود دارد اما یک یادداشت Markdown قابل نوشتن نیست.",
  "recipe.error.invalidTitleEmpty":
    "عنوان نامعتبر یادداشت {title}: خالی است یا فقط شامل فاصله است.",
  "recipe.error.invalidTitleDot":
    "عنوان نامعتبر یادداشت {title}: با نقطه شروع می‌شود که Obsidian آن را پنهان در نظر می‌گیرد.",
  "recipe.error.invalidTitleIllegalChar":
    "عنوان نامعتبر یادداشت {title}: شامل نویسه‌ای است که در نام فایل مجاز نیست.",
  "recipe.error.invalidTitleReserved":
    "عنوان نامعتبر یادداشت {title}: یک نام دستگاه رزروشده است.",
  "recipe.error.invalidTitleTooLong":
    "عنوان نامعتبر یادداشت {title}: نام فایل از 255 بایت بیشتر است.",
  "recipe.error.yamlLocateFailed": "یافتن مقدار YAML انتخاب‌شده ممکن نشد.",
  "recipe.error.yamlAnchorReferenced":
    "مقدار YAML انتخاب‌شده لنگری است که در جای دیگری از یادداشت به کار رفته است.",
  "recipe.error.yamlReplaceFailed": "جایگزینی ایمن متن YAML انتخاب‌شده ممکن نشد.",
  "recipe.error.folderIsLink":
    "پوشهٔ «{path}» یک پیوند است. به‌جای آن مکان اصلی آن را انتخاب کنید.",
  "recipe.error.folderOccupied": "مسیر پوشهٔ «{path}» توسط یک فایل اشغال شده است.",
  "recipe.error.folderNestedVault":
    "پوشهٔ «{path}» متعلق به یک خزانهٔ Obsidian دیگر است.",
  "recipe.error.disabledRuleNotFound": "قاعدهٔ غیرفعال‌شدهٔ «{name}» یافت نشد.",
  "recipe.error.ambiguousRuleBody":
    "تشخیص بدنهٔ قاعدهٔ «{name}» در خط {line} ممکن نیست.",
  "recipe.error.invalidJson": "JSON دستورالعمل نامعتبر است: {error}",
  "recipe.error.expectedObject": "دستورالعمل نامعتبر: انتظار یک شیء JSON می‌رفت.",
  "recipe.error.invalidTarget": 'دستورالعمل نامعتبر: مقدار target در صورت تنظیم باید "title" باشد.',
  "recipe.error.invalidFolders":
    'دستورالعمل نامعتبر: inputFolder و outputFolder باید مسیر ("/" برای ریشهٔ خزانه) یا null باشند.',
  "recipe.error.invalidProperty": "دستورالعمل نامعتبر: property باید متن باشد.",
  "recipe.error.invalidChanges": "دستورالعمل نامعتبر: changes باید یک آرایه باشد.",
  "recipe.error.invalidChangeItem":
    "دستورالعمل نامعتبر: تغییر {index} به یک مسیر فایل و یک آرایهٔ disabledRules از نام قواعد نیاز دارد.",

  // Starter vault / demo
  "demo.noticeDesktop":
    "خزانهٔ آغازین Langscape ایجاد شد. فایل Demo.recipe را باز کنید و «اجرای دستورالعمل» را بزنید.",
  "demo.noticeMobile":
    "خزانهٔ آغازین Langscape ایجاد شد. یادداشت‌های نمونهٔ فونت و درخت نحوی را امتحان کنید.",
  "demo.tree.heading": "درخت‌های نحوی",
  "demo.tree.intro": "هر درخت در خط Markdown مستقل خود قرار می‌گیرد:",
  "demo.tree.desktopTip":
    "فونت‌ها درون برچسب گره‌ها نمایش داده می‌شوند. برای دیدن دکمه‌های افزودن و حذف، نشانگر را روی یک گره ببرید، برای تغییر نام روی برچسب کلیک کنید، برای جابه‌جایی زیردرخت یک گره را بکشید و برای تراز کردن درخت از کلید گوشهٔ بالا سمت راست استفاده کنید.",
  "demo.tree.mobileTip":
    "فونت‌ها درون برچسب گره‌ها نمایش داده می‌شوند. برای دیدن درخت رندرشده به نمای خواندن بروید.",
  "demo.font.heading": "سامانه‌های نوشتاری سفارشی",
  "demo.font.intro1":
    "Langscape هر فایل `.ttf`، `.otf`، `.woff` یا `.woff2` را در خزانه بارگذاری می‌کند و یک خانوادهٔ CSS به آن اختصاص می‌دهد.",
  "demo.font.intro2": "از نحو درون‌خطی زیر در پیش‌نمایش زنده یا نمای خواندن استفاده کنید:",
  "demo.font.rendersAs":
    "`{Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}` به‌صورت {Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴} نمایش داده می‌شود.",
  "demo.font.frontmatterIntro": "برای تنظیم فونت برای کل یک یادداشت، از فرادادهٔ آغازین استفاده کنید:",
  "demo.font.commandTip":
    "برای انتخاب بصری فونت، دستور **Langscape: {command}** را امتحان کنید.",
  "demo.readme.heading": "نمونهٔ Langscape",
  "demo.readme.intro":
    "این پوشه با دستور **Langscape: {command}** ایجاد شده است.",
  "demo.readme.recipeItem":
    "- `Recipes/Demo.recipe` — تغییرات Lexurgy را روی ویژگی `word` اعمال می‌کند.",
  "demo.readme.protoItem":
    "- `Words/Proto` — یک یادداشت برای هر نیاواژه، با فرادادهٔ آغازین `word:`.",
  "demo.readme.changesItem": "- `Changes/Demo.lsc` — تغییرات آوایی Lexurgy.",
  "demo.readme.fontFileItem":
    "- `Fonts/NotoSansGothic-Regular.ttf` — فونتی با مجوز OFL مورد استفاده در نمونهٔ فونت.",
  "demo.readme.fontDemoItem":
    "- `Notes/Font demo.md` — مثال‌های درون‌خطی `{nickname: text}`.",
  "demo.readme.treeDemoItem":
    "- `Notes/Tree demo.md` — یک درخت نحوی با فونت درون برچسب گره.",
  "demo.readme.runTip":
    "دستورالعمل را باز کنید و **{runButton}** را بزنید. نسخه‌های کپی‌شده در `Words/Modern` ظاهر می‌شوند؛ یادداشت‌های نیاواژه دست‌نخورده باقی می‌مانند.",
  "demo.readme.installTip":
    "ابزار خط فرمان رسمی Lexurgy را جداگانه نصب کنید، سپس آن را به PATH بیفزایید یا در تنظیمات Langscape پیکربندی کنید.",
  "demo.proto.apaDesc": "یک نیاصورت بازسازی‌شده مورد استفاده در دستورالعمل نمونه.",
};
