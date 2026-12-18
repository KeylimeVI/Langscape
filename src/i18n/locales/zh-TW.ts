import type { TranslationCatalog } from "../types";

export const zhTW: TranslationCatalog = {
  // Common
  "common.cancel": "取消",
  "common.ok": "確定",
  "common.continue": "繼續",
  "common.save": "儲存",
  "common.delete": "刪除",
  "common.remove": "移除",
  "common.insert": "插入",
  "common.search": "搜尋",
  "common.settings": "設定",
  "common.advanced": "進階",
  "common.retry": "重試",
  "common.back": "返回",
  "common.checking": "檢查中…",
  "common.notFound": "找不到",

  // Commands
  "commands.insertFontSpan": "插入自訂字型文字",
  "commands.insertSyntaxTree": "插入句法樹",
  "commands.mergeTableCells": "合併表格儲存格",
  "commands.splitTableCell": "分割已合併的表格儲存格",
  "commands.rescanFonts": "重新掃描保管庫字型",
  "commands.createStarterVault": "建立入門保管庫",
  "commands.openSettings": "開啟設定",
  "commands.createSoundChangeFile": "建立音變檔案",
  "commands.createRecipe": "建立配方",

  // Context menus
  "menus.syntaxTree": "句法樹",
  "menus.newLexurgyFile": "新增 Lexurgy 檔案",
  "menus.newRecipe": "新增配方",
  "menus.mergeCells": "合併儲存格",
  "menus.splitCells": "分割儲存格",

  // Notices & desktop defaults
  "notices.openMarkdownForFont": "請先開啟 Markdown 筆記，再插入自訂字型文字。",
  "notices.noFontsLoaded": "尚未載入任何字型。請將字型檔案放入保管庫的任意位置。",
  "notices.openMarkdownForTree": "請先開啟 Markdown 筆記，再插入句法樹。",
  "notices.loadedFontsOne": "Langscape 已載入 1 個字型。",
  "notices.loadedFontsMany": "Langscape 已載入 {count} 個字型。",
  "notices.createStarterVaultFailed": "無法建立入門保管庫：{error}",
  "notices.createFileFailed": "無法建立 .{extension} 檔案：{error}",
  "desktop.defaultSoundChangeFileName": "音變規則",
  "desktop.defaultRecipeFileName": "配方",

  // Settings
  "settings.fonts.heading": "字型",
  "settings.fonts.vaultFontsName": "保管庫字型",
  "settings.fonts.vaultFontsDesc":
    "系統會自動探索保管庫中各處的字型。設定簡短別名後，即可在筆記中使用 {nickname: text}。",
  "settings.fonts.rescan": "重新掃描",
  "settings.fonts.discoveredName": "已探索的字型",
  "settings.fonts.loadedOne": "已載入 1 個字型。",
  "settings.fonts.loadedMany": "已載入 {count} 個字型。",
  "settings.fonts.empty":
    "找不到字型。請將 .ttf/.otf/.woff/.woff2 檔案放入保管庫的任意位置，然後按一下「重新掃描」。",
  "settings.fonts.sourceVault": "保管庫",
  "settings.fonts.sourceWeb": "網路",
  "settings.fonts.loadError": "無法載入字型：{error}",
  "settings.fonts.setNicknameAria": "設定字型別名",
  "settings.fonts.moreOptionsAria": "{name} 的更多選項",
  "settings.fonts.disableHeaderBold": "在標題中停用粗體",
  "settings.fonts.deleteFontAria": "刪除字型",
  "settings.fonts.removeFontAria": "移除字型",
  "settings.fonts.nicknameModalTitle": "字型別名",
  "settings.fonts.nicknameModalDesc":
    "用於 {nickname: text} 的簡短代碼。僅限英文字母、數字、底線或連字號；留白則使用字型名稱。",
  "settings.fonts.nicknameInvalid":
    "別名只能包含英文字母、數字、底線與連字號。",
  "settings.fonts.nicknameInUse": "該字型別名已被使用。",
  "settings.fonts.deleteConfirmTitle": "刪除「{name}」？",
  "settings.fonts.removeConfirmTitle": "移除「{name}」？",
  "settings.fonts.deleteConfirmBody": "這會將「{path}」移至資源回收筒。",
  "settings.fonts.removeConfirmBody": "這會從 Langscape 設定中移除此字型項目。",
  "settings.fonts.deletedNotice": "已刪除「{name}」。",
  "settings.fonts.removedNotice": "已移除「{name}」。",
  "settings.fonts.deleteFailedNotice": "無法刪除字型：{error}",
  "settings.lexurgy.heading": "Lexurgy",
  "settings.lexurgy.statusName": "Lexurgy 狀態",
  "settings.lexurgy.openReleases": "開啟 Lexurgy 官方發布頁面",
  "settings.lexurgy.testButton": "測試",
  "settings.lexurgy.testSuccess": "Lexurgy 運作正常（{version}）。",
  "settings.lexurgy.testFailed": "Lexurgy 測試失敗：{error}",
  "settings.lexurgy.javaPathName": "Java 路徑",
  "settings.lexurgy.javaPathDesc": "留白則使用 JAVA_HOME 或 PATH 中的 java。",
  "settings.lexurgy.lexurgyPathName": "Lexurgy 路徑",
  "settings.lexurgy.lexurgyPathDesc": "安裝目錄、bin 指令碼或 .jar 檔案。",
  "settings.lexurgy.thirdPartyName": "第三方聲明",
  "settings.lexurgy.thirdPartyDesc":
    "Lexurgy 為獨立的 GPL-3.0 程式，未隨附於 Langscape。",
  "settings.lexurgy.desktopOnly":
    "Lexurgy 與音變配方僅支援桌面版。",
  "settings.lexurgy.getJava": "取得 Java",

  // Fonts
  "fonts.picker.title": "插入自訂字型文字",
  "fonts.picker.desc":
    "從保管庫中選擇一個字型。插入的標記支援即時預覽、閱讀檢視與匯出的 HTML。",
  "fonts.picker.filterPlaceholder": "篩選字型…",
  "fonts.picker.noMatches": "找不到符合搜尋條件的字型。",
  "fonts.picker.empty":
    "尚未找到字型。請將 .ttf/.otf/.woff/.woff2 檔案放入保管庫的任意位置。",
  "fonts.picker.vaultFont": "保管庫字型",
  "fonts.picker.webFont": "網路字型",
  "fonts.render.editPlaceholderTitle": "編輯 {name} 文字",
  "fonts.render.typeToPreview": "輸入文字以預覽…",
  "fonts.manager.fileNotFound": "找不到自訂字型檔案：{path}",
  "fonts.manager.couldNotRead": "無法讀取 {path}：{error}",
  "fonts.manager.sourceUnreadable": "無法讀取字型來源。",
  "fonts.manager.unknownError": "未知的字型錯誤",

  // Path picker
  "pathPicker.noMatches": "無相符項目",
  "pathPicker.create": "建立「{path}」",

  // Syntax trees
  "tree.addChildNode": "新增子節點",
  "tree.addSubtext": "新增副文字",
  "tree.editSubtext": "編輯副文字",
  "tree.addNodeSubtextAria": "新增節點副文字",
  "tree.editNodeSubtextAria": "編輯節點副文字",
  "tree.subtextPlaceholder": "特徵",
  "tree.deleteNode": "刪除節點",
  "tree.deleteTree": "刪除句法樹",
  "tree.alignLeft": "句法樹靠左對齊",
  "tree.alignCenter": "句法樹置中對齊",
  "tree.confirmDeleteTitle": "刪除子樹？",
  "tree.thisNode": "此節點",
  "tree.confirmDeleteBodyOne": "確定要刪除「{label}」及其 1 個後代節點嗎？",
  "tree.confirmDeleteBodyMany": "確定要刪除「{label}」及其 {count} 個後代節點嗎？",
  "tree.drag.hint": "拖放至節點標籤或側邊標記上",
  "tree.drag.child": "新增為最後一個子節點",
  "tree.drag.before": "插入至前方",
  "tree.drag.after": "插入至後方",

  // Tables
  "table.error.cursorNotInTable": "請先將游標移至 Markdown 表格內。",
  "table.error.selectionOutsideTable": "選取範圍必須維持在同一個 Markdown 表格內。",
  "table.error.selectAtLeastTwo": "請至少選取兩個儲存格以進行合併。",
  "table.error.notMerged": "此儲存格尚未合併。",
  "table.error.noCellLeft": "左側沒有儲存格。",
  "table.error.noCellRight": "右側沒有儲存格。",
  "table.error.noCellUp": "上方沒有儲存格。",
  "table.error.noCellDown": "下方沒有儲存格。",

  // Sound changes & test bench
  "soundchange.viewTitle": "音變",
  "soundchange.notChecked": "未檢查",
  "soundchange.resizerAria": "調整測試台大小",
  "soundchange.resizerTitle": "拖曳以調整測試台大小 · 按兩下重設",
  "soundchange.compiles": "編譯成功",
  "soundchange.validLexurgy": "有效的 Lexurgy 語法",
  "soundchange.errorStatus": "錯誤",
  "soundchange.errorStatusLine": "錯誤 · 第 {line} 行",
  "soundchange.invalidFile": "無效的 Lexurgy 檔案",
  "soundchange.lineLabel": "第 {line} 行",
  "soundchange.lineError": "第 {line} 行：{message}",
  "soundchange.clickToJumpError": "按一下以跳至錯誤位置",
  "soundchange.testBench": "測試台",
  "soundchange.runAria": "將音變規則套用至測試詞彙",
  "soundchange.run": "執行",
  "soundchange.running": "執行中…",
  "soundchange.docsAria": "開啟 Lexurgy 文件",
  "soundchange.docs": "文件",
  "soundchange.openDocsFailed": "無法開啟 Lexurgy 文件分頁。",
  "soundchange.words": "詞彙",
  "soundchange.fromRule": "起始規則",
  "soundchange.allRules": "所有規則",
  "soundchange.stopBefore": "停止於規則前",
  "soundchange.endOfFile": "檔案結尾",
  "soundchange.traceAppliedRules": "追蹤套用的規則",
  "soundchange.checkingLexurgy": "正在檢查 Lexurgy…",
  "soundchange.lexurgyReady": "Lexurgy 已就緒",
  "soundchange.lexurgyReadyVersion": "Lexurgy 已就緒 · {version}",
  "soundchange.lexurgyNotFound": "找不到 Lexurgy",
  "soundchange.lexurgyUnavailable": "Lexurgy 無法使用",
  "soundchange.enterWordError": "請至少輸入一個詞彙以進行測試。",
  "soundchange.tooManyWordsError":
    "詞彙數量過多（{count}）；測試台最多支援 {max} 個詞彙。",
  "soundchange.emptyFileError": "音變檔案為空白。",
  "soundchange.lexurgyRequired": "需要安裝 Lexurgy",
  "soundchange.whatIsLexurgy": "什麼是 Lexurgy？",
  "soundchange.tableInput": "輸入",
  "soundchange.tableOutput": "輸出",
  "soundchange.tableTrace": "追蹤",
  "soundchange.showTraceForAria": "顯示 {word} 的追蹤記錄",
  "soundchange.noTraceCollected":
    "本次執行未收集追蹤記錄。請啟用「追蹤套用的規則」後重新執行。",
  "soundchange.noRulesChanged": "沒有任何規則變更所選詞彙。",
  "soundchange.scrollTraceLeft": "向左捲動追蹤表",
  "soundchange.scrollTraceRight": "向右捲動追蹤表",
  "soundchange.traceTableAria": "追蹤表；橫向捲動以檢視更多詞彙",
  "soundchange.traceTableTitle": "橫向捲動以檢視更多詞彙",
  "soundchange.tableIteration": "迭代",

  // Lexurgy docs & environment
  "lexurgy.setupHint":
    "請自行下載並解壓縮官方 Lexurgy CLI，接著在 Langscape 設定中指定 Lexurgy 路徑，或將 lexurgy 加入 PATH。",
  "lexurgy.docs.title": "Lexurgy 文件",
  "lexurgy.docs.contents": "目錄",
  "lexurgy.docs.jumpToSection": "跳至章節",
  "lexurgy.docs.viewOnline": "線上檢視",
  "lexurgy.docs.loading": "正在載入 Lexurgy 文件…",
  "lexurgy.docs.loadFailed":
    "無法載入 Lexurgy 文件。請檢查網路連線、重試，或使用「線上檢視」。",
  "lexurgy.docs.inputWords": "輸入詞彙",
  "lexurgy.docs.examplesUnavailable": "此分頁中無法顯示範例。",
  "lexurgy.docs.viewInteractiveOnline": "線上檢視互動式範例",
  "lexurgy.docs.noArticle": "官方手冊未傳回文章內容。",
  "lexurgy.error.desktopOnly": "Lexurgy 僅支援桌面版。",
  "lexurgy.error.javaNotFound":
    "找不到 Java。Lexurgy 建議使用 Java 17 以上版本。請安裝 JRE，並在 Langscape 設定中指定其路徑（或將 java 加入 PATH）。",
  "lexurgy.error.configuredPathUnusable": "已設定的 Lexurgy 路徑無法使用：{path}",
  "lexurgy.error.notFound":
    "找不到 Lexurgy。請另外下載並解壓縮官方 CLI，或在設定中將 Langscape 指向現有的安裝位置。",
  "lexurgy.error.notInstalled": "尚未安裝 Lexurgy。",
  "lexurgy.error.notInstalledHint":
    "尚未安裝 Lexurgy。請另外下載，接著在 Langscape 設定中指定其路徑。",
  "lexurgy.error.serverStopped": "Lexurgy 伺服器已停止。",
  "lexurgy.error.startTimeout":
    "Lexurgy 未能在 {seconds} 秒內啟動。請檢查 Langscape 設定中的 Java 與 Lexurgy 路徑。",
  "lexurgy.error.responseTimeout":
    "Lexurgy 回應時間超過 {seconds} 秒。處理程序已重新啟動。",
  "lexurgy.error.unexpectedApplyResponse":
    "Lexurgy 對套用請求傳回了非預期的回應。",
  "lexurgy.error.writeFailed": "無法寫入至 Lexurgy：{error}",
  "lexurgy.error.exitedUnexpectedly":
    "Lexurgy 處理程序非預期結束（{reason}）。請確認 Java 與 Lexurgy 已正確安裝。",
  "lexurgy.error.unknownReason": "未知原因",
  "lexurgy.error.commandNotFound":
    "找不到「{command}」。請安裝 Lexurgy 或在設定中指定 Java/Lexurgy 路徑。",
  "lexurgy.error.couldNotStart": "無法啟動 Lexurgy（{command}）：{error}",
  "lexurgy.error.unknownProtocolError": "未知的 Lexurgy 錯誤",
  "lexurgy.install.onPath": "PATH 中的 Lexurgy（{path}）",
  "lexurgy.install.existing": "現有的 Lexurgy",
  "lexurgy.install.existingVersion": "現有的 Lexurgy {version}",
  "lexurgy.install.jar": "Lexurgy jar（{path}）",
  "lexurgy.install.executable": "Lexurgy 執行檔（{path}）",

  // Recipes
  "recipe.title": "音變配方",
  "recipe.subtitle":
    "依序將一組音變規則套用至詞彙筆記的指定屬性。",
  "recipe.settingsAria": "配方設定",
  "recipe.section.inputTitle": "輸入",
  "recipe.section.inputHint":
    "選擇資料夾，然後轉換筆記標題或文字屬性。",
  "recipe.inputFolder": "輸入資料夾",
  "recipe.chooseInputFolder": "選擇輸入資料夾",
  "recipe.property": "屬性",
  "recipe.section.changesTitle": "音變規則",
  "recipe.section.changesHint":
    "檔案會由上而下依序執行。每個步驟皆可略過個別規則。",
  "recipe.addSoundChangesButton": "新增音變檔案…",
  "recipe.addSoundChangesTitle": "新增音變檔案",
  "recipe.section.outputTitle": "輸出",
  "recipe.section.outputHint":
    "將相符筆記的複本寫入另一個資料夾。每次執行都會覆寫相同檔名的輸出筆記。",
  "recipe.outputFolder": "輸出資料夾",
  "recipe.chooseOutputFolder": "選擇輸出資料夾",
  "recipe.runButton": "執行配方",
  "recipe.recovery.title": "無法讀取此配方",
  "recipe.recovery.desc":
    "配方檔案使用 JSON 格式，而非 YAML。請在下方修正原始碼，或清除後重新開始。在套用可讀取的原始碼前，不會儲存任何變更。",
  "recipe.recovery.sourceAria": "配方原始碼",
  "recipe.recovery.applySource": "套用原始碼",
  "recipe.vaultRoot": "保管庫根目錄 (/)",
  "recipe.chooseFolder": "選擇資料夾…",
  "recipe.folderAriaValue": "{label}：{path}",
  "recipe.searchFoldersOrNew": "搜尋資料夾或輸入新路徑…",
  "recipe.searchFolders": "搜尋資料夾…",
  "recipe.searchLscFiles": "搜尋 .lsc 檔案…",
  "recipe.choosePropertyOption": "選擇標題或屬性…",
  "recipe.noteTitleOption": "筆記標題（檔名）",
  "recipe.hint.titleTarget": "僅變更每個複本的檔名，不修改其內容。",
  "recipe.hint.findingProperties": "正在尋找文字屬性…",
  "recipe.hint.propertyUnavailable": "「{property}」在此資料夾中無法使用。",
  "recipe.hint.noPropertiesFound":
    "此資料夾的筆記中找不到非空白的文字屬性。",
  "recipe.hint.chooseInputForProperties":
    "選擇輸入資料夾以檢視其文字屬性。",
  "recipe.hint.addLscToRun": "請至少新增一個 .lsc 檔案以執行配方。",
  "recipe.moveChangeUp": "將 {path}（第 {step} 步）上移",
  "recipe.moveChangeDown": "將 {path}（第 {step} 步）下移",
  "recipe.removeChange": "移除 {path}（第 {step} 步）",
  "recipe.rulesSkipped": " · 已略過 {count} 條",
  "recipe.readingRules": "正在讀取規則…",
  "recipe.uncheckRuleHint": "取消勾選規則即可在此步驟中略過。",
  "recipe.noNamedRules": "此檔案中找不到已命名的規則。",
  "recipe.savedRulesMissing": "已儲存的規則已不存在：{rules}。",
  "recipe.clearMissingRules": "清除遺失的規則",
  "recipe.blocker.chooseInput": "請選擇輸入資料夾。",
  "recipe.blocker.findingProperties": "正在尋找屬性…",
  "recipe.blocker.couldNotReadProperties":
    "無法從輸入資料夾讀取屬性。",
  "recipe.blocker.chooseProperty": "請選擇筆記標題或文字屬性。",
  "recipe.blocker.addChange": "請新增音變檔案。",
  "recipe.blocker.chooseOutput": "請選擇輸出資料夾。",
  "recipe.blocker.sameFolders":
    "請選擇與輸入資料夾不同的輸出資料夾。",
  "recipe.status.running": "正在執行配方…",
  "recipe.status.waiting": "正在等待前一次執行完成…",
  "recipe.status.ready": "準備就緒。",
  "recipe.result.wroteOne": "已寫入 1 篇筆記。",
  "recipe.result.wroteMany": "已寫入 {count} 篇筆記。",
  "recipe.result.wroteOneWithSkipped": "已寫入 1 篇筆記 · 已略過 {skipped} 篇。",
  "recipe.result.wroteManyWithSkipped": "已寫入 {count} 篇筆記 · 已略過 {skipped} 篇。",
  "recipe.error.noLscFiles": "保管庫中找不到 .lsc 檔案。",
  "recipe.error.lscNotFound": "找不到此音變檔案。",
  "recipe.error.chooseFolders":
    "執行配方前，請先選擇輸入與輸出資料夾。",
  "recipe.error.chooseProperty":
    "執行配方前，請先選擇筆記標題或前置中繼資料文字屬性。",
  "recipe.error.addChange": "執行配方前，請先新增音變檔案。",
  "recipe.error.differentFolders":
    "配方的輸入與輸出資料夾必須不同。",
  "recipe.error.lscMissing": "找不到音變檔案（.lsc）。",
  "recipe.error.lexurgyResultCount":
    "Lexurgy 未能為全部 {count} 筆輸入逐一回傳文字結果。",
  "recipe.error.inputFolderMissing": "輸入資料夾「{path}」不存在。",
  "recipe.error.invalidVaultPath": "無效的保管庫路徑「{path}」。",
  "recipe.error.outputFolderOccupied": "輸出資料夾路徑「{path}」已被檔案佔用。",
  "recipe.error.duplicateOutput": "多篇輸入筆記將產生相同的路徑「{path}」。",
  "recipe.error.outputNotOrdinaryFile":
    "輸出路徑「{path}」並非一般檔案，配方不會取代它。",
  "recipe.error.outputNotWritableNote":
    "輸出路徑「{path}」已存在，但並非可寫入的 Markdown 筆記。",
  "recipe.error.invalidTitleEmpty":
    "無效的筆記標題 {title}：標題為空白或僅含空白字元。",
  "recipe.error.invalidTitleDot":
    "無效的筆記標題 {title}：標題以點號開頭，Obsidian 會將其視為隱藏檔案。",
  "recipe.error.invalidTitleIllegalChar":
    "無效的筆記標題 {title}：包含檔名不允許的字元。",
  "recipe.error.invalidTitleReserved":
    "無效的筆記標題 {title}：這是保留的裝置名稱。",
  "recipe.error.invalidTitleTooLong":
    "無效的筆記標題 {title}：檔名超過 255 位元組。",
  "recipe.error.yamlLocateFailed": "無法定位所選的 YAML 值。",
  "recipe.error.yamlAnchorReferenced":
    "所選的 YAML 值是在筆記他處引用的錨點。",
  "recipe.error.yamlReplaceFailed": "無法安全取代所選的 YAML 文字。",
  "recipe.error.folderIsLink":
    "資料夾「{path}」是一個連結，請改選其原始位置。",
  "recipe.error.folderOccupied": "資料夾路徑「{path}」已被檔案佔用。",
  "recipe.error.folderNestedVault":
    "資料夾「{path}」屬於另一個 Obsidian 保管庫。",
  "recipe.error.disabledRuleNotFound": "找不到已停用的規則「{name}」。",
  "recipe.error.ambiguousRuleBody":
    "無法辨識第 {line} 行規則「{name}」的主體。",
  "recipe.error.invalidJson": "無效的配方 JSON：{error}",
  "recipe.error.expectedObject": "無效的配方：預期為 JSON 物件。",
  "recipe.error.invalidTarget": '無效的配方：若設定了 target，其值必須為 "title"。',
  "recipe.error.invalidFolders":
    '無效的配方：inputFolder 與 outputFolder 必須為路徑（保管庫根目錄為 "/"）或 null。',
  "recipe.error.invalidProperty": "無效的配方：property 必須為文字。",
  "recipe.error.invalidChanges": "無效的配方：changes 必須為陣列。",
  "recipe.error.invalidChangeItem":
    "無效的配方：第 {index} 項變更需要檔案路徑以及由規則名稱組成的 disabledRules 陣列。",

  // Starter vault / demo
  "demo.noticeDesktop":
    "已建立 Langscape 入門保管庫。請開啟 Demo.recipe 並按一下「執行配方」。",
  "demo.noticeMobile":
    "已建立 Langscape 入門保管庫。歡迎試用字型與句法樹示範筆記。",
  "demo.tree.heading": "句法樹",
  "demo.tree.intro": "每棵句法樹獨立占據一行 Markdown：",
  "demo.tree.desktopTip":
    "節點標籤內可直接算繪字型。將游標移至節點上可顯示新增與刪除控制項，按一下標籤即可重新命名，拖曳節點可移動整個子樹，並可使用右上角的切換按鈕調整對齊方式。",
  "demo.tree.mobileTip":
    "節點標籤內可直接算繪字型。切換至閱讀檢視即可查看算繪後的句法樹。",
  "demo.font.heading": "自訂書寫系統",
  "demo.font.intro1":
    "Langscape 會載入保管庫中任何 `.ttf`、`.otf`、`.woff` 或 `.woff2` 檔案，並指派對應的 CSS 字型家族。",
  "demo.font.intro2": "在即時預覽或閱讀檢視中使用以下行內語法：",
  "demo.font.rendersAs":
    "`{Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}` 會算繪為 {Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}。",
  "demo.font.frontmatterIntro": "若要為整篇筆記設定字型，請使用前置中繼資料：",
  "demo.font.commandTip":
    "試試 **Langscape: {command}** 命令，以視覺化方式挑選字型。",
  "demo.readme.heading": "Langscape 示範",
  "demo.readme.intro":
    "此資料夾由 **Langscape: {command}** 命令建立。",
  "demo.readme.recipeItem":
    "- `Recipes/Demo.recipe` — 將 Lexurgy 音變規則套用至 `word` 屬性。",
  "demo.readme.protoItem":
    "- `Words/Proto` — 每個原始詞各占一篇筆記，內含 `word:` 前置中繼資料。",
  "demo.readme.changesItem": "- `Changes/Demo.lsc` — Lexurgy 音變規則。",
  "demo.readme.fontFileItem":
    "- `Fonts/NotoSansGothic-Regular.ttf` — 字型示範所用的 OFL 字型。",
  "demo.readme.fontDemoItem":
    "- `Notes/Font demo.md` — 行內 `{nickname: text}` 範例。",
  "demo.readme.treeDemoItem":
    "- `Notes/Tree demo.md` — 節點標籤內含自訂字型的句法樹。",
  "demo.readme.runTip":
    "開啟配方並按一下 **{runButton}**。產生的複本會出現在 `Words/Modern`，原始詞筆記則保持不變。",
  "demo.readme.installTip":
    "請另外安裝官方 Lexurgy CLI，再將其加入 PATH 或於 Langscape 設定中配置。",
  "demo.proto.apaDesc": "示範配方所使用的構擬原始詞形。",
};
