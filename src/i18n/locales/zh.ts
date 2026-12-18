import type { TranslationCatalog } from "../types";

export const zh: TranslationCatalog = {
  // Common
  "common.cancel": "取消",
  "common.ok": "确定",
  "common.continue": "继续",
  "common.save": "保存",
  "common.delete": "删除",
  "common.remove": "移除",
  "common.insert": "插入",
  "common.search": "搜索",
  "common.settings": "设置",
  "common.advanced": "高级",
  "common.retry": "重试",
  "common.back": "返回",
  "common.checking": "正在检查…",
  "common.notFound": "未找到",

  // Commands
  "commands.insertFontSpan": "插入自定义字体文本",
  "commands.insertSyntaxTree": "插入句法树",
  "commands.mergeTableCells": "合并表格单元格",
  "commands.splitTableCell": "拆分已合并的表格单元格",
  "commands.rescanFonts": "重新扫描仓库字体",
  "commands.createStarterVault": "创建入门仓库",
  "commands.openSettings": "打开设置",
  "commands.createSoundChangeFile": "创建音变文件",
  "commands.createRecipe": "创建配方",

  // Context menus
  "menus.syntaxTree": "句法树",
  "menus.newLexurgyFile": "新建 Lexurgy 文件",
  "menus.newRecipe": "新建配方",
  "menus.mergeCells": "合并单元格",
  "menus.splitCells": "拆分单元格",

  // Notices & desktop defaults
  "notices.openMarkdownForFont": "请先打开一篇 Markdown 笔记，再插入自定义字体文本。",
  "notices.noFontsLoaded": "尚未加载任何字体。请将字体文件放入仓库中的任意位置。",
  "notices.openMarkdownForTree": "请先打开一篇 Markdown 笔记，再插入句法树。",
  "notices.loadedFontsOne": "Langscape 已加载 1 个字体。",
  "notices.loadedFontsMany": "Langscape 已加载 {count} 个字体。",
  "notices.createStarterVaultFailed": "无法创建入门仓库：{error}",
  "notices.createFileFailed": "无法创建 .{extension} 文件：{error}",
  "desktop.defaultSoundChangeFileName": "音变规则",
  "desktop.defaultRecipeFileName": "配方",

  // Settings
  "settings.fonts.heading": "字体",
  "settings.fonts.vaultFontsName": "仓库字体",
  "settings.fonts.vaultFontsDesc":
    "系统会自动发现仓库中所有位置的字体。设置简短别名后，即可在笔记中使用 {nickname: text}。",
  "settings.fonts.rescan": "重新扫描",
  "settings.fonts.discoveredName": "已发现的字体",
  "settings.fonts.loadedOne": "已加载 1 个字体。",
  "settings.fonts.loadedMany": "已加载 {count} 个字体。",
  "settings.fonts.empty":
    "未找到字体。请将 .ttf/.otf/.woff/.woff2 文件放入仓库中的任意位置，然后点击“重新扫描”。",
  "settings.fonts.sourceVault": "仓库",
  "settings.fonts.sourceWeb": "网络",
  "settings.fonts.loadError": "无法加载字体：{error}",
  "settings.fonts.setNicknameAria": "设置字体别名",
  "settings.fonts.moreOptionsAria": "{name} 的更多选项",
  "settings.fonts.disableHeaderBold": "在标题中禁用粗体",
  "settings.fonts.deleteFontAria": "删除字体",
  "settings.fonts.removeFontAria": "移除字体",
  "settings.fonts.nicknameModalTitle": "字体别名",
  "settings.fonts.nicknameModalDesc":
    "用于 {nickname: text} 的简短代码。仅限字母、数字、下划线或连字符；留空则使用字体名称。",
  "settings.fonts.nicknameInvalid":
    "别名只能包含字母、数字、下划线和连字符。",
  "settings.fonts.nicknameInUse": "该字体别名已被占用。",
  "settings.fonts.deleteConfirmTitle": "删除“{name}”？",
  "settings.fonts.removeConfirmTitle": "移除“{name}”？",
  "settings.fonts.deleteConfirmBody": "这会将“{path}”移至回收站。",
  "settings.fonts.removeConfirmBody": "这会从 Langscape 设置中移除该字体条目。",
  "settings.fonts.deletedNotice": "已删除“{name}”。",
  "settings.fonts.removedNotice": "已移除“{name}”。",
  "settings.fonts.deleteFailedNotice": "无法删除字体：{error}",
  "settings.lexurgy.heading": "Lexurgy",
  "settings.lexurgy.statusName": "Lexurgy 状态",
  "settings.lexurgy.openReleases": "打开 Lexurgy 官方发布页",
  "settings.lexurgy.testButton": "测试",
  "settings.lexurgy.testSuccess": "Lexurgy 运行正常（{version}）。",
  "settings.lexurgy.testFailed": "Lexurgy 测试失败：{error}",
  "settings.lexurgy.javaPathName": "Java 路径",
  "settings.lexurgy.javaPathDesc": "留空则使用 JAVA_HOME 或 PATH 中的 java。",
  "settings.lexurgy.lexurgyPathName": "Lexurgy 路径",
  "settings.lexurgy.lexurgyPathDesc": "安装目录、bin 脚本或 .jar 文件。",
  "settings.lexurgy.thirdPartyName": "第三方声明",
  "settings.lexurgy.thirdPartyDesc":
    "Lexurgy 是独立的 GPL-3.0 程序，未随 Langscape 一起打包。",
  "settings.lexurgy.desktopOnly":
    "Lexurgy 和音变配方仅在桌面端可用。",
  "settings.lexurgy.getJava": "获取 Java",

  // Fonts
  "fonts.picker.title": "插入自定义字体文本",
  "fonts.picker.desc":
    "从仓库中选择一个字体。插入的标记支持实时预览、阅读视图和导出的 HTML。",
  "fonts.picker.filterPlaceholder": "筛选字体…",
  "fonts.picker.noMatches": "没有匹配的字体。",
  "fonts.picker.empty":
    "尚未找到字体。请将 .ttf/.otf/.woff/.woff2 文件放入仓库中的任意位置。",
  "fonts.picker.vaultFont": "仓库字体",
  "fonts.picker.webFont": "网络字体",
  "fonts.render.editPlaceholderTitle": "编辑 {name} 文本",
  "fonts.render.typeToPreview": "输入以预览…",
  "fonts.manager.fileNotFound": "未找到自定义字体文件：{path}",
  "fonts.manager.couldNotRead": "无法读取 {path}：{error}",
  "fonts.manager.sourceUnreadable": "无法读取字体源。",
  "fonts.manager.unknownError": "未知字体错误",

  // Path picker
  "pathPicker.noMatches": "无匹配项",
  "pathPicker.create": "创建“{path}”",

  // Syntax trees
  "tree.addChildNode": "添加子节点",
  "tree.addSubtext": "添加副文本",
  "tree.editSubtext": "编辑副文本",
  "tree.addNodeSubtextAria": "添加节点副文本",
  "tree.editNodeSubtextAria": "编辑节点副文本",
  "tree.subtextPlaceholder": "特征",
  "tree.deleteNode": "删除节点",
  "tree.deleteTree": "删除句法树",
  "tree.alignLeft": "句法树左对齐",
  "tree.alignCenter": "句法树居中对齐",
  "tree.confirmDeleteTitle": "删除子树？",
  "tree.thisNode": "此节点",
  "tree.confirmDeleteBodyOne": "确定要删除“{label}”及其 1 个后代节点吗？",
  "tree.confirmDeleteBodyMany": "确定要删除“{label}”及其 {count} 个后代节点吗？",
  "tree.drag.hint": "拖放到节点标签或侧边标记上",
  "tree.drag.child": "添加为最后一个子节点",
  "tree.drag.before": "插入到前面",
  "tree.drag.after": "插入到后面",

  // Tables
  "table.error.cursorNotInTable": "请先将光标置于 Markdown 表格内。",
  "table.error.selectionOutsideTable": "选区必须保持在同一个 Markdown 表格内。",
  "table.error.selectAtLeastTwo": "请至少选择两个单元格进行合并。",
  "table.error.notMerged": "该单元格未合并。",
  "table.error.noCellLeft": "左侧没有单元格。",
  "table.error.noCellRight": "右侧没有单元格。",
  "table.error.noCellUp": "上方没有单元格。",
  "table.error.noCellDown": "下方没有单元格。",

  // Sound changes & test bench
  "soundchange.viewTitle": "音变",
  "soundchange.notChecked": "未检查",
  "soundchange.resizerAria": "调整测试台大小",
  "soundchange.resizerTitle": "拖动以调整测试台大小 · 双击重置",
  "soundchange.compiles": "编译通过",
  "soundchange.validLexurgy": "有效的 Lexurgy 语法",
  "soundchange.errorStatus": "错误",
  "soundchange.errorStatusLine": "错误 · 第 {line} 行",
  "soundchange.invalidFile": "无效的 Lexurgy 文件",
  "soundchange.lineLabel": "第 {line} 行",
  "soundchange.lineError": "第 {line} 行：{message}",
  "soundchange.clickToJumpError": "点击跳转到错误位置",
  "soundchange.testBench": "测试台",
  "soundchange.runAria": "对测试词应用音变规则",
  "soundchange.run": "运行",
  "soundchange.running": "正在运行…",
  "soundchange.docsAria": "打开 Lexurgy 文档",
  "soundchange.docs": "文档",
  "soundchange.openDocsFailed": "无法打开 Lexurgy 文档标签页。",
  "soundchange.words": "词表",
  "soundchange.fromRule": "起始规则",
  "soundchange.allRules": "全部规则",
  "soundchange.stopBefore": "停止于规则前",
  "soundchange.endOfFile": "文件末尾",
  "soundchange.traceAppliedRules": "追踪已应用的规则",
  "soundchange.checkingLexurgy": "正在检查 Lexurgy…",
  "soundchange.lexurgyReady": "Lexurgy 已就绪",
  "soundchange.lexurgyReadyVersion": "Lexurgy 已就绪 · {version}",
  "soundchange.lexurgyNotFound": "未找到 Lexurgy",
  "soundchange.lexurgyUnavailable": "Lexurgy 不可用",
  "soundchange.enterWordError": "请至少输入一个词进行测试。",
  "soundchange.tooManyWordsError":
    "词数过多（{count}）；测试台最多支持 {max} 个词。",
  "soundchange.emptyFileError": "音变文件为空。",
  "soundchange.lexurgyRequired": "需要安装 Lexurgy",
  "soundchange.whatIsLexurgy": "什么是 Lexurgy？",
  "soundchange.tableInput": "输入",
  "soundchange.tableOutput": "输出",
  "soundchange.tableTrace": "追踪",
  "soundchange.showTraceForAria": "显示 {word} 的追踪记录",
  "soundchange.noTraceCollected":
    "本次运行未收集追踪记录。请启用“追踪已应用的规则”后重新运行。",
  "soundchange.noRulesChanged": "没有任何规则改变所选词汇。",
  "soundchange.scrollTraceLeft": "向左滚动追踪表",
  "soundchange.scrollTraceRight": "向右滚动追踪表",
  "soundchange.traceTableAria": "追踪表；横向滚动以查看更多词汇",
  "soundchange.traceTableTitle": "横向滚动以查看更多词汇",
  "soundchange.tableIteration": "迭代",

  // Lexurgy docs & environment
  "lexurgy.setupHint":
    "请自行下载并解压官方 Lexurgy CLI，然后在 Langscape 设置中配置 Lexurgy 路径，或将 lexurgy 添加到 PATH。",
  "lexurgy.docs.title": "Lexurgy 文档",
  "lexurgy.docs.contents": "目录",
  "lexurgy.docs.jumpToSection": "跳转到章节",
  "lexurgy.docs.viewOnline": "在线查看",
  "lexurgy.docs.loading": "正在加载 Lexurgy 文档…",
  "lexurgy.docs.loadFailed":
    "无法加载 Lexurgy 文档。请检查网络连接后重试，或使用“在线查看”。",
  "lexurgy.docs.inputWords": "输入词",
  "lexurgy.docs.examplesUnavailable": "此标签页中无法显示示例。",
  "lexurgy.docs.viewInteractiveOnline": "在线查看交互式示例",
  "lexurgy.docs.noArticle": "官方手册未返回文章内容。",
  "lexurgy.error.desktopOnly": "Lexurgy 仅在桌面端可用。",
  "lexurgy.error.javaNotFound":
    "未找到 Java。Lexurgy 建议使用 Java 17 或更高版本。请安装 JRE，然后在 Langscape 设置中配置其路径（或将 java 添加到 PATH）。",
  "lexurgy.error.configuredPathUnusable": "已配置的 Lexurgy 路径不可用：{path}",
  "lexurgy.error.notFound":
    "未找到 Lexurgy。请单独下载并解压官方 CLI，或在设置中将 Langscape 指向现有安装。",
  "lexurgy.error.notInstalled": "尚未安装 Lexurgy。",
  "lexurgy.error.notInstalledHint":
    "尚未安装 Lexurgy。请单独下载，然后在 Langscape 设置中配置其路径。",
  "lexurgy.error.serverStopped": "Lexurgy 服务器已停止。",
  "lexurgy.error.startTimeout":
    "Lexurgy 在 {seconds} 秒内未能启动。请检查 Langscape 设置中的 Java 和 Lexurgy 路径。",
  "lexurgy.error.responseTimeout":
    "Lexurgy 响应时间超过 {seconds} 秒。进程已重启。",
  "lexurgy.error.unexpectedApplyResponse":
    "Lexurgy 对应用请求返回了意外响应。",
  "lexurgy.error.writeFailed": "无法向 Lexurgy 写入数据：{error}",
  "lexurgy.error.exitedUnexpectedly":
    "Lexurgy 进程意外退出（{reason}）。请检查 Java 和 Lexurgy 是否安装正确。",
  "lexurgy.error.unknownReason": "未知原因",
  "lexurgy.error.commandNotFound":
    "找不到“{command}”。请安装 Lexurgy 或在设置中配置 Java/Lexurgy 路径。",
  "lexurgy.error.couldNotStart": "无法启动 Lexurgy（{command}）：{error}",
  "lexurgy.error.unknownProtocolError": "未知的 Lexurgy 错误",
  "lexurgy.install.onPath": "PATH 中的 Lexurgy（{path}）",
  "lexurgy.install.existing": "现有 Lexurgy",
  "lexurgy.install.existingVersion": "现有 Lexurgy {version}",
  "lexurgy.install.jar": "Lexurgy jar（{path}）",
  "lexurgy.install.executable": "Lexurgy 可执行文件（{path}）",

  // Recipes
  "recipe.title": "音变配方",
  "recipe.subtitle":
    "按顺序将一组音变规则应用到词条笔记的某个属性上。",
  "recipe.settingsAria": "配方设置",
  "recipe.section.inputTitle": "输入",
  "recipe.section.inputHint":
    "选择一个文件夹，然后转换笔记标题或某个文本属性。",
  "recipe.inputFolder": "输入文件夹",
  "recipe.chooseInputFolder": "选择输入文件夹",
  "recipe.property": "属性",
  "recipe.section.changesTitle": "音变规则",
  "recipe.section.changesHint":
    "文件将按从上到下的顺序执行。每个步骤都可以跳过单条规则。",
  "recipe.addSoundChangesButton": "添加音变文件…",
  "recipe.addSoundChangesTitle": "添加音变文件",
  "recipe.section.outputTitle": "输出",
  "recipe.section.outputHint":
    "将匹配笔记的副本写入单独的文件夹。每次运行都会覆盖同名输出笔记。",
  "recipe.outputFolder": "输出文件夹",
  "recipe.chooseOutputFolder": "选择输出文件夹",
  "recipe.runButton": "运行配方",
  "recipe.recovery.title": "无法读取此配方",
  "recipe.recovery.desc":
    "配方文件使用 JSON 而非 YAML。请在下方修正源代码，或清空以重新开始。在应用可读的源代码之前，不会保存任何更改。",
  "recipe.recovery.sourceAria": "配方源代码",
  "recipe.recovery.applySource": "应用源代码",
  "recipe.vaultRoot": "仓库根目录 (/)",
  "recipe.chooseFolder": "选择文件夹…",
  "recipe.folderAriaValue": "{label}：{path}",
  "recipe.searchFoldersOrNew": "搜索文件夹或输入新路径…",
  "recipe.searchFolders": "搜索文件夹…",
  "recipe.searchLscFiles": "搜索 .lsc 文件…",
  "recipe.choosePropertyOption": "选择标题或属性…",
  "recipe.noteTitleOption": "笔记标题（文件名）",
  "recipe.hint.titleTarget": "更改每个副本的文件名，不修改其内容。",
  "recipe.hint.findingProperties": "正在查找文本属性…",
  "recipe.hint.propertyUnavailable": "“{property}”在此文件夹中不可用。",
  "recipe.hint.noPropertiesFound":
    "此文件夹的笔记中未找到非空文本属性。",
  "recipe.hint.chooseInputForProperties":
    "选择输入文件夹以查看其文本属性。",
  "recipe.hint.addLscToRun": "请至少添加一个 .lsc 文件以运行配方。",
  "recipe.moveChangeUp": "将 {path}（第 {step} 步）上移",
  "recipe.moveChangeDown": "将 {path}（第 {step} 步）下移",
  "recipe.removeChange": "移除 {path}（第 {step} 步）",
  "recipe.rulesSkipped": " · 已跳过 {count} 条",
  "recipe.readingRules": "正在读取规则…",
  "recipe.uncheckRuleHint": "取消勾选某条规则即可在此步骤中跳过它。",
  "recipe.noNamedRules": "此文件中未找到命名规则。",
  "recipe.savedRulesMissing": "已保存的规则不再存在：{rules}。",
  "recipe.clearMissingRules": "清除缺失的规则",
  "recipe.blocker.chooseInput": "请选择一个输入文件夹。",
  "recipe.blocker.findingProperties": "正在查找属性…",
  "recipe.blocker.couldNotReadProperties":
    "无法从输入文件夹读取属性。",
  "recipe.blocker.chooseProperty": "请选择笔记标题或文本属性。",
  "recipe.blocker.addChange": "请添加一个音变文件。",
  "recipe.blocker.chooseOutput": "请选择一个输出文件夹。",
  "recipe.blocker.sameFolders":
    "请选择与输入文件夹不同的输出文件夹。",
  "recipe.status.running": "正在运行配方…",
  "recipe.status.waiting": "正在等待上一次运行完成…",
  "recipe.status.ready": "准备就绪。",
  "recipe.result.wroteOne": "已写入 1 篇笔记。",
  "recipe.result.wroteMany": "已写入 {count} 篇笔记。",
  "recipe.result.wroteOneWithSkipped": "已写入 1 篇笔记 · 已跳过 {skipped} 篇。",
  "recipe.result.wroteManyWithSkipped": "已写入 {count} 篇笔记 · 已跳过 {skipped} 篇。",
  "recipe.error.noLscFiles": "仓库中未找到 .lsc 文件。",
  "recipe.error.lscNotFound": "找不到此音变文件。",
  "recipe.error.chooseFolders":
    "运行配方前，请先选择输入文件夹和输出文件夹。",
  "recipe.error.chooseProperty":
    "运行配方前，请先选择笔记标题或前置元数据文本属性。",
  "recipe.error.addChange": "运行配方前，请先添加一个音变文件。",
  "recipe.error.differentFolders":
    "配方的输入文件夹和输出文件夹必须不同。",
  "recipe.error.lscMissing": "未找到音变文件（.lsc）。",
  "recipe.error.lexurgyResultCount":
    "Lexurgy 未能为全部 {count} 项输入逐一返回文本结果。",
  "recipe.error.inputFolderMissing": "输入文件夹“{path}”不存在。",
  "recipe.error.invalidVaultPath": "无效的仓库路径“{path}”。",
  "recipe.error.outputFolderOccupied": "输出文件夹路径“{path}”已被文件占用。",
  "recipe.error.duplicateOutput": "多篇输入笔记将生成同一路径“{path}”。",
  "recipe.error.outputNotOrdinaryFile":
    "输出路径“{path}”不是普通文件，配方不会替换它。",
  "recipe.error.outputNotWritableNote":
    "输出路径“{path}”已存在，但不是可写的 Markdown 笔记。",
  "recipe.error.invalidTitleEmpty":
    "无效的笔记标题 {title}：标题为空或仅包含空白字符。",
  "recipe.error.invalidTitleDot":
    "无效的笔记标题 {title}：标题以点号开头，Obsidian 会将其视为隐藏文件。",
  "recipe.error.invalidTitleIllegalChar":
    "无效的笔记标题 {title}：包含文件名不允许的字符。",
  "recipe.error.invalidTitleReserved":
    "无效的笔记标题 {title}：这是系统保留的设备名称。",
  "recipe.error.invalidTitleTooLong":
    "无效的笔记标题 {title}：文件名长度超过 255 字节。",
  "recipe.error.yamlLocateFailed": "无法定位所选的 YAML 值。",
  "recipe.error.yamlAnchorReferenced":
    "所选的 YAML 值是笔记其他位置引用的锚点。",
  "recipe.error.yamlReplaceFailed": "无法安全替换所选的 YAML 文本。",
  "recipe.error.folderIsLink":
    "文件夹“{path}”是一个链接，请改为选择其原始位置。",
  "recipe.error.folderOccupied": "文件夹路径“{path}”已被文件占用。",
  "recipe.error.folderNestedVault":
    "文件夹“{path}”属于另一个 Obsidian 仓库。",
  "recipe.error.disabledRuleNotFound": "未找到被禁用的规则“{name}”。",
  "recipe.error.ambiguousRuleBody":
    "无法识别第 {line} 行规则“{name}”的主体。",
  "recipe.error.invalidJson": "无效的配方 JSON：{error}",
  "recipe.error.expectedObject": "无效的配方：预期为 JSON 对象。",
  "recipe.error.invalidTarget": '无效的配方：如果设置了 target，其值必须为 "title"。',
  "recipe.error.invalidFolders":
    '无效的配方：inputFolder 和 outputFolder 必须为路径（仓库根目录为 "/"）或 null。',
  "recipe.error.invalidProperty": "无效的配方：property 必须为文本。",
  "recipe.error.invalidChanges": "无效的配方：changes 必须为数组。",
  "recipe.error.invalidChangeItem":
    "无效的配方：第 {index} 项变更需要包含文件路径以及由规则名组成的 disabledRules 数组。",

  // Starter vault / demo
  "demo.noticeDesktop":
    "已创建 Langscape 入门仓库。请打开 Demo.recipe 并点击“运行配方”。",
  "demo.noticeMobile":
    "已创建 Langscape 入门仓库。试试字体和句法树演示笔记吧。",
  "demo.tree.heading": "句法树",
  "demo.tree.intro": "每棵句法树独占一行 Markdown：",
  "demo.tree.desktopTip":
    "节点标签中可直接渲染字体。将鼠标悬停在节点上可显示添加与删除按钮，点击标签可重命名，拖动节点可移动整棵子树，点击右上角切换按钮可调整对齐方式。",
  "demo.tree.mobileTip":
    "节点标签中可直接渲染字体。切换到阅读视图即可查看渲染后的句法树。",
  "demo.font.heading": "自定义书写系统",
  "demo.font.intro1":
    "Langscape 会自动加载仓库中的任意 `.ttf`、`.otf`、`.woff` 或 `.woff2` 文件，并为其分配 CSS 字体族。",
  "demo.font.intro2": "在实时预览或阅读视图中使用以下行内语法：",
  "demo.font.rendersAs":
    "`{Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}` 将渲染为 {Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}。",
  "demo.font.frontmatterIntro": "要为整篇笔记设置字体，请使用前置元数据：",
  "demo.font.commandTip":
    "试试 **Langscape: {command}** 命令，以可视化方式选择字体。",
  "demo.readme.heading": "Langscape 演示",
  "demo.readme.intro":
    "此文件夹由 **Langscape: {command}** 命令创建。",
  "demo.readme.recipeItem":
    "- `Recipes/Demo.recipe` — 将 Lexurgy 音变规则应用到 `word` 属性。",
  "demo.readme.protoItem":
    "- `Words/Proto` — 每个原始词对应一篇笔记，包含 `word:` 前置元数据。",
  "demo.readme.changesItem": "- `Changes/Demo.lsc` — Lexurgy 音变规则。",
  "demo.readme.fontFileItem":
    "- `Fonts/NotoSansGothic-Regular.ttf` — 字体演示使用的 OFL 字体。",
  "demo.readme.fontDemoItem":
    "- `Notes/Font demo.md` — 行内 `{nickname: text}` 示例。",
  "demo.readme.treeDemoItem":
    "- `Notes/Tree demo.md` — 节点标签中包含自定义字体的句法树。",
  "demo.readme.runTip":
    "打开配方并点击 **{runButton}**。生成的副本会出现在 `Words/Modern` 中，原始词笔记保持不变。",
  "demo.readme.installTip":
    "请单独安装官方 Lexurgy CLI，然后将其添加到 PATH 或在 Langscape 设置中进行配置。",
  "demo.proto.apaDesc": "演示配方所使用的构拟原始词形。",
};
