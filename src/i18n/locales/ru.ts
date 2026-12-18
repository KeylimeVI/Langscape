import type { TranslationCatalog } from "../types";

export const ru: TranslationCatalog = {
  // Common
  "common.cancel": "Отмена",
  "common.ok": "ОК",
  "common.continue": "Продолжить",
  "common.save": "Сохранить",
  "common.delete": "Удалить",
  "common.remove": "Убрать",
  "common.insert": "Вставить",
  "common.search": "Поиск",
  "common.settings": "Настройки",
  "common.advanced": "Дополнительно",
  "common.retry": "Повторить",
  "common.back": "Назад",
  "common.checking": "Проверка…",
  "common.notFound": "не найдено",

  // Commands
  "commands.insertFontSpan": "Вставить текст пользовательским шрифтом",
  "commands.insertSyntaxTree": "Вставить синтаксическое дерево",
  "commands.mergeTableCells": "Объединить ячейки таблицы",
  "commands.splitTableCell": "Разделить объединённую ячейку таблицы",
  "commands.rescanFonts": "Пересканировать шрифты хранилища",
  "commands.createStarterVault": "Создать стартовое хранилище",
  "commands.openSettings": "Открыть настройки",
  "commands.createSoundChangeFile": "Создать файл звуковых изменений",
  "commands.createRecipe": "Создать рецепт",

  // Context menus
  "menus.syntaxTree": "Синтаксическое дерево",
  "menus.newLexurgyFile": "Новый файл Lexurgy",
  "menus.newRecipe": "Новый рецепт",
  "menus.mergeCells": "Объединить ячейки",
  "menus.splitCells": "Разделить ячейки",

  // Notices & desktop defaults
  "notices.openMarkdownForFont":
    "Откройте заметку Markdown, чтобы вставить текст пользовательским шрифтом.",
  "notices.noFontsLoaded":
    "Шрифты не загружены. Поместите файл шрифта в любое место хранилища.",
  "notices.openMarkdownForTree":
    "Откройте заметку Markdown, чтобы вставить синтаксическое дерево.",
  "notices.loadedFontsOne": "Langscape загрузил 1 шрифт.",
  "notices.loadedFontsMany": "Langscape загрузил шрифтов: {count}.",
  "notices.createStarterVaultFailed":
    "Не удалось создать стартовое хранилище: {error}",
  "notices.createFileFailed": "Не удалось создать файл .{extension}: {error}",
  "desktop.defaultSoundChangeFileName": "Звуковые изменения",
  "desktop.defaultRecipeFileName": "Рецепт",

  // Settings
  "settings.fonts.heading": "Шрифты",
  "settings.fonts.vaultFontsName": "Шрифты хранилища",
  "settings.fonts.vaultFontsDesc":
    "Шрифты обнаруживаются по всему хранилищу. Задайте короткий псевдоним, чтобы использовать {nickname: text} в заметках.",
  "settings.fonts.rescan": "Пересканировать",
  "settings.fonts.discoveredName": "Найденные шрифты",
  "settings.fonts.loadedOne": "Загружен 1 шрифт.",
  "settings.fonts.loadedMany": "Загружено шрифтов: {count}.",
  "settings.fonts.empty":
    "Шрифты не найдены. Поместите файл .ttf/.otf/.woff/.woff2 в любое место хранилища, затем нажмите «Пересканировать».",
  "settings.fonts.sourceVault": "хранилище",
  "settings.fonts.sourceWeb": "веб",
  "settings.fonts.loadError": "Не удалось загрузить шрифт: {error}",
  "settings.fonts.setNicknameAria": "Задать псевдоним шрифта",
  "settings.fonts.moreOptionsAria": "Дополнительные параметры для {name}",
  "settings.fonts.disableHeaderBold": "Отключить жирный шрифт в заголовках",
  "settings.fonts.deleteFontAria": "Удалить шрифт",
  "settings.fonts.removeFontAria": "Убрать шрифт",
  "settings.fonts.nicknameModalTitle": "Псевдоним шрифта",
  "settings.fonts.nicknameModalDesc":
    "Короткий код для {nickname: text}. Используйте буквы, цифры, подчёркивания или дефисы; оставьте пустым, чтобы использовать название шрифта.",
  "settings.fonts.nicknameInvalid":
    "Псевдоним может содержать только буквы, цифры, подчёркивания и дефисы.",
  "settings.fonts.nicknameInUse": "Этот псевдоним шрифта уже используется.",
  "settings.fonts.deleteConfirmTitle": "Удалить «{name}»?",
  "settings.fonts.removeConfirmTitle": "Убрать «{name}»?",
  "settings.fonts.deleteConfirmBody": "Файл «{path}» будет перемещён в корзину.",
  "settings.fonts.removeConfirmBody":
    "Запись о шрифте будет убрана из настроек Langscape.",
  "settings.fonts.deletedNotice": "Шрифт «{name}» удалён.",
  "settings.fonts.removedNotice": "Шрифт «{name}» убран.",
  "settings.fonts.deleteFailedNotice": "Не удалось удалить шрифт: {error}",
  "settings.lexurgy.heading": "Lexurgy",
  "settings.lexurgy.statusName": "Статус Lexurgy",
  "settings.lexurgy.openReleases": "Открыть официальные релизы Lexurgy",
  "settings.lexurgy.testButton": "Проверить",
  "settings.lexurgy.testSuccess": "Lexurgy работает ({version}).",
  "settings.lexurgy.testFailed": "Проверка Lexurgy не удалась: {error}",
  "settings.lexurgy.javaPathName": "Путь к Java",
  "settings.lexurgy.javaPathDesc":
    "Если пусто, используется JAVA_HOME или java из PATH.",
  "settings.lexurgy.lexurgyPathName": "Путь к Lexurgy",
  "settings.lexurgy.lexurgyPathDesc": "Папка установки, скрипт bin или .jar.",
  "settings.lexurgy.thirdPartyName": "Стороннее ПО",
  "settings.lexurgy.thirdPartyDesc":
    "Lexurgy — отдельная программа под лицензией GPL-3.0, не входящая в состав Langscape.",
  "settings.lexurgy.desktopOnly":
    "Lexurgy и рецепты звуковых изменений доступны только на компьютере.",
  "settings.lexurgy.getJava": "Скачать Java",

  // Fonts
  "fonts.picker.title": "Вставить текст пользовательским шрифтом",
  "fonts.picker.desc":
    "Выберите шрифт из хранилища. Вставленная разметка работает в Динамическом просмотре, Режиме чтения и экспортированном HTML.",
  "fonts.picker.filterPlaceholder": "Фильтр шрифтов…",
  "fonts.picker.noMatches": "Подходящих шрифтов не найдено.",
  "fonts.picker.empty":
    "Шрифты пока не найдены. Поместите файл .ttf/.otf/.woff/.woff2 в любое место хранилища.",
  "fonts.picker.vaultFont": "шрифт хранилища",
  "fonts.picker.webFont": "веб-шрифт",
  "fonts.render.editPlaceholderTitle": "Редактировать текст ({name})",
  "fonts.render.typeToPreview": "Введите текст для предпросмотра…",
  "fonts.manager.fileNotFound": "Файл пользовательского шрифта не найден: {path}",
  "fonts.manager.couldNotRead": "Не удалось прочитать {path}: {error}",
  "fonts.manager.sourceUnreadable": "Не удалось прочитать источник шрифта.",
  "fonts.manager.unknownError": "Неизвестная ошибка шрифта",

  // Path picker
  "pathPicker.noMatches": "Нет совпадений",
  "pathPicker.create": "Создать «{path}»",

  // Syntax trees
  "tree.addChildNode": "Добавить дочерний узел",
  "tree.addSubtext": "Добавить подпись",
  "tree.editSubtext": "Изменить подпись",
  "tree.addNodeSubtextAria": "Добавить подпись узла",
  "tree.editNodeSubtextAria": "Изменить подпись узла",
  "tree.subtextPlaceholder": "признак",
  "tree.deleteNode": "Удалить узел",
  "tree.deleteTree": "Удалить дерево",
  "tree.alignLeft": "Выровнять дерево по левому краю",
  "tree.alignCenter": "Выровнять дерево по центру",
  "tree.confirmDeleteTitle": "Удалить поддерево?",
  "tree.thisNode": "этот узел",
  "tree.confirmDeleteBodyOne": "Удалить «{label}» и 1 его потомка?",
  "tree.confirmDeleteBodyMany": "Удалить «{label}» и всех его потомков ({count})?",
  "tree.drag.hint": "Перетащите на метку или боковую отметку",
  "tree.drag.child": "Добавить последним потомком",
  "tree.drag.before": "Вставить перед",
  "tree.drag.after": "Вставить после",

  // Tables
  "table.error.cursorNotInTable": "Сначала поместите курсор в таблицу Markdown.",
  "table.error.selectionOutsideTable":
    "Выделение должно находиться внутри одной таблицы Markdown.",
  "table.error.selectAtLeastTwo":
    "Выберите не менее двух ячеек для объединения.",
  "table.error.notMerged": "Эта ячейка не объединена.",
  "table.error.noCellLeft": "Слева нет ячейки.",
  "table.error.noCellRight": "Справа нет ячейки.",
  "table.error.noCellUp": "Сверху нет ячейки.",
  "table.error.noCellDown": "Снизу нет ячейки.",

  // Sound changes & test bench
  "soundchange.viewTitle": "Звуковые изменения",
  "soundchange.notChecked": "Не проверено",
  "soundchange.resizerAria": "Изменить размер тестового стенда",
  "soundchange.resizerTitle":
    "Перетащите, чтобы изменить размер тестового стенда · двойной щелчок для сброса",
  "soundchange.compiles": "Компилируется",
  "soundchange.validLexurgy": "Корректный Lexurgy",
  "soundchange.errorStatus": "Ошибка",
  "soundchange.errorStatusLine": "Ошибка · строка {line}",
  "soundchange.invalidFile": "Некорректный файл Lexurgy",
  "soundchange.lineLabel": "Строка {line}",
  "soundchange.lineError": "Строка {line}: {message}",
  "soundchange.clickToJumpError": "Нажмите, чтобы перейти к ошибке",
  "soundchange.testBench": "Тестовый стенд",
  "soundchange.runAria": "Применить звуковые изменения к тестовым словам",
  "soundchange.run": "Запустить",
  "soundchange.running": "Выполняется…",
  "soundchange.docsAria": "Открыть документацию Lexurgy",
  "soundchange.docs": "Справка",
  "soundchange.openDocsFailed": "Не удалось открыть вкладку «Справка Lexurgy».",
  "soundchange.words": "Слова",
  "soundchange.fromRule": "С правила",
  "soundchange.allRules": "Все правила",
  "soundchange.stopBefore": "Остановить до",
  "soundchange.endOfFile": "Конец файла",
  "soundchange.traceAppliedRules": "Отслеживать применённые правила",
  "soundchange.checkingLexurgy": "Проверка Lexurgy…",
  "soundchange.lexurgyReady": "Lexurgy готов",
  "soundchange.lexurgyReadyVersion": "Lexurgy готов · {version}",
  "soundchange.lexurgyNotFound": "Lexurgy не найден",
  "soundchange.lexurgyUnavailable": "Lexurgy недоступен",
  "soundchange.enterWordError": "Введите хотя бы одно слово для проверки.",
  "soundchange.tooManyWordsError":
    "Слишком много слов ({count}); лимит тестового стенда — {max}.",
  "soundchange.emptyFileError": "Файл звуковых изменений пуст.",
  "soundchange.lexurgyRequired": "Требуется Lexurgy",
  "soundchange.whatIsLexurgy": "Что такое Lexurgy?",
  "soundchange.tableInput": "Ввод",
  "soundchange.tableOutput": "Вывод",
  "soundchange.tableTrace": "Трассировка",
  "soundchange.showTraceForAria": "Показать трассировку для {word}",
  "soundchange.noTraceCollected":
    "Для этого запуска трассировка не собрана. Запустите снова с включённым параметром «Отслеживать применённые правила».",
  "soundchange.noRulesChanged": "Ни одно правило не изменило выбранные слова.",
  "soundchange.scrollTraceLeft": "Прокрутить трассировку влево",
  "soundchange.scrollTraceRight": "Прокрутить трассировку вправо",
  "soundchange.traceTableAria":
    "Таблица трассировки; прокрутите по горизонтали, чтобы увидеть больше слов",
  "soundchange.traceTableTitle":
    "Прокрутите по горизонтали, чтобы увидеть больше слов",
  "soundchange.tableIteration": "Итерация",

  // Lexurgy docs & environment
  "lexurgy.setupHint":
    "Скачайте и распакуйте официальный CLI Lexurgy самостоятельно, затем укажите путь к Lexurgy в настройках Langscape или добавьте lexurgy в PATH.",
  "lexurgy.docs.title": "Справка Lexurgy",
  "lexurgy.docs.contents": "Содержание",
  "lexurgy.docs.jumpToSection": "Перейти к разделу",
  "lexurgy.docs.viewOnline": "Открыть онлайн",
  "lexurgy.docs.loading": "Загрузка документации Lexurgy…",
  "lexurgy.docs.loadFailed":
    "Не удалось загрузить документацию Lexurgy. Проверьте подключение, повторите попытку или нажмите «Открыть онлайн».",
  "lexurgy.docs.inputWords": "Входные слова",
  "lexurgy.docs.examplesUnavailable": "Примеры недоступны на этой вкладке. ",
  "lexurgy.docs.viewInteractiveOnline": "Открыть интерактивные примеры онлайн",
  "lexurgy.docs.noArticle": "Официальное руководство не вернуло статью.",
  "lexurgy.error.desktopOnly": "Lexurgy доступен только на компьютере.",
  "lexurgy.error.javaNotFound":
    "Java не найдена. Для Lexurgy рекомендуется Java 17 или новее. Установите JRE, затем укажите путь в настройках Langscape (или добавьте java в PATH).",
  "lexurgy.error.configuredPathUnusable":
    "Указанный путь к Lexurgy непригоден для использования: {path}",
  "lexurgy.error.notFound":
    "Lexurgy не найден. Скачайте и распакуйте официальный CLI отдельно или укажите существующую установку в настройках Langscape.",
  "lexurgy.error.notInstalled": "Lexurgy не установлен.",
  "lexurgy.error.notInstalledHint":
    "Lexurgy не установлен. Скачайте его отдельно, затем укажите путь в настройках Langscape.",
  "lexurgy.error.serverStopped": "Сервер Lexurgy остановлен.",
  "lexurgy.error.startTimeout":
    "Lexurgy не запустился за {seconds} с. Проверьте пути к Java и Lexurgy в настройках Langscape.",
  "lexurgy.error.responseTimeout":
    "Lexurgy не отвечал дольше {seconds} с. Процесс был перезапущен.",
  "lexurgy.error.unexpectedApplyResponse":
    "Lexurgy вернул неожиданный ответ на запрос применения правил.",
  "lexurgy.error.writeFailed": "Не удалось отправить данные в Lexurgy: {error}",
  "lexurgy.error.exitedUnexpectedly":
    "Процесс Lexurgy неожиданно завершился ({reason}). Проверьте правильность установки Java и Lexurgy.",
  "lexurgy.error.unknownReason": "неизвестно",
  "lexurgy.error.commandNotFound":
    "Команда «{command}» не найдена. Установите Lexurgy или укажите пути к Java и Lexurgy в настройках.",
  "lexurgy.error.couldNotStart":
    "Не удалось запустить Lexurgy ({command}): {error}",
  "lexurgy.error.unknownProtocolError": "Неизвестная ошибка Lexurgy",
  "lexurgy.install.onPath": "Lexurgy в PATH ({path})",
  "lexurgy.install.existing": "Существующий Lexurgy",
  "lexurgy.install.existingVersion": "Существующий Lexurgy {version}",
  "lexurgy.install.jar": "Lexurgy .jar ({path})",
  "lexurgy.install.executable": "Исполняемый файл Lexurgy ({path})",

  // Recipes
  "recipe.title": "Рецепт звуковых изменений",
  "recipe.subtitle":
    "Примените упорядоченный набор звуковых изменений к свойству заметок со словами.",
  "recipe.settingsAria": "Настройки рецепта",
  "recipe.section.inputTitle": "Ввод",
  "recipe.section.inputHint":
    "Выберите папку, затем преобразуйте названия заметок или текстовое свойство.",
  "recipe.inputFolder": "Входная папка",
  "recipe.chooseInputFolder": "Выбрать входную папку",
  "recipe.property": "Свойство",
  "recipe.section.changesTitle": "Звуковые изменения",
  "recipe.section.changesHint":
    "Файлы выполняются сверху вниз. На каждом шаге можно пропустить отдельные правила.",
  "recipe.addSoundChangesButton": "Добавить звуковые изменения…",
  "recipe.addSoundChangesTitle": "Добавить звуковые изменения",
  "recipe.section.outputTitle": "Вывод",
  "recipe.section.outputHint":
    "Записывает копии подходящих заметок в отдельную папку. При каждом запуске заметки с теми же именами файлов перезаписываются.",
  "recipe.outputFolder": "Выходная папка",
  "recipe.chooseOutputFolder": "Выбрать выходную папку",
  "recipe.runButton": "Запустить рецепт",
  "recipe.recovery.title": "Не удалось прочитать этот рецепт",
  "recipe.recovery.desc":
    "Файлы рецептов используют JSON, а не YAML. Исправьте исходный код ниже или очистите его, чтобы начать заново. Изменения не сохраняются, пока вы не примените корректный код.",
  "recipe.recovery.sourceAria": "Исходный код рецепта",
  "recipe.recovery.applySource": "Применить код",
  "recipe.vaultRoot": "Корень хранилища (/)",
  "recipe.chooseFolder": "Выбрать папку…",
  "recipe.folderAriaValue": "{label}: {path}",
  "recipe.searchFoldersOrNew": "Поиск папок или ввод нового пути…",
  "recipe.searchFolders": "Поиск папок…",
  "recipe.searchLscFiles": "Поиск файлов .lsc…",
  "recipe.choosePropertyOption": "Выберите название или свойство…",
  "recipe.noteTitleOption": "Название заметки (имя файла)",
  "recipe.hint.titleTarget":
    "Меняет имя файла каждой копии, не изменяя её содержимое.",
  "recipe.hint.findingProperties": "Поиск текстовых свойств…",
  "recipe.hint.propertyUnavailable": "«{property}» недоступно в этой папке.",
  "recipe.hint.noPropertiesFound":
    "В заметках этой папки не найдено непустых текстовых свойств.",
  "recipe.hint.chooseInputForProperties":
    "Выберите входную папку, чтобы увидеть её текстовые свойства.",
  "recipe.hint.addLscToRun":
    "Добавьте хотя бы один файл .lsc, чтобы запустить рецепт.",
  "recipe.moveChangeUp": "Переместить {path} (шаг {step}) вверх",
  "recipe.moveChangeDown": "Переместить {path} (шаг {step}) вниз",
  "recipe.removeChange": "Убрать {path} (шаг {step})",
  "recipe.rulesSkipped": " · пропущено: {count}",
  "recipe.readingRules": "Чтение правил…",
  "recipe.uncheckRuleHint":
    "Снимите флажок с правила, чтобы пропустить его на этом шаге.",
  "recipe.noNamedRules": "В этом файле не найдено именованных правил.",
  "recipe.savedRulesMissing": "Сохранённые правила больше не найдены: {rules}.",
  "recipe.clearMissingRules": "Очистить отсутствующие правила",
  "recipe.blocker.chooseInput": "Выберите входную папку.",
  "recipe.blocker.findingProperties": "Поиск свойств…",
  "recipe.blocker.couldNotReadProperties":
    "Не удалось прочитать свойства из входной папки.",
  "recipe.blocker.chooseProperty":
    "Выберите название заметки или текстовое свойство.",
  "recipe.blocker.addChange": "Добавьте файл звуковых изменений.",
  "recipe.blocker.chooseOutput": "Выберите выходную папку.",
  "recipe.blocker.sameFolders":
    "Выберите выходную папку, отличную от входной.",
  "recipe.status.running": "Выполнение рецепта…",
  "recipe.status.waiting": "Ожидание предыдущего запуска…",
  "recipe.status.ready": "Готово к запуску.",
  "recipe.result.wroteOne": "Записана 1 заметка.",
  "recipe.result.wroteMany": "Записано заметок: {count}.",
  "recipe.result.wroteOneWithSkipped": "Записана 1 заметка · пропущено: {skipped}.",
  "recipe.result.wroteManyWithSkipped":
    "Записано заметок: {count} · пропущено: {skipped}.",
  "recipe.error.noLscFiles": "Файлы .lsc в хранилище не найдены.",
  "recipe.error.lscNotFound": "Этот файл звуковых изменений не найден.",
  "recipe.error.chooseFolders":
    "Выберите входную и выходную папки перед запуском рецепта.",
  "recipe.error.chooseProperty":
    "Выберите название заметки или текстовое свойство frontmatter перед запуском рецепта.",
  "recipe.error.addChange":
    "Добавьте файл звуковых изменений перед запуском рецепта.",
  "recipe.error.differentFolders":
    "Входная и выходная папки рецепта должны различаться.",
  "recipe.error.lscMissing": "Файл звуковых изменений (.lsc) не найден.",
  "recipe.error.lexurgyResultCount":
    "Lexurgy вернул не по одному текстовому результату для каждого из входных значений ({count}).",
  "recipe.error.inputFolderMissing": "Входная папка «{path}» не существует.",
  "recipe.error.invalidVaultPath": "Недопустимый путь в хранилище: «{path}».",
  "recipe.error.outputFolderOccupied":
    "Путь выходной папки «{path}» занят файлом.",
  "recipe.error.duplicateOutput":
    "Более одной входной заметки создадут файл «{path}».",
  "recipe.error.outputNotOrdinaryFile":
    "Выходной путь «{path}» не является обычным файлом; рецепт не станет его заменять.",
  "recipe.error.outputNotWritableNote":
    "Выходной путь «{path}» уже существует, но не является доступной для записи заметкой Markdown.",
  "recipe.error.invalidTitleEmpty":
    "Недопустимое название заметки {title}: оно пустое или состоит только из пробелов.",
  "recipe.error.invalidTitleDot":
    "Недопустимое название заметки {title}: оно начинается с точки, а Obsidian считает такие файлы скрытыми.",
  "recipe.error.invalidTitleIllegalChar":
    "Недопустимое название заметки {title}: содержит символ, недопустимый в именах файлов.",
  "recipe.error.invalidTitleReserved":
    "Недопустимое название заметки {title}: это зарезервированное имя устройства.",
  "recipe.error.invalidTitleTooLong":
    "Недопустимое название заметки {title}: имя файла превышает 255 байт.",
  "recipe.error.yamlLocateFailed": "Не удалось найти выбранное значение YAML.",
  "recipe.error.yamlAnchorReferenced":
    "Выбранное значение YAML является якорем, используемым в другом месте заметки.",
  "recipe.error.yamlReplaceFailed":
    "Не удалось безопасно заменить выбранный текст YAML.",
  "recipe.error.folderIsLink":
    "Папка «{path}» является ссылкой. Выберите её исходное расположение.",
  "recipe.error.folderOccupied": "Путь папки «{path}» занят файлом.",
  "recipe.error.folderNestedVault":
    "Папка «{path}» принадлежит другому хранилищу Obsidian.",
  "recipe.error.disabledRuleNotFound":
    "Отключённое правило «{name}» не найдено.",
  "recipe.error.ambiguousRuleBody":
    "Не удаётся определить тело правила «{name}» в строке {line}.",
  "recipe.error.invalidJson": "Некорректный JSON рецепта: {error}",
  "recipe.error.expectedObject": "Некорректный рецепт: ожидался объект JSON.",
  "recipe.error.invalidTarget":
    'Некорректный рецепт: поле target, если задано, должно иметь значение "title".',
  "recipe.error.invalidFolders":
    'Некорректный рецепт: inputFolder и outputFolder должны быть путями ("/" для корня хранилища) или null.',
  "recipe.error.invalidProperty":
    "Некорректный рецепт: поле property должно быть текстом.",
  "recipe.error.invalidChanges":
    "Некорректный рецепт: поле changes должно быть массивом.",
  "recipe.error.invalidChangeItem":
    "Некорректный рецепт: для шага {index} нужны путь к файлу и массив disabledRules с названиями правил.",

  // Starter vault / demo
  "demo.noticeDesktop":
    "Стартовое хранилище Langscape создано. Откройте Demo.recipe и нажмите «Запустить рецепт».",
  "demo.noticeMobile":
    "Стартовое хранилище Langscape создано. Попробуйте демо-заметки со шрифтами и синтаксическими деревьями.",
  "demo.tree.heading": "Синтаксические деревья",
  "demo.tree.intro": "Дерево размещается на отдельной строке Markdown:",
  "demo.tree.desktopTip":
    "Шрифты отображаются внутри меток узлов. Наведите курсор на узел для кнопок добавления и удаления, нажмите на метку для переименования, перетащите узел для перемещения его поддерева и используйте переключатель в правом верхнем углу для выравнивания дерева.",
  "demo.tree.mobileTip":
    "Шрифты отображаются внутри меток узлов. Переключитесь в Режим чтения, чтобы увидеть отрисованное дерево.",
  "demo.font.heading": "Пользовательские письменности",
  "demo.font.intro1":
    "Langscape загружает любой файл `.ttf`, `.otf`, `.woff` или `.woff2` в хранилище и назначает ему семейство CSS.",
  "demo.font.intro2":
    "Используйте встроенный синтаксис ниже в Динамическом просмотре или Режиме чтения:",
  "demo.font.rendersAs":
    "`{Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}` отображается как {Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}.",
  "demo.font.frontmatterIntro":
    "Чтобы задать шрифт для всей заметки, используйте frontmatter:",
  "demo.font.commandTip":
    "Попробуйте команду **Langscape: {command}**, чтобы выбрать шрифт визуально.",
  "demo.readme.heading": "Демо Langscape",
  "demo.readme.intro":
    "Эта папка создана командой **Langscape: {command}**.",
  "demo.readme.recipeItem":
    "- `Recipes/Demo.recipe` — применяет изменения Lexurgy к свойству `word`.",
  "demo.readme.protoItem":
    "- `Words/Proto` — по одной заметке на праслово с полем `word:` во frontmatter.",
  "demo.readme.changesItem":
    "- `Changes/Demo.lsc` — звуковые изменения Lexurgy.",
  "demo.readme.fontFileItem":
    "- `Fonts/NotoSansGothic-Regular.ttf` — шрифт под лицензией OFL для демонстрации шрифтов.",
  "demo.readme.fontDemoItem":
    "- `Notes/Font demo.md` — встроенные примеры `{nickname: text}`.",
  "demo.readme.treeDemoItem":
    "- `Notes/Tree demo.md` — синтаксическое дерево со шрифтом внутри метки узла.",
  "demo.readme.runTip":
    "Откройте рецепт и нажмите **{runButton}**. Копии появятся в `Words/Modern`, а заметки праязыка останутся без изменений.",
  "demo.readme.installTip":
    "Установите официальный CLI Lexurgy отдельно, затем добавьте его в PATH или укажите в настройках Langscape.",
  "demo.proto.apaDesc": "Реконструированная праформа, используемая в демонстрационном рецепте.",
};
