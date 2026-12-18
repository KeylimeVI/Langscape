import type { TranslationCatalog } from "../types";

export const uk: TranslationCatalog = {
  // Common
  "common.cancel": "Скасувати",
  "common.ok": "ОК",
  "common.continue": "Продовжити",
  "common.save": "Зберегти",
  "common.delete": "Видалити",
  "common.remove": "Прибрати",
  "common.insert": "Вставити",
  "common.search": "Пошук",
  "common.settings": "Налаштування",
  "common.advanced": "Додатково",
  "common.retry": "Повторити",
  "common.back": "Назад",
  "common.checking": "Перевірка…",
  "common.notFound": "не знайдено",

  // Commands
  "commands.insertFontSpan": "Вставити текст власним шрифтом",
  "commands.insertSyntaxTree": "Вставити синтаксичне дерево",
  "commands.mergeTableCells": "Об'єднати клітинки таблиці",
  "commands.splitTableCell": "Розділити об'єднану клітинку таблиці",
  "commands.rescanFonts": "Пересканувати шрифти сховища",
  "commands.createStarterVault": "Створити стартове сховище",
  "commands.openSettings": "Відкрити налаштування",
  "commands.createSoundChangeFile": "Створити файл звукових змін",
  "commands.createRecipe": "Створити рецепт",

  // Context menus
  "menus.syntaxTree": "Синтаксичне дерево",
  "menus.newLexurgyFile": "Новий файл Lexurgy",
  "menus.newRecipe": "Новий рецепт",
  "menus.mergeCells": "Об'єднати клітинки",
  "menus.splitCells": "Розділити клітинки",

  // Notices & desktop defaults
  "notices.openMarkdownForFont":
    "Відкрийте нотатку Markdown, щоб вставити текст власним шрифтом.",
  "notices.noFontsLoaded":
    "Шрифти не завантажено. Помістіть файл шрифту в будь-яке місце сховища.",
  "notices.openMarkdownForTree":
    "Відкрийте нотатку Markdown, щоб вставити синтаксичне дерево.",
  "notices.loadedFontsOne": "Langscape завантажив 1 шрифт.",
  "notices.loadedFontsMany": "Langscape завантажив шрифтів: {count}.",
  "notices.createStarterVaultFailed":
    "Не вдалося створити стартове сховище: {error}",
  "notices.createFileFailed": "Не вдалося створити файл .{extension}: {error}",
  "desktop.defaultSoundChangeFileName": "Звукові зміни",
  "desktop.defaultRecipeFileName": "Рецепт",

  // Settings
  "settings.fonts.heading": "Шрифти",
  "settings.fonts.vaultFontsName": "Шрифти сховища",
  "settings.fonts.vaultFontsDesc":
    "Шрифти виявляються по всьому сховищу. Задайте короткий псевдонім, щоб використовувати {nickname: text} у нотатках.",
  "settings.fonts.rescan": "Пересканувати",
  "settings.fonts.discoveredName": "Знайдені шрифти",
  "settings.fonts.loadedOne": "Завантажено 1 шрифт.",
  "settings.fonts.loadedMany": "Завантажено шрифтів: {count}.",
  "settings.fonts.empty":
    "Шрифтів не знайдено. Помістіть файл .ttf/.otf/.woff/.woff2 у будь-яке місце сховища, а потім натисніть «Пересканувати».",
  "settings.fonts.sourceVault": "сховище",
  "settings.fonts.sourceWeb": "веб",
  "settings.fonts.loadError": "Не вдалося завантажити шрифт: {error}",
  "settings.fonts.setNicknameAria": "Задати псевдонім шрифту",
  "settings.fonts.moreOptionsAria": "Додаткові параметри для {name}",
  "settings.fonts.disableHeaderBold": "Вимкнути жирний шрифт у заголовках",
  "settings.fonts.deleteFontAria": "Видалити шрифт",
  "settings.fonts.removeFontAria": "Прибрати шрифт",
  "settings.fonts.nicknameModalTitle": "Псевдонім шрифту",
  "settings.fonts.nicknameModalDesc":
    "Короткий код для {nickname: text}. Використовуйте літери, цифри, підкреслення або дефіси; залиште порожнім, щоб використовувати назву шрифту.",
  "settings.fonts.nicknameInvalid":
    "Псевдонім може містити лише літери, цифри, підкреслення та дефіси.",
  "settings.fonts.nicknameInUse": "Цей псевдонім шрифту вже використовується.",
  "settings.fonts.deleteConfirmTitle": "Видалити «{name}»?",
  "settings.fonts.removeConfirmTitle": "Прибрати «{name}»?",
  "settings.fonts.deleteConfirmBody": "Файл «{path}» буде переміщено до кошика.",
  "settings.fonts.removeConfirmBody":
    "Запис про шрифт буде прибрано з налаштувань Langscape.",
  "settings.fonts.deletedNotice": "Шрифт «{name}» видалено.",
  "settings.fonts.removedNotice": "Шрифт «{name}» прибрано.",
  "settings.fonts.deleteFailedNotice": "Не вдалося видалити шрифт: {error}",
  "settings.lexurgy.heading": "Lexurgy",
  "settings.lexurgy.statusName": "Стан Lexurgy",
  "settings.lexurgy.openReleases": "Відкрити офіційні релізи Lexurgy",
  "settings.lexurgy.testButton": "Перевірити",
  "settings.lexurgy.testSuccess": "Lexurgy працює ({version}).",
  "settings.lexurgy.testFailed": "Перевірка Lexurgy не вдалася: {error}",
  "settings.lexurgy.javaPathName": "Шлях до Java",
  "settings.lexurgy.javaPathDesc":
    "Якщо порожньо, використовується JAVA_HOME або java з PATH.",
  "settings.lexurgy.lexurgyPathName": "Шлях до Lexurgy",
  "settings.lexurgy.lexurgyPathDesc": "Тека встановлення, скрипт bin або .jar.",
  "settings.lexurgy.thirdPartyName": "Стороннє ПЗ",
  "settings.lexurgy.thirdPartyDesc":
    "Lexurgy — окрема програма під ліцензією GPL-3.0, яка не входить до складу Langscape.",
  "settings.lexurgy.desktopOnly":
    "Lexurgy та рецепти звукових змін доступні лише на комп'ютері.",
  "settings.lexurgy.getJava": "Завантажити Java",

  // Fonts
  "fonts.picker.title": "Вставити текст власним шрифтом",
  "fonts.picker.desc":
    "Виберіть шрифт зі сховища. Вставлена розмітка працює в Живому перегляді, Режимі читання та експортованому HTML.",
  "fonts.picker.filterPlaceholder": "Фільтр шрифтів…",
  "fonts.picker.noMatches": "Відповідних шрифтів не знайдено.",
  "fonts.picker.empty":
    "Шрифтів поки не знайдено. Помістіть файл .ttf/.otf/.woff/.woff2 у будь-яке місце сховища.",
  "fonts.picker.vaultFont": "шрифт сховища",
  "fonts.picker.webFont": "вебшрифт",
  "fonts.render.editPlaceholderTitle": "Редагувати текст ({name})",
  "fonts.render.typeToPreview": "Введіть текст для попереднього перегляду…",
  "fonts.manager.fileNotFound": "Файл власного шрифту не знайдено: {path}",
  "fonts.manager.couldNotRead": "Не вдалося прочитати {path}: {error}",
  "fonts.manager.sourceUnreadable": "Не вдалося прочитати джерело шрифту.",
  "fonts.manager.unknownError": "Невідома помилка шрифту",

  // Path picker
  "pathPicker.noMatches": "Немає збігів",
  "pathPicker.create": "Створити «{path}»",

  // Syntax trees
  "tree.addChildNode": "Додати дочірній вузол",
  "tree.addSubtext": "Додати підпис",
  "tree.editSubtext": "Редагувати підпис",
  "tree.addNodeSubtextAria": "Додати підпис вузла",
  "tree.editNodeSubtextAria": "Редагувати підпис вузла",
  "tree.subtextPlaceholder": "ознака",
  "tree.deleteNode": "Видалити вузол",
  "tree.deleteTree": "Видалити дерево",
  "tree.alignLeft": "Вирівняти дерево ліворуч",
  "tree.alignCenter": "Вирівняти дерево по центру",
  "tree.confirmDeleteTitle": "Видалити піддерево?",
  "tree.thisNode": "цей вузол",
  "tree.confirmDeleteBodyOne": "Видалити «{label}» та 1 його нащадка?",
  "tree.confirmDeleteBodyMany": "Видалити «{label}» та всіх його нащадків ({count})?",
  "tree.drag.hint": "Перетягніть на мітку або бічну позначку",
  "tree.drag.child": "Додати останнім дочірнім",
  "tree.drag.before": "Вставити перед",
  "tree.drag.after": "Вставити після",

  // Tables
  "table.error.cursorNotInTable": "Спочатку поставте курсор у таблицю Markdown.",
  "table.error.selectionOutsideTable":
    "Виділення має залишатися в межах однієї таблиці Markdown.",
  "table.error.selectAtLeastTwo":
    "Виділіть щонайменше дві клітинки для об'єднання.",
  "table.error.notMerged": "Ця клітинка не об'єднана.",
  "table.error.noCellLeft": "Ліворуч немає клітинки.",
  "table.error.noCellRight": "Праворуч немає клітинки.",
  "table.error.noCellUp": "Зверху немає клітинки.",
  "table.error.noCellDown": "Знизу немає клітинки.",

  // Sound changes & test bench
  "soundchange.viewTitle": "Звукові зміни",
  "soundchange.notChecked": "Не перевірено",
  "soundchange.resizerAria": "Змінити розмір тестового стенду",
  "soundchange.resizerTitle":
    "Перетягніть, щоб змінити розмір тестового стенду · подвійний клік для скидання",
  "soundchange.compiles": "Компілюється",
  "soundchange.validLexurgy": "Коректний Lexurgy",
  "soundchange.errorStatus": "Помилка",
  "soundchange.errorStatusLine": "Помилка · рядок {line}",
  "soundchange.invalidFile": "Некоректний файл Lexurgy",
  "soundchange.lineLabel": "Рядок {line}",
  "soundchange.lineError": "Рядок {line}: {message}",
  "soundchange.clickToJumpError": "Натисніть, щоб перейти до помилки",
  "soundchange.testBench": "Тестовий стенд",
  "soundchange.runAria": "Застосувати звукові зміни до тестових слів",
  "soundchange.run": "Запустити",
  "soundchange.running": "Виконується…",
  "soundchange.docsAria": "Відкрити документацію Lexurgy",
  "soundchange.docs": "Довідка",
  "soundchange.openDocsFailed": "Не вдалося відкрити вкладку «Довідка Lexurgy».",
  "soundchange.words": "Слова",
  "soundchange.fromRule": "З правила",
  "soundchange.allRules": "Усі правила",
  "soundchange.stopBefore": "Зупинити до",
  "soundchange.endOfFile": "Кінець файлу",
  "soundchange.traceAppliedRules": "Відстежувати застосовані правила",
  "soundchange.checkingLexurgy": "Перевірка Lexurgy…",
  "soundchange.lexurgyReady": "Lexurgy готовий",
  "soundchange.lexurgyReadyVersion": "Lexurgy готовий · {version}",
  "soundchange.lexurgyNotFound": "Lexurgy не знайдено",
  "soundchange.lexurgyUnavailable": "Lexurgy недоступний",
  "soundchange.enterWordError": "Введіть принаймні одне слово для перевірки.",
  "soundchange.tooManyWordsError":
    "Забагато слів ({count}); ліміт тестового стенду — {max}.",
  "soundchange.emptyFileError": "Файл звукових змін порожній.",
  "soundchange.lexurgyRequired": "Потрібен Lexurgy",
  "soundchange.whatIsLexurgy": "Що таке Lexurgy?",
  "soundchange.tableInput": "Вхід",
  "soundchange.tableOutput": "Вихід",
  "soundchange.tableTrace": "Трасування",
  "soundchange.showTraceForAria": "Показати трасування для {word}",
  "soundchange.noTraceCollected":
    "Для цього запуску трасування не зібрано. Запустіть ще раз з увімкненим параметром «Відстежувати застосовані правила».",
  "soundchange.noRulesChanged": "Жодне правило не змінило вибрані слова.",
  "soundchange.scrollTraceLeft": "Прокрутити трасування ліворуч",
  "soundchange.scrollTraceRight": "Прокрутити трасування праворуч",
  "soundchange.traceTableAria":
    "Таблиця трасування; прокрутіть горизонтально, щоб побачити більше слів",
  "soundchange.traceTableTitle":
    "Прокрутіть горизонтально, щоб побачити більше слів",
  "soundchange.tableIteration": "Ітерація",

  // Lexurgy docs & environment
  "lexurgy.setupHint":
    "Завантажте та розпакуйте офіційний CLI Lexurgy самостійно, а потім вкажіть шлях до Lexurgy у налаштуваннях Langscape або додайте lexurgy до PATH.",
  "lexurgy.docs.title": "Довідка Lexurgy",
  "lexurgy.docs.contents": "Зміст",
  "lexurgy.docs.jumpToSection": "Перейти до розділу",
  "lexurgy.docs.viewOnline": "Відкрити онлайн",
  "lexurgy.docs.loading": "Завантаження документації Lexurgy…",
  "lexurgy.docs.loadFailed":
    "Не вдалося завантажити документацію Lexurgy. Перевірте з'єднання, спробуйте ще раз або натисніть «Відкрити онлайн».",
  "lexurgy.docs.inputWords": "Вхідні слова",
  "lexurgy.docs.examplesUnavailable": "Приклади недоступні на цій вкладці. ",
  "lexurgy.docs.viewInteractiveOnline": "Відкрити інтерактивні приклади онлайн",
  "lexurgy.docs.noArticle": "Офіційний посібник не повернув статтю.",
  "lexurgy.error.desktopOnly": "Lexurgy доступний лише на комп'ютері.",
  "lexurgy.error.javaNotFound":
    "Java не знайдено. Для Lexurgy рекомендовано Java 17 або новішої версії. Встановіть JRE, а потім вкажіть шлях у налаштуваннях Langscape (або додайте java до PATH).",
  "lexurgy.error.configuredPathUnusable":
    "Налаштований шлях до Lexurgy непридатний для використання: {path}",
  "lexurgy.error.notFound":
    "Lexurgy не знайдено. Завантажте й розпакуйте офіційний CLI окремо або вкажіть наявну інсталяцію в налаштуваннях Langscape.",
  "lexurgy.error.notInstalled": "Lexurgy не встановлено.",
  "lexurgy.error.notInstalledHint":
    "Lexurgy не встановлено. Завантажте його окремо, а потім вкажіть шлях у налаштуваннях Langscape.",
  "lexurgy.error.serverStopped": "Сервер Lexurgy зупинено.",
  "lexurgy.error.startTimeout":
    "Lexurgy не запустився за {seconds} с. Перевірте шляхи до Java та Lexurgy в налаштуваннях Langscape.",
  "lexurgy.error.responseTimeout":
    "Lexurgy не відповідав довше {seconds} с. Процес перезапущено.",
  "lexurgy.error.unexpectedApplyResponse":
    "Lexurgy повернув неочікувану відповідь на запит застосування правил.",
  "lexurgy.error.writeFailed": "Не вдалося передати дані в Lexurgy: {error}",
  "lexurgy.error.exitedUnexpectedly":
    "Процес Lexurgy несподівано завершився ({reason}). Перевірте коректність встановлення Java та Lexurgy.",
  "lexurgy.error.unknownReason": "невідомо",
  "lexurgy.error.commandNotFound":
    "Команду «{command}» не знайдено. Встановіть Lexurgy або вкажіть шляхи до Java та Lexurgy в налаштуваннях.",
  "lexurgy.error.couldNotStart":
    "Не вдалося запустити Lexurgy ({command}): {error}",
  "lexurgy.error.unknownProtocolError": "Невідома помилка Lexurgy",
  "lexurgy.install.onPath": "Lexurgy у PATH ({path})",
  "lexurgy.install.existing": "Наявний Lexurgy",
  "lexurgy.install.existingVersion": "Наявний Lexurgy {version}",
  "lexurgy.install.jar": "Lexurgy .jar ({path})",
  "lexurgy.install.executable": "Виконуваний файл Lexurgy ({path})",

  // Recipes
  "recipe.title": "Рецепт звукових змін",
  "recipe.subtitle":
    "Застосуйте впорядкований набір звукових змін до властивості ваших нотаток зі словами.",
  "recipe.settingsAria": "Налаштування рецепта",
  "recipe.section.inputTitle": "Вхід",
  "recipe.section.inputHint":
    "Виберіть теку, а потім перетворіть назви нотаток або текстову властивість.",
  "recipe.inputFolder": "Вхідна тека",
  "recipe.chooseInputFolder": "Вибрати вхідну теку",
  "recipe.property": "Властивість",
  "recipe.section.changesTitle": "Звукові зміни",
  "recipe.section.changesHint":
    "Файли виконуються згори вниз. На кожному кроці можна пропустити окремі правила.",
  "recipe.addSoundChangesButton": "Додати звукові зміни…",
  "recipe.addSoundChangesTitle": "Додати звукові зміни",
  "recipe.section.outputTitle": "Вихід",
  "recipe.section.outputHint":
    "Записує копії відповідних нотаток в окрему теку. Кожен запуск замінює вихідні нотатки з такими самими назвами файлів.",
  "recipe.outputFolder": "Вихідна тека",
  "recipe.chooseOutputFolder": "Вибрати вихідну теку",
  "recipe.runButton": "Запустити рецепт",
  "recipe.recovery.title": "Не вдалося прочитати цей рецепт",
  "recipe.recovery.desc":
    "Файли рецептів використовують JSON, а не YAML. Виправте вихідний код нижче або очистьте його, щоб почати спочатку. Нічого не зберігається, доки ви не застосуєте коректний код.",
  "recipe.recovery.sourceAria": "Вихідний код рецепта",
  "recipe.recovery.applySource": "Застосувати код",
  "recipe.vaultRoot": "Корінь сховища (/)",
  "recipe.chooseFolder": "Вибрати теку…",
  "recipe.folderAriaValue": "{label}: {path}",
  "recipe.searchFoldersOrNew": "Пошук тек або введення нового шляху…",
  "recipe.searchFolders": "Пошук тек…",
  "recipe.searchLscFiles": "Пошук файлів .lsc…",
  "recipe.choosePropertyOption": "Виберіть назву або властивість…",
  "recipe.noteTitleOption": "Назва нотатки (ім'я файлу)",
  "recipe.hint.titleTarget":
    "Змінює ім'я файлу кожної копії, не змінюючи її вмісту.",
  "recipe.hint.findingProperties": "Пошук текстових властивостей…",
  "recipe.hint.propertyUnavailable": "«{property}» недоступна в цій теці.",
  "recipe.hint.noPropertiesFound":
    "У нотатках цієї теки не знайдено непорожніх текстових властивостей.",
  "recipe.hint.chooseInputForProperties":
    "Виберіть вхідну теку, щоб побачити її текстові властивості.",
  "recipe.hint.addLscToRun":
    "Додайте принаймні один файл .lsc, щоб запустити рецепт.",
  "recipe.moveChangeUp": "Перемістити {path} (крок {step}) вгору",
  "recipe.moveChangeDown": "Перемістити {path} (крок {step}) вниз",
  "recipe.removeChange": "Прибрати {path} (крок {step})",
  "recipe.rulesSkipped": " · пропущено: {count}",
  "recipe.readingRules": "Читання правил…",
  "recipe.uncheckRuleHint":
    "Зніміть прапорець із правила, щоб пропустити його на цьому кроці.",
  "recipe.noNamedRules": "У цьому файлі не знайдено іменованих правил.",
  "recipe.savedRulesMissing": "Збережені правила більше не знайдено: {rules}.",
  "recipe.clearMissingRules": "Очистити відсутні правила",
  "recipe.blocker.chooseInput": "Виберіть вхідну теку.",
  "recipe.blocker.findingProperties": "Пошук властивостей…",
  "recipe.blocker.couldNotReadProperties":
    "Не вдалося прочитати властивості з вхідної теки.",
  "recipe.blocker.chooseProperty":
    "Виберіть назву нотатки або текстову властивість.",
  "recipe.blocker.addChange": "Додайте файл звукових змін.",
  "recipe.blocker.chooseOutput": "Виберіть вихідну теку.",
  "recipe.blocker.sameFolders":
    "Виберіть вихідну теку, відмінну від вхідної.",
  "recipe.status.running": "Виконання рецепта…",
  "recipe.status.waiting": "Очікування попереднього запуску…",
  "recipe.status.ready": "Готово до запуску.",
  "recipe.result.wroteOne": "Записано 1 нотатку.",
  "recipe.result.wroteMany": "Записано нотаток: {count}.",
  "recipe.result.wroteOneWithSkipped": "Записано 1 нотатку · пропущено: {skipped}.",
  "recipe.result.wroteManyWithSkipped":
    "Записано нотаток: {count} · пропущено: {skipped}.",
  "recipe.error.noLscFiles": "Файлів .lsc у сховищі не знайдено.",
  "recipe.error.lscNotFound": "Цей файл звукових змін не знайдено.",
  "recipe.error.chooseFolders":
    "Виберіть вхідну та вихідну теки перед запуском рецепта.",
  "recipe.error.chooseProperty":
    "Виберіть назву нотатки або текстову властивість frontmatter перед запуском рецепта.",
  "recipe.error.addChange":
    "Додайте файл звукових змін перед запуском рецепта.",
  "recipe.error.differentFolders":
    "Вхідна та вихідна теки рецепта повинні відрізнятися.",
  "recipe.error.lscMissing": "Файл звукових змін (.lsc) не знайдено.",
  "recipe.error.lexurgyResultCount":
    "Lexurgy не повернув по одному текстовому результату для кожного з вхідних значень ({count}).",
  "recipe.error.inputFolderMissing": "Вхідна тека «{path}» не існує.",
  "recipe.error.invalidVaultPath": "Неприпустимий шлях у сховищі: «{path}».",
  "recipe.error.outputFolderOccupied":
    "Шлях вихідної теки «{path}» зайнятий файлом.",
  "recipe.error.duplicateOutput":
    "Більше ніж одна вхідна нотатка створить файл «{path}».",
  "recipe.error.outputNotOrdinaryFile":
    "Вихідний шлях «{path}» не є звичайним файлом; рецепт не замінюватиме його.",
  "recipe.error.outputNotWritableNote":
    "Вихідний шлях «{path}» уже існує, але не є доступною для запису нотаткою Markdown.",
  "recipe.error.invalidTitleEmpty":
    "Неприпустима назва нотатки {title}: вона порожня або містить лише пробіли.",
  "recipe.error.invalidTitleDot":
    "Неприпустима назва нотатки {title}: вона починається з крапки, а Obsidian вважає такі файли прихованими.",
  "recipe.error.invalidTitleIllegalChar":
    "Неприпустима назва нотатки {title}: містить символ, заборонений в іменах файлів.",
  "recipe.error.invalidTitleReserved":
    "Неприпустима назва нотатки {title}: це зарезервоване ім'я пристрою.",
  "recipe.error.invalidTitleTooLong":
    "Неприпустима назва нотатки {title}: ім'я файлу перевищує 255 байтів.",
  "recipe.error.yamlLocateFailed": "Не вдалося знайти вибране значення YAML.",
  "recipe.error.yamlAnchorReferenced":
    "Вибране значення YAML є якорем, який використовується в іншому місці нотатки.",
  "recipe.error.yamlReplaceFailed":
    "Не вдалося безпечно замінити вибраний текст YAML.",
  "recipe.error.folderIsLink":
    "Тека «{path}» є посиланням. Натомість виберіть її початкове розташування.",
  "recipe.error.folderOccupied": "Шлях теки «{path}» зайнятий файлом.",
  "recipe.error.folderNestedVault":
    "Тека «{path}» належить іншому сховищу Obsidian.",
  "recipe.error.disabledRuleNotFound":
    "Вимкнене правило «{name}» не знайдено.",
  "recipe.error.ambiguousRuleBody":
    "Не вдається визначити тіло правила «{name}» у рядку {line}.",
  "recipe.error.invalidJson": "Некоректний JSON рецепта: {error}",
  "recipe.error.expectedObject": "Некоректний рецепт: очікувався об'єкт JSON.",
  "recipe.error.invalidTarget":
    'Некоректний рецепт: поле target, якщо задано, має дорівнювати "title".',
  "recipe.error.invalidFolders":
    'Некоректний рецепт: inputFolder і outputFolder мають бути шляхами ("/" для кореня сховища) або null.',
  "recipe.error.invalidProperty":
    "Некоректний рецепт: поле property має бути текстом.",
  "recipe.error.invalidChanges":
    "Некоректний рецепт: поле changes має бути масивом.",
  "recipe.error.invalidChangeItem":
    "Некоректний рецепт: крок {index} потребує шляху до файлу та масиву disabledRules із назвами правил.",

  // Starter vault / demo
  "demo.noticeDesktop":
    "Стартове сховище Langscape створено. Відкрийте Demo.recipe та натисніть «Запустити рецепт».",
  "demo.noticeMobile":
    "Стартове сховище Langscape створено. Спробуйте демо-нотатки зі шрифтами та синтаксичними деревами.",
  "demo.tree.heading": "Синтаксичні дерева",
  "demo.tree.intro": "Дерево розміщується в окремому рядку Markdown:",
  "demo.tree.desktopTip":
    "Шрифти відображаються всередині міток вузлів. Наведіть курсор на вузол для кнопок додавання й видалення, натисніть на мітку, щоб перейменувати її, перетягніть вузол для переміщення його піддерева та скористайтеся перемикачем угорі праворуч для вирівнювання дерева.",
  "demo.tree.mobileTip":
    "Шрифти відображаються всередині міток вузлів. Перейдіть у Режим читання, щоб побачити відмальоване дерево.",
  "demo.font.heading": "Власні системи письма",
  "demo.font.intro1":
    "Langscape завантажує будь-який файл `.ttf`, `.otf`, `.woff` або `.woff2` у сховищі та призначає йому сімейство CSS.",
  "demo.font.intro2":
    "Використовуйте вбудований синтаксис нижче в Живому перегляді або Режимі читання:",
  "demo.font.rendersAs":
    "`{Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}` відображається як {Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}.",
  "demo.font.frontmatterIntro":
    "Щоб задати шрифт для всієї нотатки, використайте frontmatter:",
  "demo.font.commandTip":
    "Спробуйте команду **Langscape: {command}**, щоб вибрати шрифт візуально.",
  "demo.readme.heading": "Демо Langscape",
  "demo.readme.intro":
    "Цю теку створено командою **Langscape: {command}**.",
  "demo.readme.recipeItem":
    "- `Recipes/Demo.recipe` — застосовує зміни Lexurgy до властивості `word`.",
  "demo.readme.protoItem":
    "- `Words/Proto` — по одній нотатці на праслово з полем `word:` у frontmatter.",
  "demo.readme.changesItem":
    "- `Changes/Demo.lsc` — звукові зміни Lexurgy.",
  "demo.readme.fontFileItem":
    "- `Fonts/NotoSansGothic-Regular.ttf` — шрифт під ліцензією OFL для демонстрації шрифтів.",
  "demo.readme.fontDemoItem":
    "- `Notes/Font demo.md` — вбудовані приклади `{nickname: text}`.",
  "demo.readme.treeDemoItem":
    "- `Notes/Tree demo.md` — синтаксичне дерево зі шрифтом усередині мітки вузла.",
  "demo.readme.runTip":
    "Відкрийте рецепт і натисніть **{runButton}**. Копії з'являться в `Words/Modern`; прамовні нотатки залишаться незмінними.",
  "demo.readme.installTip":
    "Встановіть офіційний CLI Lexurgy окремо, а потім додайте його до PATH або налаштуйте в параметрах Langscape.",
  "demo.proto.apaDesc": "Реконструйована праформа, що використовується в демонстраційному рецепті.",
};
