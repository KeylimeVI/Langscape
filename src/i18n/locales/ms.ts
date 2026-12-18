import type { TranslationCatalog } from "../types";

export const ms: TranslationCatalog = {
  // Common
  "common.cancel": "Batal",
  "common.ok": "OK",
  "common.continue": "Teruskan",
  "common.save": "Simpan",
  "common.delete": "Padam",
  "common.remove": "Alih keluar",
  "common.insert": "Sisip",
  "common.search": "Cari",
  "common.settings": "Tetapan",
  "common.advanced": "Lanjutan",
  "common.retry": "Cuba lagi",
  "common.back": "Kembali",
  "common.checking": "Menyemak…",
  "common.notFound": "tidak ditemui",

  // Commands
  "commands.insertFontSpan": "Sisip teks fon tersuai",
  "commands.insertSyntaxTree": "Sisip pokok sintaksis",
  "commands.mergeTableCells": "Cantumkan sel jadual",
  "commands.splitTableCell": "Asingkan sel jadual yang dicantum",
  "commands.rescanFonts": "Imbas semula fon vault",
  "commands.createStarterVault": "Cipta vault permulaan",
  "commands.openSettings": "Buka tetapan",
  "commands.createSoundChangeFile": "Cipta fail perubahan bunyi",
  "commands.createRecipe": "Cipta resipi",

  // Context menus
  "menus.syntaxTree": "Pokok sintaksis",
  "menus.newLexurgyFile": "Fail Lexurgy baharu",
  "menus.newRecipe": "Resipi baharu",
  "menus.mergeCells": "Cantumkan sel",
  "menus.splitCells": "Asingkan sel",

  // Notices & desktop defaults
  "notices.openMarkdownForFont": "Buka nota Markdown untuk menyisip teks fon tersuai.",
  "notices.noFontsLoaded": "Tiada fon dimuatkan. Letakkan fail fon di mana-mana dalam vault.",
  "notices.openMarkdownForTree": "Buka nota Markdown untuk menyisip pokok sintaksis.",
  "notices.loadedFontsOne": "Langscape memuatkan 1 fon.",
  "notices.loadedFontsMany": "Langscape memuatkan {count} fon.",
  "notices.createStarterVaultFailed": "Tidak dapat mencipta vault permulaan: {error}",
  "notices.createFileFailed": "Tidak dapat mencipta fail .{extension}: {error}",
  "desktop.defaultSoundChangeFileName": "Perubahan bunyi",
  "desktop.defaultRecipeFileName": "Resipi",

  // Settings
  "settings.fonts.heading": "Fon",
  "settings.fonts.vaultFontsName": "Fon vault",
  "settings.fonts.vaultFontsDesc":
    "Fon dikesan di seluruh vault. Tetapkan nama samaran pendek untuk menggunakan {nickname: text} dalam nota.",
  "settings.fonts.rescan": "Imbas semula",
  "settings.fonts.discoveredName": "Fon yang dikesan",
  "settings.fonts.loadedOne": "1 fon dimuatkan.",
  "settings.fonts.loadedMany": "{count} fon dimuatkan.",
  "settings.fonts.empty":
    "Tiada fon ditemui. Letakkan fail .ttf/.otf/.woff/.woff2 di mana-mana dalam vault, kemudian tekan Imbas semula.",
  "settings.fonts.sourceVault": "vault",
  "settings.fonts.sourceWeb": "web",
  "settings.fonts.loadError": "Tidak dapat memuatkan fon: {error}",
  "settings.fonts.setNicknameAria": "Tetapkan nama samaran fon",
  "settings.fonts.moreOptionsAria": "Lagi pilihan untuk {name}",
  "settings.fonts.disableHeaderBold": "Nyahdayakan tebal dalam tajuk",
  "settings.fonts.deleteFontAria": "Padam fon",
  "settings.fonts.removeFontAria": "Alih keluar fon",
  "settings.fonts.nicknameModalTitle": "Nama samaran fon",
  "settings.fonts.nicknameModalDesc":
    "Kod ringkas untuk {nickname: text}. Gunakan huruf, nombor, garis bawah atau tanda sempang; biarkan kosong untuk menggunakan nama fon.",
  "settings.fonts.nicknameInvalid":
    "Nama samaran hanya boleh mengandungi huruf, nombor, garis bawah dan tanda sempang.",
  "settings.fonts.nicknameInUse": "Nama samaran fon itu telah digunakan.",
  "settings.fonts.deleteConfirmTitle": 'Padam "{name}"?',
  "settings.fonts.removeConfirmTitle": 'Alih keluar "{name}"?',
  "settings.fonts.deleteConfirmBody": 'Tindakan ini memindahkan "{path}" ke tong sampah.',
  "settings.fonts.removeConfirmBody": "Tindakan ini mengalih keluar entri fon daripada tetapan Langscape.",
  "settings.fonts.deletedNotice": '"{name}" dipadam.',
  "settings.fonts.removedNotice": '"{name}" dialih keluar.',
  "settings.fonts.deleteFailedNotice": "Tidak dapat memadam fon: {error}",
  "settings.lexurgy.heading": "Lexurgy",
  "settings.lexurgy.statusName": "Status Lexurgy",
  "settings.lexurgy.openReleases": "Buka keluaran rasmi Lexurgy",
  "settings.lexurgy.testButton": "Uji",
  "settings.lexurgy.testSuccess": "Lexurgy berfungsi ({version}).",
  "settings.lexurgy.testFailed": "Ujian Lexurgy gagal: {error}",
  "settings.lexurgy.javaPathName": "Laluan Java",
  "settings.lexurgy.javaPathDesc": "Jika kosong, gunakan JAVA_HOME atau java dalam PATH.",
  "settings.lexurgy.lexurgyPathName": "Laluan Lexurgy",
  "settings.lexurgy.lexurgyPathDesc": "Direktori pemasangan, skrip bin atau .jar.",
  "settings.lexurgy.thirdPartyName": "Notis pihak ketiga",
  "settings.lexurgy.thirdPartyDesc":
    "Lexurgy ialah atur cara GPL-3.0 berasingan dan tidak disertakan bersama Langscape.",
  "settings.lexurgy.desktopOnly":
    "Lexurgy dan resipi perubahan bunyi hanya tersedia pada komputer meja.",
  "settings.lexurgy.getJava": "Dapatkan Java",

  // Fonts
  "fonts.picker.title": "Sisip teks fon tersuai",
  "fonts.picker.desc":
    "Pilih fon daripada vault anda. Penanda yang disisip berfungsi dalam Pratonton Langsung, Paparan Bacaan dan HTML yang dieksport.",
  "fonts.picker.filterPlaceholder": "Tapis fon…",
  "fonts.picker.noMatches": "Tiada fon yang sepadan dengan carian tersebut.",
  "fonts.picker.empty":
    "Tiada fon ditemui lagi. Letakkan fail .ttf/.otf/.woff/.woff2 di mana-mana dalam vault.",
  "fonts.picker.vaultFont": "fon vault",
  "fonts.picker.webFont": "fon web",
  "fonts.render.editPlaceholderTitle": "Sunting teks {name}",
  "fonts.render.typeToPreview": "Taip untuk pratonton…",
  "fonts.manager.fileNotFound": "Fail fon tersuai tidak ditemui: {path}",
  "fonts.manager.couldNotRead": "Tidak dapat membaca {path}: {error}",
  "fonts.manager.sourceUnreadable": "Sumber fon tidak dapat dibaca.",
  "fonts.manager.unknownError": "Ralat fon tidak diketahui",

  // Path picker
  "pathPicker.noMatches": "Tiada padanan",
  "pathPicker.create": "Cipta “{path}”",

  // Syntax trees
  "tree.addChildNode": "Tambah nod anak",
  "tree.addSubtext": "Tambah subteks",
  "tree.editSubtext": "Sunting subteks",
  "tree.addNodeSubtextAria": "Tambah subteks nod",
  "tree.editNodeSubtextAria": "Sunting subteks nod",
  "tree.subtextPlaceholder": "ciri",
  "tree.deleteNode": "Padam nod",
  "tree.deleteTree": "Padam pokok",
  "tree.alignLeft": "Jajar pokok ke kiri",
  "tree.alignCenter": "Tengahkan pokok",
  "tree.confirmDeleteTitle": "Padam subpokok?",
  "tree.thisNode": "nod ini",
  "tree.confirmDeleteBodyOne": "Padam “{label}” dan 1 keturunannya?",
  "tree.confirmDeleteBodyMany": "Padam “{label}” dan {count} keturunannya?",
  "tree.drag.hint": "Lepaskan pada label atau tanda sisi",
  "tree.drag.child": "Tambah sebagai anak terakhir",
  "tree.drag.before": "Sisip sebelum",
  "tree.drag.after": "Sisip selepas",

  // Tables
  "table.error.cursorNotInTable": "Letakkan kursor di dalam jadual Markdown dahulu.",
  "table.error.selectionOutsideTable": "Pilihan mestilah kekal dalam satu jadual Markdown.",
  "table.error.selectAtLeastTwo": "Pilih sekurang-kurangnya dua sel untuk dicantumkan.",
  "table.error.notMerged": "Sel ini tidak dicantumkan.",
  "table.error.noCellLeft": "Tiada sel di sebelah kiri.",
  "table.error.noCellRight": "Tiada sel di sebelah kanan.",
  "table.error.noCellUp": "Tiada sel di atas.",
  "table.error.noCellDown": "Tiada sel di bawah.",

  // Sound changes & test bench
  "soundchange.viewTitle": "Perubahan bunyi",
  "soundchange.notChecked": "Belum disemak",
  "soundchange.resizerAria": "Ubah saiz bangku ujian",
  "soundchange.resizerTitle": "Seret untuk mengubah saiz bangku ujian · dwiklik untuk menetapkan semula",
  "soundchange.compiles": "Berjaya dikompilasi",
  "soundchange.validLexurgy": "Lexurgy sah",
  "soundchange.errorStatus": "Ralat",
  "soundchange.errorStatusLine": "Ralat · baris {line}",
  "soundchange.invalidFile": "Fail Lexurgy tidak sah",
  "soundchange.lineLabel": "Baris {line}",
  "soundchange.lineError": "Baris {line}: {message}",
  "soundchange.clickToJumpError": "Klik untuk melompat ke ralat",
  "soundchange.testBench": "Bangku ujian",
  "soundchange.runAria": "Gunakan perubahan bunyi pada perkataan ujian",
  "soundchange.run": "Jalankan",
  "soundchange.running": "Sedang berjalan…",
  "soundchange.docsAria": "Buka dokumentasi Lexurgy",
  "soundchange.docs": "Dokumen",
  "soundchange.openDocsFailed": "Tidak dapat membuka tab Dokumen Lexurgy.",
  "soundchange.words": "Perkataan",
  "soundchange.fromRule": "Daripada peraturan",
  "soundchange.allRules": "Semua peraturan",
  "soundchange.stopBefore": "Berhenti sebelum",
  "soundchange.endOfFile": "Hujung fail",
  "soundchange.traceAppliedRules": "Jejak peraturan yang digunakan",
  "soundchange.checkingLexurgy": "Menyemak Lexurgy…",
  "soundchange.lexurgyReady": "Lexurgy sedia",
  "soundchange.lexurgyReadyVersion": "Lexurgy sedia · {version}",
  "soundchange.lexurgyNotFound": "Lexurgy tidak ditemui",
  "soundchange.lexurgyUnavailable": "Lexurgy tidak tersedia",
  "soundchange.enterWordError": "Masukkan sekurang-kurangnya satu perkataan untuk diuji.",
  "soundchange.tooManyWordsError":
    "Terlalu banyak perkataan ({count}); bangku ujian dihadkan kepada {max}.",
  "soundchange.emptyFileError": "Fail perubahan bunyi kosong.",
  "soundchange.lexurgyRequired": "Lexurgy diperlukan",
  "soundchange.whatIsLexurgy": "Apakah itu Lexurgy?",
  "soundchange.tableInput": "Input",
  "soundchange.tableOutput": "Output",
  "soundchange.tableTrace": "Jejak",
  "soundchange.showTraceForAria": "Tunjukkan jejak untuk {word}",
  "soundchange.noTraceCollected":
    "Tiada jejak dikumpulkan untuk larian ini. Jalankan semula dengan “Jejak peraturan yang digunakan” diaktifkan.",
  "soundchange.noRulesChanged": "Tiada peraturan mengubah perkataan yang dipilih.",
  "soundchange.scrollTraceLeft": "Tatal jejak ke kiri",
  "soundchange.scrollTraceRight": "Tatal jejak ke kanan",
  "soundchange.traceTableAria": "Jadual jejak; tatal ke sisi untuk melihat lebih banyak perkataan",
  "soundchange.traceTableTitle": "Tatal ke sisi untuk melihat lebih banyak perkataan",
  "soundchange.tableIteration": "Lelaran",

  // Lexurgy docs & environment
  "lexurgy.setupHint":
    "Muat turun dan ekstrak Lexurgy CLI rasmi sendiri, kemudian tetapkan laluan Lexurgy dalam tetapan Langscape atau tambahkan lexurgy ke PATH.",
  "lexurgy.docs.title": "Dokumen Lexurgy",
  "lexurgy.docs.contents": "Kandungan",
  "lexurgy.docs.jumpToSection": "Lompat ke bahagian",
  "lexurgy.docs.viewOnline": "Lihat dalam talian",
  "lexurgy.docs.loading": "Memuatkan dokumentasi Lexurgy…",
  "lexurgy.docs.loadFailed":
    "Tidak dapat memuatkan dokumentasi Lexurgy. Semak sambungan anda, cuba lagi atau gunakan Lihat dalam talian.",
  "lexurgy.docs.inputWords": "Perkataan input",
  "lexurgy.docs.examplesUnavailable": "Contoh tidak tersedia dalam tab ini. ",
  "lexurgy.docs.viewInteractiveOnline": "Lihat contoh interaktif dalam talian",
  "lexurgy.docs.noArticle": "Manual rasmi tidak mengembalikan sebarang artikel.",
  "lexurgy.error.desktopOnly": "Lexurgy hanya tersedia pada komputer meja.",
  "lexurgy.error.javaNotFound":
    "Java tidak ditemui. Lexurgy mengesyorkan Java 17 atau lebih baharu. Pasang JRE, kemudian tetapkan laluannya dalam tetapan Langscape (atau tambahkan java ke PATH).",
  "lexurgy.error.configuredPathUnusable": "Laluan Lexurgy yang dikonfigurasikan tidak boleh digunakan: {path}",
  "lexurgy.error.notFound":
    "Lexurgy tidak ditemui. Muat turun dan ekstrak CLI rasmi secara berasingan, atau halakan Langscape ke pemasangan sedia ada dalam tetapan.",
  "lexurgy.error.notInstalled": "Lexurgy tidak dipasang.",
  "lexurgy.error.notInstalledHint":
    "Lexurgy tidak dipasang. Muat turun secara berasingan, kemudian konfigurasikan laluannya dalam tetapan Langscape.",
  "lexurgy.error.serverStopped": "Pelayan Lexurgy dihentikan.",
  "lexurgy.error.startTimeout":
    "Lexurgy tidak dimulakan dalam masa {seconds} saat. Semak laluan Java dan Lexurgy dalam tetapan Langscape.",
  "lexurgy.error.responseTimeout":
    "Lexurgy mengambil masa lebih daripada {seconds} saat untuk membalas. Proses telah dimulakan semula.",
  "lexurgy.error.unexpectedApplyResponse":
    "Lexurgy mengembalikan respons yang tidak dijangka untuk permintaan penggunaan.",
  "lexurgy.error.writeFailed": "Tidak dapat menulis ke Lexurgy: {error}",
  "lexurgy.error.exitedUnexpectedly":
    "Proses Lexurgy ditamatkan secara tidak dijangka ({reason}). Semak sama ada Java dan Lexurgy dipasang dengan betul.",
  "lexurgy.error.unknownReason": "tidak diketahui",
  "lexurgy.error.commandNotFound":
    'Tidak dapat menemui "{command}". Pasang Lexurgy atau tetapkan laluan Java/Lexurgy dalam tetapan.',
  "lexurgy.error.couldNotStart": "Tidak dapat memulakan Lexurgy ({command}): {error}",
  "lexurgy.error.unknownProtocolError": "Ralat Lexurgy tidak diketahui",
  "lexurgy.install.onPath": "Lexurgy pada PATH ({path})",
  "lexurgy.install.existing": "Lexurgy sedia ada",
  "lexurgy.install.existingVersion": "Lexurgy sedia ada {version}",
  "lexurgy.install.jar": "Jar Lexurgy ({path})",
  "lexurgy.install.executable": "Fail boleh laku Lexurgy ({path})",

  // Recipes
  "recipe.title": "Resipi perubahan bunyi",
  "recipe.subtitle":
    "Gunakan satu set perubahan bunyi secara berurutan pada suatu sifat dalam nota perkataan anda.",
  "recipe.settingsAria": "Tetapan resipi",
  "recipe.section.inputTitle": "Input",
  "recipe.section.inputHint":
    "Pilih folder, kemudian ubah tajuk nota atau sifat teks.",
  "recipe.inputFolder": "Folder input",
  "recipe.chooseInputFolder": "Pilih folder input",
  "recipe.property": "Sifat",
  "recipe.section.changesTitle": "Perubahan bunyi",
  "recipe.section.changesHint":
    "Fail dijalankan dari atas ke bawah. Setiap langkah boleh melangkau peraturan tertentu.",
  "recipe.addSoundChangesButton": "Tambah perubahan bunyi…",
  "recipe.addSoundChangesTitle": "Tambah perubahan bunyi",
  "recipe.section.outputTitle": "Output",
  "recipe.section.outputHint":
    "Menulis salinan nota yang sepadan ke folder berasingan. Setiap larian menggantikan nota output dengan nama fail yang sama.",
  "recipe.outputFolder": "Folder output",
  "recipe.chooseOutputFolder": "Pilih folder output",
  "recipe.runButton": "Jalankan resipi",
  "recipe.recovery.title": "Resipi ini tidak dapat dibaca",
  "recipe.recovery.desc":
    "Fail resipi menggunakan JSON, bukan YAML. Betulkan sumber di bawah, atau kosongkannya untuk mula semula. Tiada apa-apa disimpan sehingga anda menggunakan sumber yang boleh dibaca.",
  "recipe.recovery.sourceAria": "Sumber resipi",
  "recipe.recovery.applySource": "Gunakan sumber",
  "recipe.vaultRoot": "Akar vault (/)",
  "recipe.chooseFolder": "Pilih folder…",
  "recipe.folderAriaValue": "{label}: {path}",
  "recipe.searchFoldersOrNew": "Cari folder atau taip laluan baharu…",
  "recipe.searchFolders": "Cari folder…",
  "recipe.searchLscFiles": "Cari fail .lsc…",
  "recipe.choosePropertyOption": "Pilih tajuk atau sifat…",
  "recipe.noteTitleOption": "Tajuk nota (nama fail)",
  "recipe.hint.titleTarget": "Mengubah nama fail bagi setiap salinan, bukan kandungannya.",
  "recipe.hint.findingProperties": "Mencari sifat teks…",
  "recipe.hint.propertyUnavailable": "“{property}” tidak tersedia dalam folder ini.",
  "recipe.hint.noPropertiesFound":
    "Tiada sifat teks bukan kosong ditemui dalam nota folder ini.",
  "recipe.hint.chooseInputForProperties":
    "Pilih folder input untuk melihat sifat teksnya.",
  "recipe.hint.addLscToRun": "Tambah sekurang-kurangnya satu fail .lsc untuk menjalankan resipi.",
  "recipe.moveChangeUp": "Alihkan {path} (langkah {step}) ke atas",
  "recipe.moveChangeDown": "Alihkan {path} (langkah {step}) ke bawah",
  "recipe.removeChange": "Alih keluar {path} (langkah {step})",
  "recipe.rulesSkipped": " · {count} dilangkau",
  "recipe.readingRules": "Membaca peraturan…",
  "recipe.uncheckRuleHint": "Nyahtanda peraturan untuk melangkaunya bagi langkah ini.",
  "recipe.noNamedRules": "Tiada peraturan bernama ditemui dalam fail ini.",
  "recipe.savedRulesMissing": "Peraturan tersimpan tidak lagi ditemui: {rules}.",
  "recipe.clearMissingRules": "Kosongkan peraturan yang hilang",
  "recipe.blocker.chooseInput": "Pilih folder input.",
  "recipe.blocker.findingProperties": "Mencari sifat…",
  "recipe.blocker.couldNotReadProperties":
    "Tidak dapat membaca sifat daripada folder input.",
  "recipe.blocker.chooseProperty": "Pilih tajuk nota atau sifat teks.",
  "recipe.blocker.addChange": "Tambah fail perubahan bunyi.",
  "recipe.blocker.chooseOutput": "Pilih folder output.",
  "recipe.blocker.sameFolders":
    "Pilih folder output yang berbeza daripada folder input.",
  "recipe.status.running": "Menjalankan resipi…",
  "recipe.status.waiting": "Menunggu larian sebelumnya…",
  "recipe.status.ready": "Sedia untuk dijalankan.",
  "recipe.result.wroteOne": "Menulis 1 nota.",
  "recipe.result.wroteMany": "Menulis {count} nota.",
  "recipe.result.wroteOneWithSkipped": "Menulis 1 nota · {skipped} dilangkau.",
  "recipe.result.wroteManyWithSkipped": "Menulis {count} nota · {skipped} dilangkau.",
  "recipe.error.noLscFiles": "Tiada fail .lsc ditemui dalam vault.",
  "recipe.error.lscNotFound": "Fail perubahan bunyi ini tidak dapat ditemui.",
  "recipe.error.chooseFolders":
    "Pilih folder input dan output sebelum menjalankan resipi.",
  "recipe.error.chooseProperty":
    "Pilih tajuk nota atau sifat frontmatter teks sebelum menjalankan resipi.",
  "recipe.error.addChange": "Tambah fail perubahan bunyi sebelum menjalankan resipi.",
  "recipe.error.differentFolders":
    "Folder input dan output resipi mestilah berbeza.",
  "recipe.error.lscMissing": "Fail perubahan bunyi (.lsc) tidak ditemui.",
  "recipe.error.lexurgyResultCount":
    "Lexurgy tidak mengembalikan satu hasil teks bagi setiap satu daripada {count} input.",
  "recipe.error.inputFolderMissing": 'Folder input "{path}" tidak wujud.',
  "recipe.error.invalidVaultPath": 'Laluan vault tidak sah "{path}".',
  "recipe.error.outputFolderOccupied": 'Laluan folder output "{path}" sedang digunakan oleh fail.',
  "recipe.error.duplicateOutput": 'Lebih daripada satu nota input akan mencipta "{path}".',
  "recipe.error.outputNotOrdinaryFile":
    'Laluan output "{path}" bukan fail biasa; resipi tidak akan menggantikannya.',
  "recipe.error.outputNotWritableNote":
    'Laluan output "{path}" sudah wujud tetapi bukan nota Markdown yang boleh ditulis.',
  "recipe.error.invalidTitleEmpty":
    "Tajuk nota tidak sah {title}: kosong atau hanya ruang putih.",
  "recipe.error.invalidTitleDot":
    "Tajuk nota tidak sah {title}: bermula dengan titik, yang dianggap tersembunyi oleh Obsidian.",
  "recipe.error.invalidTitleIllegalChar":
    "Tajuk nota tidak sah {title}: mengandungi aksara yang tidak dibenarkan dalam nama fail.",
  "recipe.error.invalidTitleReserved":
    "Tajuk nota tidak sah {title}: merupakan nama peranti terpelihara.",
  "recipe.error.invalidTitleTooLong":
    "Tajuk nota tidak sah {title}: nama fail melebihi 255 bait.",
  "recipe.error.yamlLocateFailed": "Tidak dapat mencari nilai YAML yang dipilih.",
  "recipe.error.yamlAnchorReferenced":
    "Nilai YAML yang dipilih ialah sauh yang digunakan di tempat lain dalam nota.",
  "recipe.error.yamlReplaceFailed": "Tidak dapat menggantikan teks YAML yang dipilih dengan selamat.",
  "recipe.error.folderIsLink":
    'Folder "{path}" ialah pautan. Pilih lokasi asalnya sebaliknya.',
  "recipe.error.folderOccupied": 'Laluan folder "{path}" sedang digunakan oleh fail.',
  "recipe.error.folderNestedVault":
    'Folder "{path}" milik vault Obsidian yang lain.',
  "recipe.error.disabledRuleNotFound": 'Peraturan dinyahdayakan "{name}" tidak ditemui.',
  "recipe.error.ambiguousRuleBody":
    'Tidak dapat mengenal pasti isi peraturan "{name}" pada baris {line}.',
  "recipe.error.invalidJson": "JSON resipi tidak sah: {error}",
  "recipe.error.expectedObject": "Resipi tidak sah: objek JSON dijangkakan.",
  "recipe.error.invalidTarget": 'Resipi tidak sah: target mestilah "title" jika ditetapkan.',
  "recipe.error.invalidFolders":
    'Resipi tidak sah: inputFolder dan outputFolder mestilah laluan ("/" untuk akar vault) atau null.',
  "recipe.error.invalidProperty": "Resipi tidak sah: property mestilah teks.",
  "recipe.error.invalidChanges": "Resipi tidak sah: changes mestilah tatasusunan.",
  "recipe.error.invalidChangeItem":
    "Resipi tidak sah: perubahan {index} memerlukan laluan fail dan tatasusunan disabledRules bagi nama peraturan.",

  // Starter vault / demo
  "demo.noticeDesktop":
    "Vault permulaan Langscape telah dicipta. Buka Demo.recipe dan tekan Jalankan resipi.",
  "demo.noticeMobile":
    "Vault permulaan Langscape telah dicipta. Cuba nota demo fon dan pokok sintaksis.",
  "demo.tree.heading": "Pokok sintaksis",
  "demo.tree.intro": "Sebuah pokok berada pada baris Markdown tersendiri:",
  "demo.tree.desktopTip":
    "Fon dipaparkan di dalam label nod. Tuding pada nod untuk kawalan tambah dan padam, klik label untuk menamakan semula, seret nod untuk mengalihkan subpokoknya, dan gunakan togol di bahagian atas kanan untuk menjajarkan pokok.",
  "demo.tree.mobileTip":
    "Fon dipaparkan di dalam label nod. Tukar ke Paparan Bacaan untuk melihat pokok yang dipaparkan.",
  "demo.font.heading": "Sistem tulisan tersuai",
  "demo.font.intro1":
    "Langscape memuatkan sebarang fail `.ttf`, `.otf`, `.woff` atau `.woff2` dalam vault dan memberinya keluarga CSS.",
  "demo.font.intro2": "Gunakan sintaks sebaris di bawah dalam Pratonton Langsung atau Paparan Bacaan:",
  "demo.font.rendersAs":
    "`{Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}` dipaparkan sebagai {Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}.",
  "demo.font.frontmatterIntro": "Untuk menetapkan fon bagi keseluruhan nota, gunakan frontmatter:",
  "demo.font.commandTip":
    "Cuba arahan **Langscape: {command}** untuk memilih fon secara visual.",
  "demo.readme.heading": "Demo Langscape",
  "demo.readme.intro":
    "Folder ini dicipta oleh arahan **Langscape: {command}**.",
  "demo.readme.recipeItem":
    "- `Recipes/Demo.recipe` — menggunakan perubahan Lexurgy pada sifat `word`.",
  "demo.readme.protoItem":
    "- `Words/Proto` — satu nota bagi setiap kata proto, dengan frontmatter `word:`.",
  "demo.readme.changesItem": "- `Changes/Demo.lsc` — perubahan bunyi Lexurgy.",
  "demo.readme.fontFileItem":
    "- `Fonts/NotoSansGothic-Regular.ttf` — fon OFL yang digunakan oleh demo fon.",
  "demo.readme.fontDemoItem":
    "- `Notes/Font demo.md` — contoh `{nickname: text}` sebaris.",
  "demo.readme.treeDemoItem":
    "- `Notes/Tree demo.md` — pokok sintaksis dengan fon di dalam label nod.",
  "demo.readme.runTip":
    "Buka resipi dan tekan **{runButton}**. Salinannya muncul dalam `Words/Modern`; nota proto kekal tidak disentuh.",
  "demo.readme.installTip":
    "Pasang Lexurgy CLI rasmi secara berasingan, kemudian tambahkan ke PATH atau konfigurasikannya dalam tetapan Langscape.",
  "demo.proto.apaDesc": "Bentuk proto yang dibina semula untuk digunakan oleh resipi demo.",
};
