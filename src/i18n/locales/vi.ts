import type { TranslationCatalog } from "../types";

export const vi: TranslationCatalog = {
  // Common
  "common.cancel": "Hủy",
  "common.ok": "OK",
  "common.continue": "Tiếp tục",
  "common.save": "Lưu",
  "common.delete": "Xóa",
  "common.remove": "Gỡ bỏ",
  "common.insert": "Chèn",
  "common.search": "Tìm kiếm",
  "common.settings": "Cài đặt",
  "common.advanced": "Nâng cao",
  "common.retry": "Thử lại",
  "common.back": "Quay lại",
  "common.checking": "Đang kiểm tra…",
  "common.notFound": "không tìm thấy",

  // Commands
  "commands.insertFontSpan": "Chèn văn bản phông chữ tùy chỉnh",
  "commands.insertSyntaxTree": "Chèn cây cú pháp",
  "commands.mergeTableCells": "Gộp ô bảng",
  "commands.splitTableCell": "Tách ô bảng đã gộp",
  "commands.rescanFonts": "Quét lại phông chữ trong kho",
  "commands.createStarterVault": "Tạo kho khởi đầu",
  "commands.openSettings": "Mở cài đặt",
  "commands.createSoundChangeFile": "Tạo tệp biến đổi âm",
  "commands.createRecipe": "Tạo công thức",

  // Context menus
  "menus.syntaxTree": "Cây cú pháp",
  "menus.newLexurgyFile": "Tệp Lexurgy mới",
  "menus.newRecipe": "Công thức mới",
  "menus.mergeCells": "Gộp ô",
  "menus.splitCells": "Tách ô",

  // Notices & desktop defaults
  "notices.openMarkdownForFont":
    "Mở một ghi chú Markdown để chèn văn bản phông chữ tùy chỉnh.",
  "notices.noFontsLoaded":
    "Chưa tải phông chữ nào. Hãy thả tệp phông chữ vào bất kỳ đâu trong kho.",
  "notices.openMarkdownForTree": "Mở một ghi chú Markdown để chèn cây cú pháp.",
  "notices.loadedFontsOne": "Langscape đã tải 1 phông chữ.",
  "notices.loadedFontsMany": "Langscape đã tải {count} phông chữ.",
  "notices.createStarterVaultFailed": "Không thể tạo kho khởi đầu: {error}",
  "notices.createFileFailed": "Không thể tạo tệp .{extension}: {error}",
  "desktop.defaultSoundChangeFileName": "Biến đổi âm",
  "desktop.defaultRecipeFileName": "Công thức",

  // Settings
  "settings.fonts.heading": "Phông chữ",
  "settings.fonts.vaultFontsName": "Phông chữ trong kho",
  "settings.fonts.vaultFontsDesc":
    "Phông chữ được tự động tìm thấy ở mọi nơi trong kho. Đặt một bí danh ngắn để dùng {nickname: text} trong ghi chú.",
  "settings.fonts.rescan": "Quét lại",
  "settings.fonts.discoveredName": "Phông chữ đã tìm thấy",
  "settings.fonts.loadedOne": "Đã tải 1 phông chữ.",
  "settings.fonts.loadedMany": "Đã tải {count} phông chữ.",
  "settings.fonts.empty":
    "Không tìm thấy phông chữ nào. Hãy thả tệp .ttf/.otf/.woff/.woff2 vào bất kỳ đâu trong kho, rồi nhấn Quét lại.",
  "settings.fonts.sourceVault": "kho",
  "settings.fonts.sourceWeb": "web",
  "settings.fonts.loadError": "Không thể tải phông chữ: {error}",
  "settings.fonts.setNicknameAria": "Đặt bí danh phông chữ",
  "settings.fonts.moreOptionsAria": "Tùy chọn khác cho {name}",
  "settings.fonts.disableHeaderBold": "Tắt chữ đậm trong tiêu đề",
  "settings.fonts.deleteFontAria": "Xóa phông chữ",
  "settings.fonts.removeFontAria": "Gỡ bỏ phông chữ",
  "settings.fonts.nicknameModalTitle": "Bí danh phông chữ",
  "settings.fonts.nicknameModalDesc":
    "Mã ngắn dùng cho {nickname: text}. Dùng chữ cái, chữ số, dấu gạch dưới hoặc dấu gạch ngang; để trống để dùng tên phông chữ.",
  "settings.fonts.nicknameInvalid":
    "Bí danh chỉ được chứa chữ cái, chữ số, dấu gạch dưới và dấu gạch ngang.",
  "settings.fonts.nicknameInUse": "Bí danh phông chữ này đã được sử dụng.",
  "settings.fonts.deleteConfirmTitle": 'Xóa "{name}"?',
  "settings.fonts.removeConfirmTitle": 'Gỡ bỏ "{name}"?',
  "settings.fonts.deleteConfirmBody": 'Thao tác này sẽ chuyển "{path}" vào thùng rác.',
  "settings.fonts.removeConfirmBody":
    "Thao tác này sẽ gỡ mục phông chữ khỏi cài đặt Langscape.",
  "settings.fonts.deletedNotice": 'Đã xóa "{name}".',
  "settings.fonts.removedNotice": 'Đã gỡ bỏ "{name}".',
  "settings.fonts.deleteFailedNotice": "Không thể xóa phông chữ: {error}",
  "settings.lexurgy.heading": "Lexurgy",
  "settings.lexurgy.statusName": "Trạng thái Lexurgy",
  "settings.lexurgy.openReleases": "Mở trang phát hành chính thức của Lexurgy",
  "settings.lexurgy.testButton": "Kiểm tra",
  "settings.lexurgy.testSuccess": "Lexurgy hoạt động bình thường ({version}).",
  "settings.lexurgy.testFailed": "Kiểm tra Lexurgy thất bại: {error}",
  "settings.lexurgy.javaPathName": "Đường dẫn Java",
  "settings.lexurgy.javaPathDesc": "Để trống để dùng JAVA_HOME hoặc java trong PATH.",
  "settings.lexurgy.lexurgyPathName": "Đường dẫn Lexurgy",
  "settings.lexurgy.lexurgyPathDesc": "Thư mục cài đặt, tập lệnh bin hoặc tệp .jar.",
  "settings.lexurgy.thirdPartyName": "Thông báo bên thứ ba",
  "settings.lexurgy.thirdPartyDesc":
    "Lexurgy là chương trình GPL-3.0 riêng biệt và không được đóng gói kèm theo Langscape.",
  "settings.lexurgy.desktopOnly":
    "Lexurgy và công thức biến đổi âm chỉ khả dụng trên máy tính.",
  "settings.lexurgy.getJava": "Tải Java",

  // Fonts
  "fonts.picker.title": "Chèn văn bản phông chữ tùy chỉnh",
  "fonts.picker.desc":
    "Chọn một phông chữ từ kho của bạn. Cú pháp được chèn hoạt động trong Xem trước trực tiếp, Chế độ đọc và HTML đã xuất.",
  "fonts.picker.filterPlaceholder": "Lọc phông chữ…",
  "fonts.picker.noMatches": "Không có phông chữ nào khớp với tìm kiếm này.",
  "fonts.picker.empty":
    "Chưa tìm thấy phông chữ nào. Hãy thả tệp .ttf/.otf/.woff/.woff2 vào bất kỳ đâu trong kho.",
  "fonts.picker.vaultFont": "phông chữ trong kho",
  "fonts.picker.webFont": "phông chữ web",
  "fonts.render.editPlaceholderTitle": "Chỉnh sửa văn bản {name}",
  "fonts.render.typeToPreview": "Nhập để xem trước…",
  "fonts.manager.fileNotFound": "Không tìm thấy tệp phông chữ tùy chỉnh: {path}",
  "fonts.manager.couldNotRead": "Không thể đọc {path}: {error}",
  "fonts.manager.sourceUnreadable": "Không thể đọc nguồn phông chữ.",
  "fonts.manager.unknownError": "Lỗi phông chữ không xác định",

  // Path picker
  "pathPicker.noMatches": "Không có kết quả khớp",
  "pathPicker.create": "Tạo “{path}”",

  // Syntax trees
  "tree.addChildNode": "Thêm nút con",
  "tree.addSubtext": "Thêm văn bản phụ",
  "tree.editSubtext": "Sửa văn bản phụ",
  "tree.addNodeSubtextAria": "Thêm văn bản phụ cho nút",
  "tree.editNodeSubtextAria": "Sửa văn bản phụ của nút",
  "tree.subtextPlaceholder": "đặc trưng",
  "tree.deleteNode": "Xóa nút",
  "tree.deleteTree": "Xóa cây",
  "tree.alignLeft": "Căn trái cây",
  "tree.alignCenter": "Căn giữa cây",
  "tree.confirmDeleteTitle": "Xóa cây con?",
  "tree.thisNode": "nút này",
  "tree.confirmDeleteBodyOne": "Xóa “{label}” và 1 nút con cháu của nó?",
  "tree.confirmDeleteBodyMany": "Xóa “{label}” và {count} nút con cháu của nó?",
  "tree.drag.hint": "Thả lên nhãn hoặc dấu đánh dấu bên cạnh",
  "tree.drag.child": "Thêm làm nút con cuối cùng",
  "tree.drag.before": "Chèn trước",
  "tree.drag.after": "Chèn sau",

  // Tables
  "table.error.cursorNotInTable": "Hãy đặt con trỏ vào trong một bảng Markdown trước.",
  "table.error.selectionOutsideTable": "Vùng chọn phải nằm gọn trong một bảng Markdown.",
  "table.error.selectAtLeastTwo": "Chọn ít nhất hai ô để gộp.",
  "table.error.notMerged": "Ô này chưa được gộp.",
  "table.error.noCellLeft": "Không có ô nào ở bên trái.",
  "table.error.noCellRight": "Không có ô nào ở bên phải.",
  "table.error.noCellUp": "Không có ô nào ở phía trên.",
  "table.error.noCellDown": "Không có ô nào ở phía dưới.",

  // Sound changes & test bench
  "soundchange.viewTitle": "Biến đổi âm",
  "soundchange.notChecked": "Chưa kiểm tra",
  "soundchange.resizerAria": "Thay đổi kích thước khung thử nghiệm",
  "soundchange.resizerTitle":
    "Kéo để thay đổi kích thước khung thử nghiệm · nhấp đúp để đặt lại",
  "soundchange.compiles": "Biên dịch hợp lệ",
  "soundchange.validLexurgy": "Lexurgy hợp lệ",
  "soundchange.errorStatus": "Lỗi",
  "soundchange.errorStatusLine": "Lỗi · dòng {line}",
  "soundchange.invalidFile": "Tệp Lexurgy không hợp lệ",
  "soundchange.lineLabel": "Dòng {line}",
  "soundchange.lineError": "Dòng {line}: {message}",
  "soundchange.clickToJumpError": "Nhấp để đi tới vị trí lỗi",
  "soundchange.testBench": "Khung thử nghiệm",
  "soundchange.runAria": "Áp dụng biến đổi âm cho các từ thử nghiệm",
  "soundchange.run": "Chạy",
  "soundchange.running": "Đang chạy…",
  "soundchange.docsAria": "Mở tài liệu Lexurgy",
  "soundchange.docs": "Tài liệu",
  "soundchange.openDocsFailed": "Không thể mở thẻ Tài liệu Lexurgy.",
  "soundchange.words": "Từ",
  "soundchange.fromRule": "Từ quy tắc",
  "soundchange.allRules": "Tất cả quy tắc",
  "soundchange.stopBefore": "Dừng trước",
  "soundchange.endOfFile": "Cuối tệp",
  "soundchange.traceAppliedRules": "Theo dõi các quy tắc đã áp dụng",
  "soundchange.checkingLexurgy": "Đang kiểm tra Lexurgy…",
  "soundchange.lexurgyReady": "Lexurgy sẵn sàng",
  "soundchange.lexurgyReadyVersion": "Lexurgy sẵn sàng · {version}",
  "soundchange.lexurgyNotFound": "Không tìm thấy Lexurgy",
  "soundchange.lexurgyUnavailable": "Lexurgy không khả dụng",
  "soundchange.enterWordError": "Nhập ít nhất một từ để thử nghiệm.",
  "soundchange.tooManyWordsError":
    "Quá nhiều từ ({count}); khung thử nghiệm giới hạn tối đa {max} từ.",
  "soundchange.emptyFileError": "Tệp biến đổi âm đang trống.",
  "soundchange.lexurgyRequired": "Cần có Lexurgy",
  "soundchange.whatIsLexurgy": "Lexurgy là gì?",
  "soundchange.tableInput": "Đầu vào",
  "soundchange.tableOutput": "Đầu ra",
  "soundchange.tableTrace": "Theo dõi",
  "soundchange.showTraceForAria": "Hiển thị vết theo dõi cho {word}",
  "soundchange.noTraceCollected":
    "Không có dữ liệu theo dõi nào được ghi nhận cho lần chạy này. Hãy chạy lại khi đã bật “Theo dõi các quy tắc đã áp dụng”.",
  "soundchange.noRulesChanged": "Không có quy tắc nào làm thay đổi các từ đã chọn.",
  "soundchange.scrollTraceLeft": "Cuộn bảng theo dõi sang trái",
  "soundchange.scrollTraceRight": "Cuộn bảng theo dõi sang phải",
  "soundchange.traceTableAria": "Bảng theo dõi; cuộn ngang để xem thêm từ",
  "soundchange.traceTableTitle": "Cuộn ngang để xem thêm từ",
  "soundchange.tableIteration": "Lần lặp",

  // Lexurgy docs & environment
  "lexurgy.setupHint":
    "Tự tải xuống và giải nén Lexurgy CLI chính thức, rồi thiết lập đường dẫn Lexurgy trong cài đặt Langscape hoặc thêm lexurgy vào PATH.",
  "lexurgy.docs.title": "Tài liệu Lexurgy",
  "lexurgy.docs.contents": "Mục lục",
  "lexurgy.docs.jumpToSection": "Đi tới mục",
  "lexurgy.docs.viewOnline": "Xem trực tuyến",
  "lexurgy.docs.loading": "Đang tải tài liệu Lexurgy…",
  "lexurgy.docs.loadFailed":
    "Không thể tải tài liệu Lexurgy. Hãy kiểm tra kết nối, thử lại hoặc dùng Xem trực tuyến.",
  "lexurgy.docs.inputWords": "Từ đầu vào",
  "lexurgy.docs.examplesUnavailable": "Các ví dụ không khả dụng trong thẻ này. ",
  "lexurgy.docs.viewInteractiveOnline": "Xem các ví dụ tương tác trực tuyến",
  "lexurgy.docs.noArticle": "Sổ tay chính thức không trả về bài viết nào.",
  "lexurgy.error.desktopOnly": "Lexurgy chỉ khả dụng trên máy tính.",
  "lexurgy.error.javaNotFound":
    "Không tìm thấy Java. Lexurgy khuyến nghị Java 17 trở lên. Hãy cài đặt một JRE, rồi thiết lập đường dẫn của nó trong cài đặt Langscape (hoặc thêm java vào PATH).",
  "lexurgy.error.configuredPathUnusable":
    "Không thể sử dụng đường dẫn Lexurgy đã cấu hình: {path}",
  "lexurgy.error.notFound":
    "Không tìm thấy Lexurgy. Hãy tải xuống và giải nén CLI chính thức riêng, hoặc trỏ Langscape tới bản cài đặt có sẵn trong phần cài đặt.",
  "lexurgy.error.notInstalled": "Chưa cài đặt Lexurgy.",
  "lexurgy.error.notInstalledHint":
    "Chưa cài đặt Lexurgy. Hãy tải xuống riêng, rồi cấu hình đường dẫn của nó trong cài đặt Langscape.",
  "lexurgy.error.serverStopped": "Máy chủ Lexurgy đã dừng.",
  "lexurgy.error.startTimeout":
    "Lexurgy không khởi động trong vòng {seconds} giây. Hãy kiểm tra đường dẫn Java và Lexurgy trong cài đặt Langscape.",
  "lexurgy.error.responseTimeout":
    "Lexurgy mất quá {seconds} giây để phản hồi. Tiến trình đã được khởi động lại.",
  "lexurgy.error.unexpectedApplyResponse":
    "Lexurgy trả về phản hồi không mong đợi cho yêu cầu áp dụng.",
  "lexurgy.error.writeFailed": "Không thể ghi tới Lexurgy: {error}",
  "lexurgy.error.exitedUnexpectedly":
    "Tiến trình Lexurgy đã thoát đột ngột ({reason}). Hãy kiểm tra xem Java và Lexurgy đã được cài đặt đúng chưa.",
  "lexurgy.error.unknownReason": "không rõ",
  "lexurgy.error.commandNotFound":
    'Không tìm thấy "{command}". Hãy cài đặt Lexurgy hoặc thiết lập đường dẫn Java/Lexurgy trong phần cài đặt.',
  "lexurgy.error.couldNotStart": "Không thể khởi động Lexurgy ({command}): {error}",
  "lexurgy.error.unknownProtocolError": "Lỗi Lexurgy không xác định",
  "lexurgy.install.onPath": "Lexurgy trong PATH ({path})",
  "lexurgy.install.existing": "Lexurgy có sẵn",
  "lexurgy.install.existingVersion": "Lexurgy có sẵn {version}",
  "lexurgy.install.jar": "Tệp jar Lexurgy ({path})",
  "lexurgy.install.executable": "Tệp thực thi Lexurgy ({path})",

  // Recipes
  "recipe.title": "Công thức biến đổi âm",
  "recipe.subtitle":
    "Áp dụng một chuỗi biến đổi âm theo thứ tự lên một thuộc tính trong các ghi chú từ vựng của bạn.",
  "recipe.settingsAria": "Cài đặt công thức",
  "recipe.section.inputTitle": "Đầu vào",
  "recipe.section.inputHint":
    "Chọn một thư mục, rồi chuyển đổi tiêu đề ghi chú hoặc một thuộc tính văn bản.",
  "recipe.inputFolder": "Thư mục đầu vào",
  "recipe.chooseInputFolder": "Chọn thư mục đầu vào",
  "recipe.property": "Thuộc tính",
  "recipe.section.changesTitle": "Biến đổi âm",
  "recipe.section.changesHint":
    "Các tệp chạy từ trên xuống dưới. Mỗi bước có thể bỏ qua từng quy tắc riêng lẻ.",
  "recipe.addSoundChangesButton": "Thêm biến đổi âm…",
  "recipe.addSoundChangesTitle": "Thêm biến đổi âm",
  "recipe.section.outputTitle": "Đầu ra",
  "recipe.section.outputHint":
    "Ghi bản sao của các ghi chú khớp vào một thư mục riêng. Mỗi lần chạy sẽ thay thế các ghi chú đầu ra có cùng tên tệp.",
  "recipe.outputFolder": "Thư mục đầu ra",
  "recipe.chooseOutputFolder": "Chọn thư mục đầu ra",
  "recipe.runButton": "Chạy công thức",
  "recipe.recovery.title": "Không thể đọc công thức này",
  "recipe.recovery.desc":
    "Tệp công thức dùng JSON chứ không dùng YAML. Hãy sửa mã nguồn bên dưới hoặc xóa để bắt đầu lại. Sẽ không có gì được lưu cho đến khi bạn áp dụng mã nguồn đọc được.",
  "recipe.recovery.sourceAria": "Mã nguồn công thức",
  "recipe.recovery.applySource": "Áp dụng mã nguồn",
  "recipe.vaultRoot": "Thư mục gốc của kho (/)",
  "recipe.chooseFolder": "Chọn thư mục…",
  "recipe.folderAriaValue": "{label}: {path}",
  "recipe.searchFoldersOrNew": "Tìm thư mục hoặc nhập đường dẫn mới…",
  "recipe.searchFolders": "Tìm thư mục…",
  "recipe.searchLscFiles": "Tìm tệp .lsc…",
  "recipe.choosePropertyOption": "Chọn tiêu đề hoặc thuộc tính…",
  "recipe.noteTitleOption": "Tiêu đề ghi chú (tên tệp)",
  "recipe.hint.titleTarget": "Thay đổi tên tệp của từng bản sao, không đổi nội dung.",
  "recipe.hint.findingProperties": "Đang tìm thuộc tính văn bản…",
  "recipe.hint.propertyUnavailable": "“{property}” không có trong thư mục này.",
  "recipe.hint.noPropertiesFound":
    "Không tìm thấy thuộc tính văn bản không trống nào trong các ghi chú của thư mục này.",
  "recipe.hint.chooseInputForProperties":
    "Chọn một thư mục đầu vào để xem các thuộc tính văn bản của nó.",
  "recipe.hint.addLscToRun": "Thêm ít nhất một tệp .lsc để chạy công thức.",
  "recipe.moveChangeUp": "Di chuyển {path} (bước {step}) lên trên",
  "recipe.moveChangeDown": "Di chuyển {path} (bước {step}) xuống dưới",
  "recipe.removeChange": "Gỡ bỏ {path} (bước {step})",
  "recipe.rulesSkipped": " · bỏ qua {count}",
  "recipe.readingRules": "Đang đọc các quy tắc…",
  "recipe.uncheckRuleHint": "Bỏ chọn một quy tắc để bỏ qua nó ở bước này.",
  "recipe.noNamedRules": "Không tìm thấy quy tắc có tên nào trong tệp này.",
  "recipe.savedRulesMissing": "Các quy tắc đã lưu không còn được tìm thấy: {rules}.",
  "recipe.clearMissingRules": "Xóa các quy tắc bị thiếu",
  "recipe.blocker.chooseInput": "Chọn một thư mục đầu vào.",
  "recipe.blocker.findingProperties": "Đang tìm thuộc tính…",
  "recipe.blocker.couldNotReadProperties":
    "Không thể đọc các thuộc tính từ thư mục đầu vào.",
  "recipe.blocker.chooseProperty": "Chọn tiêu đề ghi chú hoặc một thuộc tính văn bản.",
  "recipe.blocker.addChange": "Thêm một tệp biến đổi âm.",
  "recipe.blocker.chooseOutput": "Chọn một thư mục đầu ra.",
  "recipe.blocker.sameFolders": "Chọn một thư mục đầu ra khác với thư mục đầu vào.",
  "recipe.status.running": "Đang chạy công thức…",
  "recipe.status.waiting": "Đang chờ lần chạy trước…",
  "recipe.status.ready": "Sẵn sàng chạy.",
  "recipe.result.wroteOne": "Đã ghi 1 ghi chú.",
  "recipe.result.wroteMany": "Đã ghi {count} ghi chú.",
  "recipe.result.wroteOneWithSkipped": "Đã ghi 1 ghi chú · bỏ qua {skipped}.",
  "recipe.result.wroteManyWithSkipped": "Đã ghi {count} ghi chú · bỏ qua {skipped}.",
  "recipe.error.noLscFiles": "Không tìm thấy tệp .lsc nào trong kho.",
  "recipe.error.lscNotFound": "Không tìm thấy tệp biến đổi âm này.",
  "recipe.error.chooseFolders":
    "Chọn thư mục đầu vào và đầu ra trước khi chạy công thức.",
  "recipe.error.chooseProperty":
    "Chọn tiêu đề ghi chú hoặc một thuộc tính văn bản trong frontmatter trước khi chạy công thức.",
  "recipe.error.addChange": "Thêm một tệp biến đổi âm trước khi chạy công thức.",
  "recipe.error.differentFolders":
    "Thư mục đầu vào và đầu ra của công thức phải khác nhau.",
  "recipe.error.lscMissing": "Không tìm thấy tệp biến đổi âm (.lsc).",
  "recipe.error.lexurgyResultCount":
    "Lexurgy không trả về đủ một kết quả văn bản cho cả {count} đầu vào.",
  "recipe.error.inputFolderMissing": 'Thư mục đầu vào "{path}" không tồn tại.',
  "recipe.error.invalidVaultPath": 'Đường dẫn kho không hợp lệ "{path}".',
  "recipe.error.outputFolderOccupied":
    'Đường dẫn thư mục đầu ra "{path}" đang bị chiếm bởi một tệp.',
  "recipe.error.duplicateOutput":
    'Có nhiều hơn một ghi chú đầu vào sẽ tạo ra "{path}".',
  "recipe.error.outputNotOrdinaryFile":
    'Đường dẫn đầu ra "{path}" không phải tệp thông thường; công thức sẽ không thay thế nó.',
  "recipe.error.outputNotWritableNote":
    'Đường dẫn đầu ra "{path}" đã tồn tại nhưng không phải ghi chú Markdown có thể ghi.',
  "recipe.error.invalidTitleEmpty":
    "Tiêu đề ghi chú {title} không hợp lệ: rỗng hoặc chỉ chứa khoảng trắng.",
  "recipe.error.invalidTitleDot":
    "Tiêu đề ghi chú {title} không hợp lệ: bắt đầu bằng dấu chấm, mà Obsidian coi là ẩn.",
  "recipe.error.invalidTitleIllegalChar":
    "Tiêu đề ghi chú {title} không hợp lệ: chứa ký tự không được phép trong tên tệp.",
  "recipe.error.invalidTitleReserved":
    "Tiêu đề ghi chú {title} không hợp lệ: là tên thiết bị dành riêng.",
  "recipe.error.invalidTitleTooLong":
    "Tiêu đề ghi chú {title} không hợp lệ: tên tệp vượt quá 255 byte.",
  "recipe.error.yamlLocateFailed": "Không thể xác định vị trí giá trị YAML đã chọn.",
  "recipe.error.yamlAnchorReferenced":
    "Giá trị YAML đã chọn là một neo đang được dùng ở nơi khác trong ghi chú.",
  "recipe.error.yamlReplaceFailed":
    "Không thể thay thế an toàn đoạn văn bản YAML đã chọn.",
  "recipe.error.folderIsLink":
    'Thư mục "{path}" là một liên kết. Hãy chọn vị trí gốc của nó.',
  "recipe.error.folderOccupied":
    'Đường dẫn thư mục "{path}" đang bị chiếm bởi một tệp.',
  "recipe.error.folderNestedVault":
    'Thư mục "{path}" thuộc về một kho Obsidian khác.',
  "recipe.error.disabledRuleNotFound": 'Không tìm thấy quy tắc bị tắt "{name}".',
  "recipe.error.ambiguousRuleBody":
    'Không thể xác định phần thân của quy tắc "{name}" tại dòng {line}.',
  "recipe.error.invalidJson": "JSON công thức không hợp lệ: {error}",
  "recipe.error.expectedObject": "Công thức không hợp lệ: cần một đối tượng JSON.",
  "recipe.error.invalidTarget":
    'Công thức không hợp lệ: nếu được đặt, target phải là "title".',
  "recipe.error.invalidFolders":
    'Công thức không hợp lệ: inputFolder và outputFolder phải là đường dẫn ("/" cho thư mục gốc của kho) hoặc null.',
  "recipe.error.invalidProperty": "Công thức không hợp lệ: property phải là văn bản.",
  "recipe.error.invalidChanges": "Công thức không hợp lệ: changes phải là một mảng.",
  "recipe.error.invalidChangeItem":
    "Công thức không hợp lệ: bước thay đổi {index} cần một đường dẫn tệp và mảng disabledRules chứa tên các quy tắc.",

  // Starter vault / demo
  "demo.noticeDesktop":
    "Đã tạo kho khởi đầu Langscape. Mở Demo.recipe và nhấn Chạy công thức.",
  "demo.noticeMobile":
    "Đã tạo kho khởi đầu Langscape. Hãy thử các ghi chú mẫu về phông chữ và cây cú pháp.",
  "demo.tree.heading": "Cây cú pháp",
  "demo.tree.intro": "Mỗi cây nằm trên một dòng Markdown riêng:",
  "demo.tree.desktopTip":
    "Phông chữ hiển thị ngay trong nhãn nút. Di chuột vào một nút để hiện điều khiển thêm và xóa, nhấp vào nhãn để đổi tên, kéo một nút để di chuyển cây con của nó, và dùng nút chuyển ở góc trên bên phải để căn chỉnh cây.",
  "demo.tree.mobileTip":
    "Phông chữ hiển thị ngay trong nhãn nút. Chuyển sang Chế độ đọc để xem cây đã hiển thị.",
  "demo.font.heading": "Hệ thống chữ viết tùy chỉnh",
  "demo.font.intro1":
    "Langscape tự tải mọi tệp `.ttf`, `.otf`, `.woff` hoặc `.woff2` trong kho và gán cho nó một họ phông chữ CSS.",
  "demo.font.intro2":
    "Dùng cú pháp nội dòng bên dưới trong Xem trước trực tiếp hoặc Chế độ đọc:",
  "demo.font.rendersAs":
    "`{Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}` hiển thị thành {Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}.",
  "demo.font.frontmatterIntro":
    "Để đặt phông chữ cho toàn bộ ghi chú, hãy dùng frontmatter:",
  "demo.font.commandTip":
    "Thử lệnh **Langscape: {command}** để chọn phông chữ trực quan.",
  "demo.readme.heading": "Bản minh họa Langscape",
  "demo.readme.intro": "Thư mục này được tạo bởi lệnh **Langscape: {command}**.",
  "demo.readme.recipeItem":
    "- `Recipes/Demo.recipe` — áp dụng các biến đổi Lexurgy lên thuộc tính `word`.",
  "demo.readme.protoItem":
    "- `Words/Proto` — mỗi từ nguyên thủy một ghi chú, với `word:` trong frontmatter.",
  "demo.readme.changesItem": "- `Changes/Demo.lsc` — các biến đổi âm Lexurgy.",
  "demo.readme.fontFileItem":
    "- `Fonts/NotoSansGothic-Regular.ttf` — một phông chữ giấy phép OFL dùng cho bản minh họa phông chữ.",
  "demo.readme.fontDemoItem":
    "- `Notes/Font demo.md` — các ví dụ `{nickname: text}` nội dòng.",
  "demo.readme.treeDemoItem":
    "- `Notes/Tree demo.md` — một cây cú pháp có phông chữ bên trong nhãn nút.",
  "demo.readme.runTip":
    "Mở công thức và nhấn **{runButton}**. Các bản sao sẽ xuất hiện trong `Words/Modern`; các ghi chú nguyên thủy được giữ nguyên.",
  "demo.readme.installTip":
    "Cài đặt riêng Lexurgy CLI chính thức, rồi thêm vào PATH hoặc cấu hình trong cài đặt Langscape.",
  "demo.proto.apaDesc": "Một dạng nguyên thủy được phục nguyên dùng cho công thức mẫu.",
};
