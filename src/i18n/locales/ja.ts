import type { TranslationCatalog } from "../types";

export const ja: TranslationCatalog = {
  // Common
  "common.cancel": "キャンセル",
  "common.ok": "OK",
  "common.continue": "続行",
  "common.save": "保存",
  "common.delete": "削除",
  "common.remove": "取り除く",
  "common.insert": "挿入",
  "common.search": "検索",
  "common.settings": "設定",
  "common.advanced": "詳細",
  "common.retry": "再試行",
  "common.back": "戻る",
  "common.checking": "確認中…",
  "common.notFound": "見つかりません",

  // Commands
  "commands.insertFontSpan": "カスタムフォントテキストを挿入",
  "commands.insertSyntaxTree": "構文木を挿入",
  "commands.mergeTableCells": "表のセルを結合",
  "commands.splitTableCell": "結合された表のセルを分割",
  "commands.rescanFonts": "保管庫のフォントを再スキャン",
  "commands.createStarterVault": "スターター保管庫を作成",
  "commands.openSettings": "設定を開く",
  "commands.createSoundChangeFile": "音変化ファイルを作成",
  "commands.createRecipe": "レシピを作成",

  // Context menus
  "menus.syntaxTree": "構文木",
  "menus.newLexurgyFile": "新しい Lexurgy ファイル",
  "menus.newRecipe": "新しいレシピ",
  "menus.mergeCells": "セルを結合",
  "menus.splitCells": "セルを分割",

  // Notices & desktop defaults
  "notices.openMarkdownForFont": "カスタムフォントテキストを挿入するには、Markdown ノートを開いてください。",
  "notices.noFontsLoaded": "フォントが読み込まれていません。保管庫の任意の場所にフォントファイルを配置してください。",
  "notices.openMarkdownForTree": "構文木を挿入するには、Markdown ノートを開いてください。",
  "notices.loadedFontsOne": "Langscape が 1 件のフォントを読み込みました。",
  "notices.loadedFontsMany": "Langscape が {count} 件のフォントを読み込みました。",
  "notices.createStarterVaultFailed": "スターター保管庫を作成できませんでした：{error}",
  "notices.createFileFailed": ".{extension} ファイルを作成できませんでした：{error}",
  "desktop.defaultSoundChangeFileName": "音変化",
  "desktop.defaultRecipeFileName": "レシピ",

  // Settings
  "settings.fonts.heading": "フォント",
  "settings.fonts.vaultFontsName": "保管庫のフォント",
  "settings.fonts.vaultFontsDesc":
    "保管庫内のすべての場所からフォントを自動検出します。短いニックネームを設定すると、ノート内で {nickname: text} を使用できます。",
  "settings.fonts.rescan": "再スキャン",
  "settings.fonts.discoveredName": "検出されたフォント",
  "settings.fonts.loadedOne": "1 件のフォントを読み込みました。",
  "settings.fonts.loadedMany": "{count} 件のフォントを読み込みました。",
  "settings.fonts.empty":
    "フォントが見つかりません。.ttf/.otf/.woff/.woff2 ファイルを保管庫の任意の場所に配置してから、「再スキャン」を押してください。",
  "settings.fonts.sourceVault": "保管庫",
  "settings.fonts.sourceWeb": "Web",
  "settings.fonts.loadError": "フォントを読み込めませんでした：{error}",
  "settings.fonts.setNicknameAria": "フォントのニックネームを設定",
  "settings.fonts.moreOptionsAria": "{name} のその他のオプション",
  "settings.fonts.disableHeaderBold": "見出しの太字を無効にする",
  "settings.fonts.deleteFontAria": "フォントを削除",
  "settings.fonts.removeFontAria": "フォントを取り除く",
  "settings.fonts.nicknameModalTitle": "フォントのニックネーム",
  "settings.fonts.nicknameModalDesc":
    "{nickname: text} で使う短いコードです。英数字、アンダースコア、ハイフンのみ使用できます。空欄にするとフォント名を使用します。",
  "settings.fonts.nicknameInvalid":
    "ニックネームには英数字、アンダースコア、ハイフンのみ使用できます。",
  "settings.fonts.nicknameInUse": "そのフォントのニックネームは既に使用されています。",
  "settings.fonts.deleteConfirmTitle": "「{name}」を削除しますか？",
  "settings.fonts.removeConfirmTitle": "「{name}」を取り除きますか？",
  "settings.fonts.deleteConfirmBody": "「{path}」をゴミ箱に移動します。",
  "settings.fonts.removeConfirmBody": "Langscape の設定からこのフォント項目を取り除きます。",
  "settings.fonts.deletedNotice": "「{name}」を削除しました。",
  "settings.fonts.removedNotice": "「{name}」を取り除きました。",
  "settings.fonts.deleteFailedNotice": "フォントを削除できませんでした：{error}",
  "settings.lexurgy.heading": "Lexurgy",
  "settings.lexurgy.statusName": "Lexurgy の状態",
  "settings.lexurgy.openReleases": "Lexurgy 公式リリースページを開く",
  "settings.lexurgy.testButton": "テスト",
  "settings.lexurgy.testSuccess": "Lexurgy は正常に動作しています（{version}）。",
  "settings.lexurgy.testFailed": "Lexurgy のテストに失敗しました：{error}",
  "settings.lexurgy.javaPathName": "Java パス",
  "settings.lexurgy.javaPathDesc": "空欄の場合は JAVA_HOME または PATH 上の java を使用します。",
  "settings.lexurgy.lexurgyPathName": "Lexurgy パス",
  "settings.lexurgy.lexurgyPathDesc": "インストールディレクトリ、bin スクリプト、または .jar ファイル。",
  "settings.lexurgy.thirdPartyName": "サードパーティに関するお知らせ",
  "settings.lexurgy.thirdPartyDesc":
    "Lexurgy は別個の GPL-3.0 プログラムであり、Langscape には同梱されていません。",
  "settings.lexurgy.desktopOnly":
    "Lexurgy および音変化レシピはデスクトップ版でのみ利用できます。",
  "settings.lexurgy.getJava": "Java を入手",

  // Fonts
  "fonts.picker.title": "カスタムフォントテキストを挿入",
  "fonts.picker.desc":
    "保管庫からフォントを選択してください。挿入されるマークアップはライブプレビュー、リーディングビュー、およびエクスポートされた HTML で動作します。",
  "fonts.picker.filterPlaceholder": "フォントを絞り込み…",
  "fonts.picker.noMatches": "検索条件に一致するフォントがありません。",
  "fonts.picker.empty":
    "フォントがまだ見つかりません。.ttf/.otf/.woff/.woff2 ファイルを保管庫の任意の場所に配置してください。",
  "fonts.picker.vaultFont": "保管庫フォント",
  "fonts.picker.webFont": "Web フォント",
  "fonts.render.editPlaceholderTitle": "{name} のテキストを編集",
  "fonts.render.typeToPreview": "入力してプレビュー…",
  "fonts.manager.fileNotFound": "カスタムフォントファイルが見つかりません：{path}",
  "fonts.manager.couldNotRead": "{path} を読み込めませんでした：{error}",
  "fonts.manager.sourceUnreadable": "フォントソースを読み取れませんでした。",
  "fonts.manager.unknownError": "不明なフォントエラー",

  // Path picker
  "pathPicker.noMatches": "一致する項目がありません",
  "pathPicker.create": "「{path}」を作成",

  // Syntax trees
  "tree.addChildNode": "子ノードを追加",
  "tree.addSubtext": "サブテキストを追加",
  "tree.editSubtext": "サブテキストを編集",
  "tree.addNodeSubtextAria": "ノードのサブテキストを追加",
  "tree.editNodeSubtextAria": "ノードのサブテキストを編集",
  "tree.subtextPlaceholder": "素性",
  "tree.deleteNode": "ノードを削除",
  "tree.deleteTree": "構文木を削除",
  "tree.alignLeft": "構文木を左揃え",
  "tree.alignCenter": "構文木を中央揃え",
  "tree.confirmDeleteTitle": "部分木を削除しますか？",
  "tree.thisNode": "このノード",
  "tree.confirmDeleteBodyOne": "「{label}」と 1 件の子孫ノードを削除しますか？",
  "tree.confirmDeleteBodyMany": "「{label}」と {count} 件の子孫ノードを削除しますか？",
  "tree.drag.hint": "ラベルまたは左右のマーク上にドロップ",
  "tree.drag.child": "最後の子ノードとして追加",
  "tree.drag.before": "前に挿入",
  "tree.drag.after": "後ろに挿入",

  // Tables
  "table.error.cursorNotInTable": "まず Markdown テーブル内にカーソルを置いてください。",
  "table.error.selectionOutsideTable": "選択範囲は同じ Markdown テーブル内に収める必要があります。",
  "table.error.selectAtLeastTwo": "結合するには 2 つ以上のセルを選択してください。",
  "table.error.notMerged": "このセルは結合されていません。",
  "table.error.noCellLeft": "左側にセルがありません。",
  "table.error.noCellRight": "右側にセルがありません。",
  "table.error.noCellUp": "上側にセルがありません。",
  "table.error.noCellDown": "下側にセルがありません。",

  // Sound changes & test bench
  "soundchange.viewTitle": "音変化",
  "soundchange.notChecked": "未確認",
  "soundchange.resizerAria": "テストベンチのサイズを変更",
  "soundchange.resizerTitle": "ドラッグしてテストベンチのサイズを変更 · ダブルクリックでリセット",
  "soundchange.compiles": "コンパイル成功",
  "soundchange.validLexurgy": "有効な Lexurgy 構文",
  "soundchange.errorStatus": "エラー",
  "soundchange.errorStatusLine": "エラー · {line} 行目",
  "soundchange.invalidFile": "無効な Lexurgy ファイル",
  "soundchange.lineLabel": "{line} 行目",
  "soundchange.lineError": "{line} 行目：{message}",
  "soundchange.clickToJumpError": "クリックしてエラー箇所へ移動",
  "soundchange.testBench": "テストベンチ",
  "soundchange.runAria": "テスト単語に音変化を適用",
  "soundchange.run": "実行",
  "soundchange.running": "実行中…",
  "soundchange.docsAria": "Lexurgy ドキュメントを開く",
  "soundchange.docs": "ドキュメント",
  "soundchange.openDocsFailed": "Lexurgy ドキュメントタブを開けませんでした。",
  "soundchange.words": "単語",
  "soundchange.fromRule": "開始規則",
  "soundchange.allRules": "すべての規則",
  "soundchange.stopBefore": "停止位置（直前）",
  "soundchange.endOfFile": "ファイルの末尾",
  "soundchange.traceAppliedRules": "適用された規則をトレース",
  "soundchange.checkingLexurgy": "Lexurgy を確認中…",
  "soundchange.lexurgyReady": "Lexurgy 準備完了",
  "soundchange.lexurgyReadyVersion": "Lexurgy 準備完了 · {version}",
  "soundchange.lexurgyNotFound": "Lexurgy が見つかりません",
  "soundchange.lexurgyUnavailable": "Lexurgy を利用できません",
  "soundchange.enterWordError": "テストする単語を 1 つ以上入力してください。",
  "soundchange.tooManyWordsError":
    "単語が多すぎます（{count} 件）。テストベンチの上限は {max} 件です。",
  "soundchange.emptyFileError": "音変化ファイルが空です。",
  "soundchange.lexurgyRequired": "Lexurgy が必要です",
  "soundchange.whatIsLexurgy": "Lexurgy とは？",
  "soundchange.tableInput": "入力",
  "soundchange.tableOutput": "出力",
  "soundchange.tableTrace": "トレース",
  "soundchange.showTraceForAria": "{word} のトレースを表示",
  "soundchange.noTraceCollected":
    "今回の実行ではトレースが収集されませんでした。「適用された規則をトレース」を有効にして再実行してください。",
  "soundchange.noRulesChanged": "選択した単語を変更した規則はありませんでした。",
  "soundchange.scrollTraceLeft": "トレースを左にスクロール",
  "soundchange.scrollTraceRight": "トレースを右にスクロール",
  "soundchange.traceTableAria": "トレース表。横スクロールで他の単語を表示できます",
  "soundchange.traceTableTitle": "横スクロールで他の単語を表示",
  "soundchange.tableIteration": "反復",

  // Lexurgy docs & environment
  "lexurgy.setupHint":
    "公式の Lexurgy CLI をご自身でダウンロードして展開し、Langscape の設定で Lexurgy パスを指定するか、lexurgy を PATH に追加してください。",
  "lexurgy.docs.title": "Lexurgy ドキュメント",
  "lexurgy.docs.contents": "目次",
  "lexurgy.docs.jumpToSection": "セクションへ移動",
  "lexurgy.docs.viewOnline": "オンラインで表示",
  "lexurgy.docs.loading": "Lexurgy ドキュメントを読み込み中…",
  "lexurgy.docs.loadFailed":
    "Lexurgy ドキュメントを読み込めませんでした。接続を確認して再試行するか、「オンラインで表示」を使用してください。",
  "lexurgy.docs.inputWords": "入力単語",
  "lexurgy.docs.examplesUnavailable": "このタブでは例を表示できません。",
  "lexurgy.docs.viewInteractiveOnline": "オンラインでインタラクティブな例を表示",
  "lexurgy.docs.noArticle": "公式マニュアルから記事を取得できませんでした。",
  "lexurgy.error.desktopOnly": "Lexurgy はデスクトップ版でのみ利用できます。",
  "lexurgy.error.javaNotFound":
    "Java が見つかりませんでした。Lexurgy では Java 17 以降が推奨されています。JRE をインストールし、Langscape の設定でパスを指定するか、java を PATH に追加してください。",
  "lexurgy.error.configuredPathUnusable": "設定された Lexurgy パスを使用できません：{path}",
  "lexurgy.error.notFound":
    "Lexurgy が見つかりませんでした。公式 CLI を別途ダウンロードして展開するか、Langscape の設定で既存のインストール先を指定してください。",
  "lexurgy.error.notInstalled": "Lexurgy がインストールされていません。",
  "lexurgy.error.notInstalledHint":
    "Lexurgy がインストールされていません。別途ダウンロードし、Langscape の設定でパスを設定してください。",
  "lexurgy.error.serverStopped": "Lexurgy サーバーが停止しました。",
  "lexurgy.error.startTimeout":
    "Lexurgy が {seconds} 秒以内に起動しませんでした。Langscape の設定で Java と Lexurgy のパスを確認してください。",
  "lexurgy.error.responseTimeout":
    "Lexurgy の応答が {seconds} 秒を超えました。プロセスを再起動しました。",
  "lexurgy.error.unexpectedApplyResponse":
    "適用リクエストに対して Lexurgy から予期しない応答が返されました。",
  "lexurgy.error.writeFailed": "Lexurgy へ書き込めませんでした：{error}",
  "lexurgy.error.exitedUnexpectedly":
    "Lexurgy プロセスが予期せず終了しました（{reason}）。Java と Lexurgy が正しくインストールされているか確認してください。",
  "lexurgy.error.unknownReason": "不明",
  "lexurgy.error.commandNotFound":
    "「{command}」が見つかりませんでした。Lexurgy をインストールするか、設定で Java/Lexurgy パスを指定してください。",
  "lexurgy.error.couldNotStart": "Lexurgy を起動できませんでした（{command}）：{error}",
  "lexurgy.error.unknownProtocolError": "不明な Lexurgy エラー",
  "lexurgy.install.onPath": "PATH 上の Lexurgy（{path}）",
  "lexurgy.install.existing": "既存の Lexurgy",
  "lexurgy.install.existingVersion": "既存の Lexurgy {version}",
  "lexurgy.install.jar": "Lexurgy jar（{path}）",
  "lexurgy.install.executable": "Lexurgy 実行ファイル（{path}）",

  // Recipes
  "recipe.title": "音変化レシピ",
  "recipe.subtitle":
    "単語ノートのプロパティに対し、複数の音変化を順番に適用します。",
  "recipe.settingsAria": "レシピ設定",
  "recipe.section.inputTitle": "入力",
  "recipe.section.inputHint":
    "フォルダーを選択し、ノートタイトルまたはテキストプロパティを変換します。",
  "recipe.inputFolder": "入力フォルダー",
  "recipe.chooseInputFolder": "入力フォルダーを選択",
  "recipe.property": "プロパティ",
  "recipe.section.changesTitle": "音変化",
  "recipe.section.changesHint":
    "ファイルは上から順に実行されます。各ステップで個別の規則をスキップできます。",
  "recipe.addSoundChangesButton": "音変化を追加…",
  "recipe.addSoundChangesTitle": "音変化を追加",
  "recipe.section.outputTitle": "出力",
  "recipe.section.outputHint":
    "一致するノートのコピーを別のフォルダーに書き出します。実行するたびに同名の出力ノートが上書きされます。",
  "recipe.outputFolder": "出力フォルダー",
  "recipe.chooseOutputFolder": "出力フォルダーを選択",
  "recipe.runButton": "レシピを実行",
  "recipe.recovery.title": "このレシピを読み込めませんでした",
  "recipe.recovery.desc":
    "レシピファイルは YAML ではなく JSON 形式です。下のソースを修正するか、空にして最初からやり直してください。読み取り可能なソースを適用するまで保存されません。",
  "recipe.recovery.sourceAria": "レシピソース",
  "recipe.recovery.applySource": "ソースを適用",
  "recipe.vaultRoot": "保管庫ルート (/)",
  "recipe.chooseFolder": "フォルダーを選択…",
  "recipe.folderAriaValue": "{label}：{path}",
  "recipe.searchFoldersOrNew": "フォルダーを検索、または新しいパスを入力…",
  "recipe.searchFolders": "フォルダーを検索…",
  "recipe.searchLscFiles": ".lsc ファイルを検索…",
  "recipe.choosePropertyOption": "タイトルまたはプロパティを選択…",
  "recipe.noteTitleOption": "ノートタイトル（ファイル名）",
  "recipe.hint.titleTarget": "内容は変更せず、各コピーのファイル名のみを変更します。",
  "recipe.hint.findingProperties": "テキストプロパティを検索中…",
  "recipe.hint.propertyUnavailable": "「{property}」はこのフォルダーでは利用できません。",
  "recipe.hint.noPropertiesFound":
    "このフォルダーのノートには空でないテキストプロパティが見つかりませんでした。",
  "recipe.hint.chooseInputForProperties":
    "入力フォルダーを選択すると、テキストプロパティが表示されます。",
  "recipe.hint.addLscToRun": "レシピを実行するには .lsc ファイルを 1 つ以上追加してください。",
  "recipe.moveChangeUp": "{path}（ステップ {step}）を上へ移動",
  "recipe.moveChangeDown": "{path}（ステップ {step}）を下へ移動",
  "recipe.removeChange": "{path}（ステップ {step}）を取り除く",
  "recipe.rulesSkipped": " · {count} 件スキップ",
  "recipe.readingRules": "規則を読み込み中…",
  "recipe.uncheckRuleHint": "このステップでスキップしたい規則のチェックを外してください。",
  "recipe.noNamedRules": "このファイルには名前付き規則が見つかりませんでした。",
  "recipe.savedRulesMissing": "保存済みの規則が見つかりません：{rules}。",
  "recipe.clearMissingRules": "見つからない規則をクリア",
  "recipe.blocker.chooseInput": "入力フォルダーを選択してください。",
  "recipe.blocker.findingProperties": "プロパティを検索中…",
  "recipe.blocker.couldNotReadProperties":
    "入力フォルダーからプロパティを読み取れませんでした。",
  "recipe.blocker.chooseProperty": "ノートタイトルまたはテキストプロパティを選択してください。",
  "recipe.blocker.addChange": "音変化ファイルを追加してください。",
  "recipe.blocker.chooseOutput": "出力フォルダーを選択してください。",
  "recipe.blocker.sameFolders":
    "入力フォルダーとは異なる出力フォルダーを選択してください。",
  "recipe.status.running": "レシピを実行中…",
  "recipe.status.waiting": "前回の実行完了を待機中…",
  "recipe.status.ready": "実行準備完了。",
  "recipe.result.wroteOne": "1 件のノートを書き出しました。",
  "recipe.result.wroteMany": "{count} 件のノートを書き出しました。",
  "recipe.result.wroteOneWithSkipped": "1 件のノートを書き出しました · {skipped} 件スキップ。",
  "recipe.result.wroteManyWithSkipped": "{count} 件のノートを書き出しました · {skipped} 件スキップ。",
  "recipe.error.noLscFiles": "保管庫に .lsc ファイルが見つかりません。",
  "recipe.error.lscNotFound": "この音変化ファイルが見つかりませんでした。",
  "recipe.error.chooseFolders":
    "レシピを実行する前に、入力フォルダーと出力フォルダーを選択してください。",
  "recipe.error.chooseProperty":
    "レシピを実行する前に、ノートタイトルまたはテキスト形式のフロントマタープロパティを選択してください。",
  "recipe.error.addChange": "レシピを実行する前に、音変化ファイルを追加してください。",
  "recipe.error.differentFolders":
    "レシピの入力フォルダーと出力フォルダーは異なる場所にしてください。",
  "recipe.error.lscMissing": "音変化ファイル（.lsc）が見つかりません。",
  "recipe.error.lexurgyResultCount":
    "Lexurgy が {count} 件すべての入力に対して 1 件ずつテキスト結果を返しませんでした。",
  "recipe.error.inputFolderMissing": "入力フォルダー「{path}」が存在しません。",
  "recipe.error.invalidVaultPath": "無効な保管庫パス「{path}」です。",
  "recipe.error.outputFolderOccupied": "出力フォルダーパス「{path}」は既にファイルによって使用されています。",
  "recipe.error.duplicateOutput": "複数の入力ノートが同じパス「{path}」を作成しようとしています。",
  "recipe.error.outputNotOrdinaryFile":
    "出力パス「{path}」は通常のファイルではないため、レシピは置き換えません。",
  "recipe.error.outputNotWritableNote":
    "出力パス「{path}」は既に存在しますが、書き込み可能な Markdown ノートではありません。",
  "recipe.error.invalidTitleEmpty":
    "無効なノートタイトル {title}：空であるか空白文字のみです。",
  "recipe.error.invalidTitleDot":
    "無効なノートタイトル {title}：ドットで始まっているため Obsidian では隠しファイルとして扱われます。",
  "recipe.error.invalidTitleIllegalChar":
    "無効なノートタイトル {title}：ファイル名に使用できない文字が含まれています。",
  "recipe.error.invalidTitleReserved":
    "無効なノートタイトル {title}：予約済みのデバイス名です。",
  "recipe.error.invalidTitleTooLong":
    "無効なノートタイトル {title}：ファイル名が 255 バイトを超えています。",
  "recipe.error.yamlLocateFailed": "選択された YAML 値の位置を特定できませんでした。",
  "recipe.error.yamlAnchorReferenced":
    "選択された YAML 値はノート内の別箇所から参照されているアンカーです。",
  "recipe.error.yamlReplaceFailed": "選択された YAML テキストを安全に置換できませんでした。",
  "recipe.error.folderIsLink":
    "フォルダー「{path}」はリンクです。元の場所を選択してください。",
  "recipe.error.folderOccupied": "フォルダーパス「{path}」は既にファイルによって使用されています。",
  "recipe.error.folderNestedVault":
    "フォルダー「{path}」は別の Obsidian 保管庫に属しています。",
  "recipe.error.disabledRuleNotFound": "無効化された規則「{name}」が見つかりませんでした。",
  "recipe.error.ambiguousRuleBody":
    "{line} 行目の規則「{name}」の本体を特定できません。",
  "recipe.error.invalidJson": "無効なレシピ JSON：{error}",
  "recipe.error.expectedObject": "無効なレシピ：JSON オブジェクトが必要です。",
  "recipe.error.invalidTarget": '無効なレシピ：target を設定する場合は "title" にする必要があります。',
  "recipe.error.invalidFolders":
    '無効なレシピ：inputFolder と outputFolder はパス（保管庫ルートは "/"）または null にする必要があります。',
  "recipe.error.invalidProperty": "無効なレシピ：property はテキストである必要があります。",
  "recipe.error.invalidChanges": "無効なレシピ：changes は配列である必要があります。",
  "recipe.error.invalidChangeItem":
    "無効なレシピ：変更 {index} にはファイルパスと規則名の配列 disabledRules が必要です。",

  // Starter vault / demo
  "demo.noticeDesktop":
    "Langscape スターター保管庫を作成しました。Demo.recipe を開いて「レシピを実行」を押してください。",
  "demo.noticeMobile":
    "Langscape スターター保管庫を作成しました。フォントと構文木のデモノートをお試しください。",
  "demo.tree.heading": "構文木",
  "demo.tree.intro": "構文木は独立した 1 行の Markdown として記述します：",
  "demo.tree.desktopTip":
    "ノードラベル内でフォントが描画されます。ノードにカーソルを合わせると追加・削除ボタンが表示され、ラベルをクリックして名前を変更できます。ノードをドラッグして部分木を移動し、右上のトグルで配置を切り替えられます。",
  "demo.tree.mobileTip":
    "ノードラベル内でフォントが描画されます。描画された構文木を見るにはリーディングビューに切り替えてください。",
  "demo.font.heading": "カスタム表記体系",
  "demo.font.intro1":
    "Langscape は保管庫内の任意の `.ttf`、`.otf`、`.woff`、`.woff2` ファイルを読み込み、CSS フォントファミリーを割り当てます。",
  "demo.font.intro2": "ライブプレビューまたはリーディングビューで以下のインライン構文を使用してください：",
  "demo.font.rendersAs":
    "`{Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}` は {Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴} のように表示されます。",
  "demo.font.frontmatterIntro": "ノート全体にフォントを設定するには、フロントマターを使用します：",
  "demo.font.commandTip":
    "コマンド **Langscape: {command}** を使うと、視覚的にフォントを選択できます。",
  "demo.readme.heading": "Langscape デモ",
  "demo.readme.intro":
    "このフォルダーは **Langscape: {command}** コマンドで作成されました。",
  "demo.readme.recipeItem":
    "- `Recipes/Demo.recipe` — `word` プロパティに Lexurgy の音変化を適用します。",
  "demo.readme.protoItem":
    "- `Words/Proto` — `word:` フロントマター付きの祖語ごとのノート。",
  "demo.readme.changesItem": "- `Changes/Demo.lsc` — Lexurgy の音変化規則。",
  "demo.readme.fontFileItem":
    "- `Fonts/NotoSansGothic-Regular.ttf` — フォントデモで使用する OFL フォント。",
  "demo.readme.fontDemoItem":
    "- `Notes/Font demo.md` — インライン `{nickname: text}` の使用例。",
  "demo.readme.treeDemoItem":
    "- `Notes/Tree demo.md` — ノードラベル内にフォントを使った構文木。",
  "demo.readme.runTip":
    "レシピを開いて **{runButton}** を押してください。コピーが `Words/Modern` に出力され、祖語のノートはそのまま残ります。",
  "demo.readme.installTip":
    "公式の Lexurgy CLI を別途インストールし、PATH に追加するか Langscape の設定で指定してください。",
  "demo.proto.apaDesc": "デモレシピで使用される再構された祖形です。",
};
