import type { TranslationCatalog } from "../types";

export const he: TranslationCatalog = {
  // Common
  "common.cancel": "ביטול",
  "common.ok": "אישור",
  "common.continue": "המשך",
  "common.save": "שמירה",
  "common.delete": "מחיקה",
  "common.remove": "הסרה",
  "common.insert": "הוספה",
  "common.search": "חיפוש",
  "common.settings": "הגדרות",
  "common.advanced": "מתקדם",
  "common.retry": "ניסיון חוזר",
  "common.back": "חזרה",
  "common.checking": "בודק…",
  "common.notFound": "לא נמצא",

  // Commands
  "commands.insertFontSpan": "הוספת טקסט בגופן מותאם",
  "commands.insertSyntaxTree": "הוספת עץ תחביר",
  "commands.mergeTableCells": "מיזוג תאי טבלה",
  "commands.splitTableCell": "פיצול תא טבלה ממוזג",
  "commands.rescanFonts": "סריקה מחדש של גופני הכספת",
  "commands.createStarterVault": "יצירת כספת התחלה",
  "commands.openSettings": "פתיחת הגדרות",
  "commands.createSoundChangeFile": "יצירת קובץ שינויי הגאים",
  "commands.createRecipe": "יצירת מתכון",

  // Context menus
  "menus.syntaxTree": "עץ תחביר",
  "menus.newLexurgyFile": "קובץ Lexurgy חדש",
  "menus.newRecipe": "מתכון חדש",
  "menus.mergeCells": "מיזוג תאים",
  "menus.splitCells": "פיצול תאים",

  // Notices & desktop defaults
  "notices.openMarkdownForFont": "פתחו פתק Markdown כדי להוסיף טקסט בגופן מותאם.",
  "notices.noFontsLoaded": "לא נטענו גופנים. גררו קובץ גופן לכל מיקום בכספת.",
  "notices.openMarkdownForTree": "פתחו פתק Markdown כדי להוסיף עץ תחביר.",
  "notices.loadedFontsOne": "Langscape טען גופן אחד.",
  "notices.loadedFontsMany": "Langscape טען {count} גופנים.",
  "notices.createStarterVaultFailed": "לא ניתן היה ליצור את כספת ההתחלה: {error}",
  "notices.createFileFailed": "לא ניתן היה ליצור קובץ .{extension}: {error}",
  "desktop.defaultSoundChangeFileName": "שינויי הגאים",
  "desktop.defaultRecipeFileName": "מתכון",

  // Settings
  "settings.fonts.heading": "גופנים",
  "settings.fonts.vaultFontsName": "גופני הכספת",
  "settings.fonts.vaultFontsDesc":
    "גופנים מתגלים בכל מקום בכספת. הגדירו כינוי קצר כדי להשתמש ב-{nickname: text} בפתקים.",
  "settings.fonts.rescan": "סריקה מחדש",
  "settings.fonts.discoveredName": "גופנים שהתגלו",
  "settings.fonts.loadedOne": "נטען גופן אחד.",
  "settings.fonts.loadedMany": "נטענו {count} גופנים.",
  "settings.fonts.empty":
    "לא נמצאו גופנים. גררו קובץ .ttf/.otf/.woff/.woff2 לכל מיקום בכספת, ולאחר מכן לחצו על “סריקה מחדש”.",
  "settings.fonts.sourceVault": "כספת",
  "settings.fonts.sourceWeb": "רשת",
  "settings.fonts.loadError": "לא ניתן היה לטעון את הגופן: {error}",
  "settings.fonts.setNicknameAria": "הגדרת כינוי לגופן",
  "settings.fonts.moreOptionsAria": "אפשרויות נוספות עבור {name}",
  "settings.fonts.disableHeaderBold": "השבת הדגשה בכותרות",
  "settings.fonts.deleteFontAria": "מחיקת גופן",
  "settings.fonts.removeFontAria": "הסרת גופן",
  "settings.fonts.nicknameModalTitle": "כינוי גופן",
  "settings.fonts.nicknameModalDesc":
    "קוד קצר עבור {nickname: text}. השתמשו באותיות, ספרות, קווים תחתונים או מקפים; השאירו ריק כדי להשתמש בשם הגופן.",
  "settings.fonts.nicknameInvalid":
    "כינויים יכולים להכיל רק אותיות, ספרות, קווים תחתונים ומקפים.",
  "settings.fonts.nicknameInUse": "כינוי הגופן הזה כבר נמצא בשימוש.",
  "settings.fonts.deleteConfirmTitle": "למחוק את “{name}”?",
  "settings.fonts.removeConfirmTitle": "להסיר את “{name}”?",
  "settings.fonts.deleteConfirmBody": "פעולה זו תעביר את “{path}” לאשפה.",
  "settings.fonts.removeConfirmBody": "פעולה זו תסיר את רשומת הגופן מהגדרות Langscape.",
  "settings.fonts.deletedNotice": "“{name}” נמחק.",
  "settings.fonts.removedNotice": "“{name}” הוסר.",
  "settings.fonts.deleteFailedNotice": "לא ניתן היה למחוק את הגופן: {error}",
  "settings.lexurgy.heading": "Lexurgy",
  "settings.lexurgy.statusName": "מצב Lexurgy",
  "settings.lexurgy.openReleases": "פתיחת מהדורות Lexurgy הרשמיות",
  "settings.lexurgy.testButton": "בדיקה",
  "settings.lexurgy.testSuccess": "Lexurgy פועל ({version}).",
  "settings.lexurgy.testFailed": "בדיקת Lexurgy נכשלה: {error}",
  "settings.lexurgy.javaPathName": "נתיב Java",
  "settings.lexurgy.javaPathDesc": "שדה ריק ישתמש ב-JAVA_HOME או ב-java מתוך PATH.",
  "settings.lexurgy.lexurgyPathName": "נתיב Lexurgy",
  "settings.lexurgy.lexurgyPathDesc": "תיקיית ההתקנה, סקריפט bin או קובץ .jar.",
  "settings.lexurgy.thirdPartyName": "הודעת צד שלישי",
  "settings.lexurgy.thirdPartyDesc":
    "Lexurgy היא תוכנה נפרדת ברישיון GPL-3.0 ואינה כלולה בתוך Langscape.",
  "settings.lexurgy.desktopOnly":
    "Lexurgy ומתכוני שינויי הגאים זמינים בגרסת שולחן העבודה בלבד.",
  "settings.lexurgy.getJava": "הורדת Java",

  // Fonts
  "fonts.picker.title": "הוספת טקסט בגופן מותאם",
  "fonts.picker.desc":
    "בחרו גופן מהכספת שלכם. הסימון שנוסף פועל בתצוגה מקדימה חיה, בתצוגת קריאה וב-HTML מיוצא.",
  "fonts.picker.filterPlaceholder": "סינון גופנים…",
  "fonts.picker.noMatches": "אין גופנים התואמים לחיפוש זה.",
  "fonts.picker.empty":
    "עדיין לא נמצאו גופנים. גררו קובץ .ttf/.otf/.woff/.woff2 לכל מיקום בכספת.",
  "fonts.picker.vaultFont": "גופן מהכספת",
  "fonts.picker.webFont": "גופן רשת",
  "fonts.render.editPlaceholderTitle": "עריכת טקסט ב-{name}",
  "fonts.render.typeToPreview": "הקלידו לתצוגה מקדימה…",
  "fonts.manager.fileNotFound": "קובץ הגופן המותאם לא נמצא: {path}",
  "fonts.manager.couldNotRead": "לא ניתן היה לקרוא את {path}: {error}",
  "fonts.manager.sourceUnreadable": "לא ניתן היה לקרוא את מקור הגופן.",
  "fonts.manager.unknownError": "שגיאת גופן לא ידועה",

  // Path picker
  "pathPicker.noMatches": "אין התאמות",
  "pathPicker.create": "יצירת “{path}”",

  // Syntax trees
  "tree.addChildNode": "הוספת צומת בן",
  "tree.addSubtext": "הוספת תת-טקסט",
  "tree.editSubtext": "עריכת תת-טקסט",
  "tree.addNodeSubtextAria": "הוספת תת-טקסט לצומת",
  "tree.editNodeSubtextAria": "עריכת תת-טקסט של צומת",
  "tree.subtextPlaceholder": "תכונית",
  "tree.deleteNode": "מחיקת צומת",
  "tree.deleteTree": "מחיקת עץ",
  "tree.alignLeft": "יישור העץ לשמאל",
  "tree.alignCenter": "מרכוז העץ",
  "tree.confirmDeleteTitle": "למחוק תת-עץ?",
  "tree.thisNode": "צומת זה",
  "tree.confirmDeleteBodyOne": "למחוק את “{label}” ואת הצאצא היחיד שלו?",
  "tree.confirmDeleteBodyMany": "למחוק את “{label}” ואת {count} הצאצאים שלו?",
  "tree.drag.hint": "שחררו על תווית או על סימן צדדי",
  "tree.drag.child": "הוספה כצומת בן אחרון",
  "tree.drag.before": "הוספה לפני",
  "tree.drag.after": "הוספה אחרי",

  // Tables
  "table.error.cursorNotInTable": "הציבו תחילה את הסמן בתוך טבלת Markdown.",
  "table.error.selectionOutsideTable": "הבחירה חייבת להישאר בתוך טבלת Markdown אחת.",
  "table.error.selectAtLeastTwo": "בחרו לפחות שני תאים למיזוג.",
  "table.error.notMerged": "תא זה אינו ממוזג.",
  "table.error.noCellLeft": "אין תא משמאל.",
  "table.error.noCellRight": "אין תא מימין.",
  "table.error.noCellUp": "אין תא למעלה.",
  "table.error.noCellDown": "אין תא למטה.",

  // Sound changes & test bench
  "soundchange.viewTitle": "שינויי הגאים",
  "soundchange.notChecked": "לא נבדק",
  "soundchange.resizerAria": "שינוי גודל אזור הבדיקה",
  "soundchange.resizerTitle": "גררו לשינוי גודל אזור הבדיקה · לחיצה כפולה לאיפוס",
  "soundchange.compiles": "מתקמפל",
  "soundchange.validLexurgy": "קובץ Lexurgy תקין",
  "soundchange.errorStatus": "שגיאה",
  "soundchange.errorStatusLine": "שגיאה · שורה {line}",
  "soundchange.invalidFile": "קובץ Lexurgy לא תקין",
  "soundchange.lineLabel": "שורה {line}",
  "soundchange.lineError": "שורה {line}: {message}",
  "soundchange.clickToJumpError": "לחצו כדי לקפוץ אל השגיאה",
  "soundchange.testBench": "אזור בדיקה",
  "soundchange.runAria": "החלת שינויי ההגאים על מילות הבדיקה",
  "soundchange.run": "הפעלה",
  "soundchange.running": "מפעיל…",
  "soundchange.docsAria": "פתיחת תיעוד Lexurgy",
  "soundchange.docs": "תיעוד",
  "soundchange.openDocsFailed": "לא ניתן היה לפתוח את לשונית תיעוד Lexurgy.",
  "soundchange.words": "מילים",
  "soundchange.fromRule": "מכלל",
  "soundchange.allRules": "כל הכללים",
  "soundchange.stopBefore": "עצירה לפני",
  "soundchange.endOfFile": "סוף הקובץ",
  "soundchange.traceAppliedRules": "מעקב אחר כללים שהופעלו",
  "soundchange.checkingLexurgy": "בודק את Lexurgy…",
  "soundchange.lexurgyReady": "Lexurgy מוכן",
  "soundchange.lexurgyReadyVersion": "Lexurgy מוכן · {version}",
  "soundchange.lexurgyNotFound": "Lexurgy לא נמצא",
  "soundchange.lexurgyUnavailable": "Lexurgy אינו זמין",
  "soundchange.enterWordError": "הזינו לפחות מילה אחת לבדיקה.",
  "soundchange.tooManyWordsError":
    "יותר מדי מילים ({count}); אזור הבדיקה מוגבל ל-{max} מילים.",
  "soundchange.emptyFileError": "קובץ שינויי ההגאים ריק.",
  "soundchange.lexurgyRequired": "נדרש Lexurgy",
  "soundchange.whatIsLexurgy": "מה זה Lexurgy?",
  "soundchange.tableInput": "קלט",
  "soundchange.tableOutput": "פלט",
  "soundchange.tableTrace": "מעקב",
  "soundchange.showTraceForAria": "הצגת מעקב עבור {word}",
  "soundchange.noTraceCollected":
    "לא נאסף מעקב בהפעלה זו. הפעילו שוב כאשר “מעקב אחר כללים שהופעלו” מסומן.",
  "soundchange.noRulesChanged": "אף כלל לא שינה את המילים שנבחרו.",
  "soundchange.scrollTraceLeft": "גלילת המעקב שמאלה",
  "soundchange.scrollTraceRight": "גלילת המעקב ימינה",
  "soundchange.traceTableAria": "טבלת מעקב; גללו לצדדים כדי לראות מילים נוספות",
  "soundchange.traceTableTitle": "גללו לצדדים כדי לראות מילים נוספות",
  "soundchange.tableIteration": "איטרציה",

  // Lexurgy docs & environment
  "lexurgy.setupHint":
    "הורידו וחלצו בעצמכם את כלי שורת הפקודה הרשמי של Lexurgy, ולאחר מכן הגדירו את נתיב Lexurgy בהגדרות Langscape או הוסיפו את lexurgy ל-PATH.",
  "lexurgy.docs.title": "תיעוד Lexurgy",
  "lexurgy.docs.contents": "תוכן עניינים",
  "lexurgy.docs.jumpToSection": "מעבר לסעיף",
  "lexurgy.docs.viewOnline": "צפייה באינטרנט",
  "lexurgy.docs.loading": "טוען את תיעוד Lexurgy…",
  "lexurgy.docs.loadFailed":
    "לא ניתן היה לטעון את תיעוד Lexurgy. בדקו את החיבור, נסו שוב או השתמשו ב-“צפייה באינטרנט”.",
  "lexurgy.docs.inputWords": "מילות קלט",
  "lexurgy.docs.examplesUnavailable": "הדוגמאות אינן זמינות בלשונית זו. ",
  "lexurgy.docs.viewInteractiveOnline": "צפו בדוגמאות האינטראקטיביות באינטרנט",
  "lexurgy.docs.noArticle": "המדריך הרשמי לא החזיר מאמר.",
  "lexurgy.error.desktopOnly": "Lexurgy זמין בגרסת שולחן העבודה בלבד.",
  "lexurgy.error.javaNotFound":
    "Java לא נמצא. Lexurgy ממליץ על Java 17 ומעלה. התקינו JRE, ולאחר מכן הגדירו את הנתיב שלו בהגדרות Langscape (או הוסיפו את java ל-PATH).",
  "lexurgy.error.configuredPathUnusable": "נתיב Lexurgy שהוגדר אינו שמיש: {path}",
  "lexurgy.error.notFound":
    "Lexurgy לא נמצא. הורידו וחלצו בנפרד את כלי שורת הפקודה הרשמי, או הפנו את Langscape להתקנה קיימת בהגדרות.",
  "lexurgy.error.notInstalled": "Lexurgy אינו מותקן.",
  "lexurgy.error.notInstalledHint":
    "Lexurgy אינו מותקן. הורידו אותו בנפרד, ולאחר מכן הגדירו את הנתיב שלו בהגדרות Langscape.",
  "lexurgy.error.serverStopped": "שרת Lexurgy נעצר.",
  "lexurgy.error.startTimeout":
    "Lexurgy לא הופעל תוך {seconds} שניות. בדקו את נתיבי Java ו-Lexurgy בהגדרות Langscape.",
  "lexurgy.error.responseTimeout":
    "ל-Lexurgy לקח יותר מ-{seconds} שניות להגיב. התהליך הופעל מחדש.",
  "lexurgy.error.unexpectedApplyResponse":
    "Lexurgy החזיר תגובה בלתי צפויה לבקשת החלה.",
  "lexurgy.error.writeFailed": "לא ניתן היה לכתוב אל Lexurgy: {error}",
  "lexurgy.error.exitedUnexpectedly":
    "תהליך Lexurgy נסגר באופן בלתי צפוי ({reason}). בדקו ש-Java ו-Lexurgy מותקנים כראוי.",
  "lexurgy.error.unknownReason": "לא ידוע",
  "lexurgy.error.commandNotFound":
    "לא ניתן היה למצוא את “{command}”. התקינו את Lexurgy או הגדירו את נתיבי Java/Lexurgy בהגדרות.",
  "lexurgy.error.couldNotStart": "לא ניתן היה להפעיל את Lexurgy ({command}): {error}",
  "lexurgy.error.unknownProtocolError": "שגיאת Lexurgy לא ידועה",
  "lexurgy.install.onPath": "Lexurgy ב-PATH ({path})",
  "lexurgy.install.existing": "התקנת Lexurgy קיימת",
  "lexurgy.install.existingVersion": "התקנת Lexurgy קיימת {version}",
  "lexurgy.install.jar": "קובץ Lexurgy jar ({path})",
  "lexurgy.install.executable": "קובץ הפעלה של Lexurgy ({path})",

  // Recipes
  "recipe.title": "מתכון שינויי הגאים",
  "recipe.subtitle":
    "החילו רצף מסודר של שינויי הגאים על מאפיין בפתקי המילים שלכם.",
  "recipe.settingsAria": "הגדרות מתכון",
  "recipe.section.inputTitle": "קלט",
  "recipe.section.inputHint":
    "בחרו תיקייה, ולאחר מכן המירו כותרות פתקים או מאפיין טקסט.",
  "recipe.inputFolder": "תיקיית קלט",
  "recipe.chooseInputFolder": "בחירת תיקיית קלט",
  "recipe.property": "מאפיין",
  "recipe.section.changesTitle": "שינויי הגאים",
  "recipe.section.changesHint":
    "הקבצים רצים מלמעלה למטה. כל שלב יכול לדלג על כללים מסוימים.",
  "recipe.addSoundChangesButton": "הוספת שינויי הגאים…",
  "recipe.addSoundChangesTitle": "הוספת שינויי הגאים",
  "recipe.section.outputTitle": "פלט",
  "recipe.section.outputHint":
    "כותב עותקים של הפתקים התואמים לתיקייה נפרדת. כל הפעלה מחליפה פתקי פלט בעלי אותו שם קובץ.",
  "recipe.outputFolder": "תיקיית פלט",
  "recipe.chooseOutputFolder": "בחירת תיקיית פלט",
  "recipe.runButton": "הפעלת מתכון",
  "recipe.recovery.title": "לא ניתן היה לקרוא מתכון זה",
  "recipe.recovery.desc":
    "קובצי מתכון משתמשים ב-JSON, לא ב-YAML. תקנו את המקור למטה, או נקו אותו כדי להתחיל מחדש. דבר לא יישמר עד שתחילו מקור תקין.",
  "recipe.recovery.sourceAria": "מקור המתכון",
  "recipe.recovery.applySource": "החלת מקור",
  "recipe.vaultRoot": "שורש הכספת (/)",
  "recipe.chooseFolder": "בחירת תיקייה…",
  "recipe.folderAriaValue": "{label}: {path}",
  "recipe.searchFoldersOrNew": "חפשו תיקיות או הקלידו נתיב חדש…",
  "recipe.searchFolders": "חיפוש תיקיות…",
  "recipe.searchLscFiles": "חיפוש קובצי .lsc…",
  "recipe.choosePropertyOption": "בחרו כותרת או מאפיין…",
  "recipe.noteTitleOption": "כותרת הפתק (שם הקובץ)",
  "recipe.hint.titleTarget": "משנה את שם הקובץ של כל עותק, לא את תוכנו.",
  "recipe.hint.findingProperties": "מחפש מאפייני טקסט…",
  "recipe.hint.propertyUnavailable": "“{property}” אינו זמין בתיקייה זו.",
  "recipe.hint.noPropertiesFound":
    "לא נמצאו מאפייני טקסט שאינם ריקים בפתקים שבתיקייה זו.",
  "recipe.hint.chooseInputForProperties":
    "בחרו תיקיית קלט כדי לראות את מאפייני הטקסט שלה.",
  "recipe.hint.addLscToRun": "הוסיפו לפחות קובץ .lsc אחד כדי להפעיל את המתכון.",
  "recipe.moveChangeUp": "העברת {path} (שלב {step}) למעלה",
  "recipe.moveChangeDown": "העברת {path} (שלב {step}) למטה",
  "recipe.removeChange": "הסרת {path} (שלב {step})",
  "recipe.rulesSkipped": " · דולגו {count}",
  "recipe.readingRules": "קורא כללים…",
  "recipe.uncheckRuleHint": "בטלו את הסימון של כלל כדי לדלג עליו בשלב זה.",
  "recipe.noNamedRules": "לא נמצאו כללים בעלי שם בקובץ זה.",
  "recipe.savedRulesMissing": "כללים שמורים שאינם נמצאים עוד: {rules}.",
  "recipe.clearMissingRules": "ניקוי כללים חסרים",
  "recipe.blocker.chooseInput": "בחרו תיקיית קלט.",
  "recipe.blocker.findingProperties": "מחפש מאפיינים…",
  "recipe.blocker.couldNotReadProperties":
    "לא ניתן היה לקרוא מאפיינים מתיקיית הקלט.",
  "recipe.blocker.chooseProperty": "בחרו את כותרת הפתק או מאפיין טקסט.",
  "recipe.blocker.addChange": "הוסיפו קובץ שינויי הגאים.",
  "recipe.blocker.chooseOutput": "בחרו תיקיית פלט.",
  "recipe.blocker.sameFolders":
    "בחרו תיקיית פלט שונה מתיקיית הקלט.",
  "recipe.status.running": "מפעיל מתכון…",
  "recipe.status.waiting": "ממתין להפעלה הקודמת…",
  "recipe.status.ready": "מוכן להפעלה.",
  "recipe.result.wroteOne": "נכתב פתק אחד.",
  "recipe.result.wroteMany": "נכתבו {count} פתקים.",
  "recipe.result.wroteOneWithSkipped": "נכתב פתק אחד · דולגו {skipped}.",
  "recipe.result.wroteManyWithSkipped": "נכתבו {count} פתקים · דולגו {skipped}.",
  "recipe.error.noLscFiles": "לא נמצאו קובצי .lsc בכספת.",
  "recipe.error.lscNotFound": "קובץ שינויי הגאים זה לא נמצא.",
  "recipe.error.chooseFolders":
    "בחרו תיקיית קלט ותיקיית פלט לפני הפעלת המתכון.",
  "recipe.error.chooseProperty":
    "בחרו את כותרת הפתק או מאפיין פתיחה טקסטואלי לפני הפעלת המתכון.",
  "recipe.error.addChange": "הוסיפו קובץ שינויי הגאים לפני הפעלת המתכון.",
  "recipe.error.differentFolders":
    "תיקיית הקלט ותיקיית הפלט של המתכון חייבות להיות שונות.",
  "recipe.error.lscMissing": "קובץ שינויי ההגאים (.lsc) לא נמצא.",
  "recipe.error.lexurgyResultCount":
    "Lexurgy לא החזיר תוצאת טקסט אחת עבור כל אחד מ-{count} הקלטים.",
  "recipe.error.inputFolderMissing": "תיקיית הקלט “{path}” אינה קיימת.",
  "recipe.error.invalidVaultPath": "נתיב כספת לא תקין “{path}”.",
  "recipe.error.outputFolderOccupied": "נתיב תיקיית הפלט “{path}” תפוס על ידי קובץ.",
  "recipe.error.duplicateOutput": "יותר מפתק קלט אחד היה יוצר את “{path}”.",
  "recipe.error.outputNotOrdinaryFile":
    "נתיב הפלט “{path}” אינו קובץ רגיל; המתכון לא יחליף אותו.",
  "recipe.error.outputNotWritableNote":
    "נתיב הפלט “{path}” כבר קיים אך אינו פתק Markdown הניתן לכתיבה.",
  "recipe.error.invalidTitleEmpty":
    "כותרת פתק לא תקינה {title}: היא ריקה או מכילה רווחים בלבד.",
  "recipe.error.invalidTitleDot":
    "כותרת פתק לא תקינה {title}: היא מתחילה בנקודה, ש-Obsidian מתייחס אליה כקובץ מוסתר.",
  "recipe.error.invalidTitleIllegalChar":
    "כותרת פתק לא תקינה {title}: היא מכילה תו שאסור בשמות קבצים.",
  "recipe.error.invalidTitleReserved":
    "כותרת פתק לא תקינה {title}: זהו שם התקן שמור.",
  "recipe.error.invalidTitleTooLong":
    "כותרת פתק לא תקינה {title}: שם הקובץ חורג מ-255 בתים.",
  "recipe.error.yamlLocateFailed": "לא ניתן היה לאתר את ערך ה-YAML שנבחר.",
  "recipe.error.yamlAnchorReferenced":
    "ערך ה-YAML שנבחר הוא עוגן המשמש במקום אחר בפתק.",
  "recipe.error.yamlReplaceFailed": "לא ניתן היה להחליף בבטחה את טקסט ה-YAML שנבחר.",
  "recipe.error.folderIsLink":
    "התיקייה “{path}” היא קישור. בחרו במקום זאת את המיקום המקורי שלה.",
  "recipe.error.folderOccupied": "נתיב התיקייה “{path}” תפוס על ידי קובץ.",
  "recipe.error.folderNestedVault":
    "התיקייה “{path}” שייכת לכספת Obsidian אחרת.",
  "recipe.error.disabledRuleNotFound": "הכלל המושבת “{name}” לא נמצא.",
  "recipe.error.ambiguousRuleBody":
    "לא ניתן לזהות את גוף הכלל “{name}” בשורה {line}.",
  "recipe.error.invalidJson": "JSON מתכון לא תקין: {error}",
  "recipe.error.expectedObject": "מתכון לא תקין: צפוי אובייקט JSON.",
  "recipe.error.invalidTarget": 'מתכון לא תקין: אם target מוגדר, ערכו חייב להיות "title".',
  "recipe.error.invalidFolders":
    'מתכון לא תקין: inputFolder ו-outputFolder חייבים להיות נתיבים ("/" עבור שורש הכספת) או null.',
  "recipe.error.invalidProperty": "מתכון לא תקין: property חייב להיות טקסט.",
  "recipe.error.invalidChanges": "מתכון לא תקין: changes חייב להיות מערך.",
  "recipe.error.invalidChangeItem":
    "מתכון לא תקין: שינוי {index} דורש נתיב קובץ ומערך disabledRules של שמות כללים.",

  // Starter vault / demo
  "demo.noticeDesktop":
    "כספת ההתחלה של Langscape נוצרה. פתחו את Demo.recipe ולחצו על “הפעלת מתכון”.",
  "demo.noticeMobile":
    "כספת ההתחלה של Langscape נוצרה. נסו את פתקי ההדגמה של הגופנים ועצי התחביר.",
  "demo.tree.heading": "עצים תחביריים",
  "demo.tree.intro": "עץ נכתב בשורת Markdown משלו:",
  "demo.tree.desktopTip":
    "גופנים מוצגים בתוך תוויות הצמתים. רחפו מעל צומת כדי לראות את פקדי ההוספה והמחיקה, לחצו על תווית כדי לשנות את שמה, גררו צומת כדי להזיז את תת-העץ שלו, והשתמשו במתג שבפינה הימנית העליונה כדי ליישר את העץ.",
  "demo.tree.mobileTip":
    "גופנים מוצגים בתוך תוויות הצמתים. עברו לתצוגת קריאה כדי לראות את העץ המעובד.",
  "demo.font.heading": "מערכות כתב מותאמות אישית",
  "demo.font.intro1":
    "Langscape טוען כל קובץ `.ttf`, `.otf`, `.woff` או `.woff2` בכספת ומקצה לו משפחת CSS.",
  "demo.font.intro2": "השתמשו בתחביר המוטבע למטה בתצוגה מקדימה חיה או בתצוגת קריאה:",
  "demo.font.rendersAs":
    "`{Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}` מוצג בתור {Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}.",
  "demo.font.frontmatterIntro": "כדי להגדיר גופן עבור פתק שלם, השתמשו במאפייני הפתיחה:",
  "demo.font.commandTip":
    "נסו את הפקודה **Langscape: {command}** כדי לבחור גופן באופן חזותי.",
  "demo.readme.heading": "הדגמת Langscape",
  "demo.readme.intro":
    "תיקייה זו נוצרה על ידי הפקודה **Langscape: {command}**.",
  "demo.readme.recipeItem":
    "- `Recipes/Demo.recipe` — מחיל שינויי Lexurgy על המאפיין `word`.",
  "demo.readme.protoItem":
    "- `Words/Proto` — פתק אחד לכל מילת-אם, עם מאפיין פתיחה `word:`.",
  "demo.readme.changesItem": "- `Changes/Demo.lsc` — שינויי הגאים של Lexurgy.",
  "demo.readme.fontFileItem":
    "- `Fonts/NotoSansGothic-Regular.ttf` — גופן ברישיון OFL המשמש בהדגמת הגופנים.",
  "demo.readme.fontDemoItem":
    "- `Notes/Font demo.md` — דוגמאות מוטבעות ל-`{nickname: text}`.",
  "demo.readme.treeDemoItem":
    "- `Notes/Tree demo.md` — עץ תחביר עם גופן בתוך תווית צומת.",
  "demo.readme.runTip":
    "פתחו את המתכון ולחצו על **{runButton}**. העותקים יופיעו ב-`Words/Modern`; פתקי מילות-האם נשארים ללא שינוי.",
  "demo.readme.installTip":
    "התקינו בנפרד את כלי שורת הפקודה הרשמי של Lexurgy, ולאחר מכן הוסיפו אותו ל-PATH או הגדירו אותו בהגדרות Langscape.",
  "demo.proto.apaDesc": "צורת-אם משוחזרת המשמשת במתכון ההדגמה.",
};
