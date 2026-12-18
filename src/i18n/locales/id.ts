import type { TranslationCatalog } from "../types";

export const id: TranslationCatalog = {
  // Common
  "common.cancel": "Batal",
  "common.ok": "OK",
  "common.continue": "Lanjutkan",
  "common.save": "Simpan",
  "common.delete": "Hapus",
  "common.remove": "Singkirkan",
  "common.insert": "Sisipkan",
  "common.search": "Cari",
  "common.settings": "Pengaturan",
  "common.advanced": "Lanjutan",
  "common.retry": "Coba lagi",
  "common.back": "Kembali",
  "common.checking": "Memeriksa…",
  "common.notFound": "tidak ditemukan",

  // Commands
  "commands.insertFontSpan": "Sisipkan teks font kustom",
  "commands.insertSyntaxTree": "Sisipkan pohon sintaksis",
  "commands.mergeTableCells": "Gabungkan sel tabel",
  "commands.splitTableCell": "Pisahkan sel tabel yang digabungkan",
  "commands.rescanFonts": "Pindai ulang font brankas",
  "commands.createStarterVault": "Buat brankas pemula",
  "commands.openSettings": "Buka pengaturan",
  "commands.createSoundChangeFile": "Buat berkas perubahan bunyi",
  "commands.createRecipe": "Buat resep",

  // Context menus
  "menus.syntaxTree": "Pohon sintaksis",
  "menus.newLexurgyFile": "Berkas Lexurgy baru",
  "menus.newRecipe": "Resep baru",
  "menus.mergeCells": "Gabungkan sel",
  "menus.splitCells": "Pisahkan sel",

  // Notices & desktop defaults
  "notices.openMarkdownForFont": "Buka catatan Markdown untuk menyisipkan teks font kustom.",
  "notices.noFontsLoaded": "Tidak ada font yang dimuat. Letakkan berkas font di mana saja dalam brankas.",
  "notices.openMarkdownForTree": "Buka catatan Markdown untuk menyisipkan pohon sintaksis.",
  "notices.loadedFontsOne": "Langscape memuat 1 font.",
  "notices.loadedFontsMany": "Langscape memuat {count} font.",
  "notices.createStarterVaultFailed": "Tidak dapat membuat brankas pemula: {error}",
  "notices.createFileFailed": "Tidak dapat membuat berkas .{extension}: {error}",
  "desktop.defaultSoundChangeFileName": "Perubahan bunyi",
  "desktop.defaultRecipeFileName": "Resep",

  // Settings
  "settings.fonts.heading": "Font",
  "settings.fonts.vaultFontsName": "Font brankas",
  "settings.fonts.vaultFontsDesc":
    "Font ditemukan di seluruh brankas. Tetapkan nama panggilan singkat untuk menggunakan {nickname: text} di dalam catatan.",
  "settings.fonts.rescan": "Pindai ulang",
  "settings.fonts.discoveredName": "Font yang ditemukan",
  "settings.fonts.loadedOne": "1 font dimuat.",
  "settings.fonts.loadedMany": "{count} font dimuat.",
  "settings.fonts.empty":
    "Tidak ada font yang ditemukan. Letakkan berkas .ttf/.otf/.woff/.woff2 di mana saja dalam brankas, lalu tekan Pindai ulang.",
  "settings.fonts.sourceVault": "brankas",
  "settings.fonts.sourceWeb": "web",
  "settings.fonts.loadError": "Tidak dapat memuat font: {error}",
  "settings.fonts.setNicknameAria": "Tetapkan nama panggilan font",
  "settings.fonts.moreOptionsAria": "Opsi lainnya untuk {name}",
  "settings.fonts.disableHeaderBold": "Nonaktifkan cetak tebal pada judul",
  "settings.fonts.deleteFontAria": "Hapus font",
  "settings.fonts.removeFontAria": "Singkirkan font",
  "settings.fonts.nicknameModalTitle": "Nama panggilan font",
  "settings.fonts.nicknameModalDesc":
    "Kode singkat untuk {nickname: text}. Gunakan huruf, angka, garis bawah, atau tanda hubung; biarkan kosong untuk menggunakan nama font.",
  "settings.fonts.nicknameInvalid":
    "Nama panggilan hanya boleh berisi huruf, angka, garis bawah, dan tanda hubung.",
  "settings.fonts.nicknameInUse": "Nama panggilan font tersebut sudah digunakan.",
  "settings.fonts.deleteConfirmTitle": 'Hapus "{name}"?',
  "settings.fonts.removeConfirmTitle": 'Singkirkan "{name}"?',
  "settings.fonts.deleteConfirmBody": 'Tindakan ini memindahkan "{path}" ke sampah.',
  "settings.fonts.removeConfirmBody": "Tindakan ini menyingkirkan entri font dari pengaturan Langscape.",
  "settings.fonts.deletedNotice": '"{name}" dihapus.',
  "settings.fonts.removedNotice": '"{name}" disingkirkan.',
  "settings.fonts.deleteFailedNotice": "Tidak dapat menghapus font: {error}",
  "settings.lexurgy.heading": "Lexurgy",
  "settings.lexurgy.statusName": "Status Lexurgy",
  "settings.lexurgy.openReleases": "Buka rilis resmi Lexurgy",
  "settings.lexurgy.testButton": "Uji",
  "settings.lexurgy.testSuccess": "Lexurgy berfungsi ({version}).",
  "settings.lexurgy.testFailed": "Pengujian Lexurgy gagal: {error}",
  "settings.lexurgy.javaPathName": "Jalur Java",
  "settings.lexurgy.javaPathDesc": "Jika kosong, gunakan JAVA_HOME atau java di PATH.",
  "settings.lexurgy.lexurgyPathName": "Jalur Lexurgy",
  "settings.lexurgy.lexurgyPathDesc": "Direktori instalasi, skrip bin, atau .jar.",
  "settings.lexurgy.thirdPartyName": "Pemberitahuan pihak ketiga",
  "settings.lexurgy.thirdPartyDesc":
    "Lexurgy adalah program GPL-3.0 terpisah dan tidak dibundel bersama Langscape.",
  "settings.lexurgy.desktopOnly":
    "Lexurgy dan resep perubahan bunyi hanya tersedia di desktop.",
  "settings.lexurgy.getJava": "Dapatkan Java",

  // Fonts
  "fonts.picker.title": "Sisipkan teks font kustom",
  "fonts.picker.desc":
    "Pilih font dari brankas Anda. Markup yang disisipkan berfungsi di Pratinjau Langsung, Tampilan Baca, dan HTML yang diekspor.",
  "fonts.picker.filterPlaceholder": "Saring font…",
  "fonts.picker.noMatches": "Tidak ada font yang cocok dengan pencarian tersebut.",
  "fonts.picker.empty":
    "Belum ada font yang ditemukan. Letakkan berkas .ttf/.otf/.woff/.woff2 di mana saja dalam brankas.",
  "fonts.picker.vaultFont": "font brankas",
  "fonts.picker.webFont": "font web",
  "fonts.render.editPlaceholderTitle": "Edit teks {name}",
  "fonts.render.typeToPreview": "Ketik untuk pratinjau…",
  "fonts.manager.fileNotFound": "Berkas font kustom tidak ditemukan: {path}",
  "fonts.manager.couldNotRead": "Tidak dapat membaca {path}: {error}",
  "fonts.manager.sourceUnreadable": "Sumber font tidak dapat dibaca.",
  "fonts.manager.unknownError": "Kesalahan font tidak diketahui",

  // Path picker
  "pathPicker.noMatches": "Tidak ada hasil yang cocok",
  "pathPicker.create": "Buat “{path}”",

  // Syntax trees
  "tree.addChildNode": "Tambah simpul anak",
  "tree.addSubtext": "Tambah subteks",
  "tree.editSubtext": "Edit subteks",
  "tree.addNodeSubtextAria": "Tambah subteks simpul",
  "tree.editNodeSubtextAria": "Edit subteks simpul",
  "tree.subtextPlaceholder": "fitur",
  "tree.deleteNode": "Hapus simpul",
  "tree.deleteTree": "Hapus pohon",
  "tree.alignLeft": "Ratakan pohon ke kiri",
  "tree.alignCenter": "Pusatkan pohon",
  "tree.confirmDeleteTitle": "Hapus subpohon?",
  "tree.thisNode": "simpul ini",
  "tree.confirmDeleteBodyOne": "Hapus “{label}” beserta 1 turunannya?",
  "tree.confirmDeleteBodyMany": "Hapus “{label}” beserta {count} turunannya?",
  "tree.drag.hint": "Lepaskan pada label atau tanda samping",
  "tree.drag.child": "Tambahkan sebagai anak terakhir",
  "tree.drag.before": "Sisipkan sebelum",
  "tree.drag.after": "Sisipkan sesudah",

  // Tables
  "table.error.cursorNotInTable": "Letakkan kursor di dalam tabel Markdown terlebih dahulu.",
  "table.error.selectionOutsideTable": "Pilihan harus tetap berada di dalam satu tabel Markdown.",
  "table.error.selectAtLeastTwo": "Pilih setidaknya dua sel untuk digabungkan.",
  "table.error.notMerged": "Sel ini tidak digabungkan.",
  "table.error.noCellLeft": "Tidak ada sel di sebelah kiri.",
  "table.error.noCellRight": "Tidak ada sel di sebelah kanan.",
  "table.error.noCellUp": "Tidak ada sel di atas.",
  "table.error.noCellDown": "Tidak ada sel di bawah.",

  // Sound changes & test bench
  "soundchange.viewTitle": "Perubahan bunyi",
  "soundchange.notChecked": "Belum diperiksa",
  "soundchange.resizerAria": "Ubah ukuran meja uji",
  "soundchange.resizerTitle": "Seret untuk mengubah ukuran meja uji · klik ganda untuk mengatur ulang",
  "soundchange.compiles": "Berhasil dikompilasi",
  "soundchange.validLexurgy": "Lexurgy valid",
  "soundchange.errorStatus": "Galat",
  "soundchange.errorStatusLine": "Galat · baris {line}",
  "soundchange.invalidFile": "Berkas Lexurgy tidak valid",
  "soundchange.lineLabel": "Baris {line}",
  "soundchange.lineError": "Baris {line}: {message}",
  "soundchange.clickToJumpError": "Klik untuk melompat ke galat",
  "soundchange.testBench": "Meja uji",
  "soundchange.runAria": "Terapkan perubahan bunyi pada kata-kata uji",
  "soundchange.run": "Jalankan",
  "soundchange.running": "Menjalankan…",
  "soundchange.docsAria": "Buka dokumentasi Lexurgy",
  "soundchange.docs": "Dokumentasi",
  "soundchange.openDocsFailed": "Tidak dapat membuka tab Dokumentasi Lexurgy.",
  "soundchange.words": "Kata",
  "soundchange.fromRule": "Dari aturan",
  "soundchange.allRules": "Semua aturan",
  "soundchange.stopBefore": "Berhenti sebelum",
  "soundchange.endOfFile": "Akhir berkas",
  "soundchange.traceAppliedRules": "Lacak aturan yang diterapkan",
  "soundchange.checkingLexurgy": "Memeriksa Lexurgy…",
  "soundchange.lexurgyReady": "Lexurgy siap",
  "soundchange.lexurgyReadyVersion": "Lexurgy siap · {version}",
  "soundchange.lexurgyNotFound": "Lexurgy tidak ditemukan",
  "soundchange.lexurgyUnavailable": "Lexurgy tidak tersedia",
  "soundchange.enterWordError": "Masukkan setidaknya satu kata untuk diuji.",
  "soundchange.tooManyWordsError":
    "Terlalu banyak kata ({count}); meja uji dibatasi hingga {max}.",
  "soundchange.emptyFileError": "Berkas perubahan bunyi kosong.",
  "soundchange.lexurgyRequired": "Lexurgy diperlukan",
  "soundchange.whatIsLexurgy": "Apa itu Lexurgy?",
  "soundchange.tableInput": "Masukan",
  "soundchange.tableOutput": "Keluaran",
  "soundchange.tableTrace": "Jejak",
  "soundchange.showTraceForAria": "Tampilkan jejak untuk {word}",
  "soundchange.noTraceCollected":
    "Tidak ada jejak yang terkumpul untuk proses ini. Jalankan lagi dengan “Lacak aturan yang diterapkan” diaktifkan.",
  "soundchange.noRulesChanged": "Tidak ada aturan yang mengubah kata-kata yang dipilih.",
  "soundchange.scrollTraceLeft": "Gulir jejak ke kiri",
  "soundchange.scrollTraceRight": "Gulir jejak ke kanan",
  "soundchange.traceTableAria": "Tabel jejak; gulir ke samping untuk melihat lebih banyak kata",
  "soundchange.traceTableTitle": "Gulir ke samping untuk melihat lebih banyak kata",
  "soundchange.tableIteration": "Iterasi",

  // Lexurgy docs & environment
  "lexurgy.setupHint":
    "Unduh dan ekstrak Lexurgy CLI resmi sendiri, lalu tetapkan jalur Lexurgy di pengaturan Langscape atau tambahkan lexurgy ke PATH.",
  "lexurgy.docs.title": "Dokumentasi Lexurgy",
  "lexurgy.docs.contents": "Daftar isi",
  "lexurgy.docs.jumpToSection": "Lompat ke bagian",
  "lexurgy.docs.viewOnline": "Lihat daring",
  "lexurgy.docs.loading": "Memuat dokumentasi Lexurgy…",
  "lexurgy.docs.loadFailed":
    "Tidak dapat memuat dokumentasi Lexurgy. Periksa koneksi Anda, coba lagi, atau gunakan Lihat daring.",
  "lexurgy.docs.inputWords": "Kata masukan",
  "lexurgy.docs.examplesUnavailable": "Contoh tidak tersedia di tab ini. ",
  "lexurgy.docs.viewInteractiveOnline": "Lihat contoh interaktif secara daring",
  "lexurgy.docs.noArticle": "Panduan resmi tidak mengembalikan artikel.",
  "lexurgy.error.desktopOnly": "Lexurgy hanya tersedia di desktop.",
  "lexurgy.error.javaNotFound":
    "Java tidak ditemukan. Lexurgy merekomendasikan Java 17 atau lebih baru. Pasang JRE, lalu tetapkan jalurnya di pengaturan Langscape (atau tambahkan java ke PATH).",
  "lexurgy.error.configuredPathUnusable": "Jalur Lexurgy yang dikonfigurasi tidak dapat digunakan: {path}",
  "lexurgy.error.notFound":
    "Lexurgy tidak ditemukan. Unduh dan ekstrak CLI resmi secara terpisah, atau arahkan Langscape ke instalasi yang ada di pengaturan.",
  "lexurgy.error.notInstalled": "Lexurgy belum terpasang.",
  "lexurgy.error.notInstalledHint":
    "Lexurgy belum terpasang. Unduh secara terpisah, lalu konfigurasikan jalurnya di pengaturan Langscape.",
  "lexurgy.error.serverStopped": "Server Lexurgy dihentikan.",
  "lexurgy.error.startTimeout":
    "Lexurgy tidak mulai dalam {seconds} detik. Periksa jalur Java dan Lexurgy di pengaturan Langscape.",
  "lexurgy.error.responseTimeout":
    "Lexurgy membutuhkan lebih dari {seconds} detik untuk merespons. Proses telah dimulai ulang.",
  "lexurgy.error.unexpectedApplyResponse":
    "Lexurgy mengembalikan respons tak terduga untuk permintaan penerapan.",
  "lexurgy.error.writeFailed": "Tidak dapat menulis ke Lexurgy: {error}",
  "lexurgy.error.exitedUnexpectedly":
    "Proses Lexurgy berhenti secara tidak terduga ({reason}). Periksa apakah Java dan Lexurgy terpasang dengan benar.",
  "lexurgy.error.unknownReason": "tidak diketahui",
  "lexurgy.error.commandNotFound":
    'Tidak dapat menemukan "{command}". Pasang Lexurgy atau tetapkan jalur Java/Lexurgy di pengaturan.',
  "lexurgy.error.couldNotStart": "Tidak dapat memulai Lexurgy ({command}): {error}",
  "lexurgy.error.unknownProtocolError": "Kesalahan Lexurgy tidak diketahui",
  "lexurgy.install.onPath": "Lexurgy di PATH ({path})",
  "lexurgy.install.existing": "Lexurgy yang ada",
  "lexurgy.install.existingVersion": "Lexurgy yang ada {version}",
  "lexurgy.install.jar": "Jar Lexurgy ({path})",
  "lexurgy.install.executable": "Berkas eksekusi Lexurgy ({path})",

  // Recipes
  "recipe.title": "Resep perubahan bunyi",
  "recipe.subtitle":
    "Terapkan serangkaian perubahan bunyi secara berurutan pada suatu properti di catatan kata Anda.",
  "recipe.settingsAria": "Pengaturan resep",
  "recipe.section.inputTitle": "Masukan",
  "recipe.section.inputHint":
    "Pilih folder, lalu ubah judul catatan atau properti teks.",
  "recipe.inputFolder": "Folder masukan",
  "recipe.chooseInputFolder": "Pilih folder masukan",
  "recipe.property": "Properti",
  "recipe.section.changesTitle": "Perubahan bunyi",
  "recipe.section.changesHint":
    "Berkas dijalankan dari atas ke bawah. Setiap langkah dapat melewati aturan tertentu.",
  "recipe.addSoundChangesButton": "Tambah perubahan bunyi…",
  "recipe.addSoundChangesTitle": "Tambah perubahan bunyi",
  "recipe.section.outputTitle": "Keluaran",
  "recipe.section.outputHint":
    "Menulis salinan catatan yang cocok ke folder terpisah. Setiap proses mengganti catatan keluaran dengan nama berkas yang sama.",
  "recipe.outputFolder": "Folder keluaran",
  "recipe.chooseOutputFolder": "Pilih folder keluaran",
  "recipe.runButton": "Jalankan resep",
  "recipe.recovery.title": "Resep ini tidak dapat dibaca",
  "recipe.recovery.desc":
    "Berkas resep menggunakan JSON, bukan YAML. Perbaiki sumber di bawah ini, atau kosongkan untuk memulai ulang. Tidak ada yang disimpan sampai Anda menerapkan sumber yang dapat dibaca.",
  "recipe.recovery.sourceAria": "Sumber resep",
  "recipe.recovery.applySource": "Terapkan sumber",
  "recipe.vaultRoot": "Akar brankas (/)",
  "recipe.chooseFolder": "Pilih folder…",
  "recipe.folderAriaValue": "{label}: {path}",
  "recipe.searchFoldersOrNew": "Cari folder atau ketik jalur baru…",
  "recipe.searchFolders": "Cari folder…",
  "recipe.searchLscFiles": "Cari berkas .lsc…",
  "recipe.choosePropertyOption": "Pilih judul atau properti…",
  "recipe.noteTitleOption": "Judul catatan (nama berkas)",
  "recipe.hint.titleTarget": "Mengubah nama berkas setiap salinan, bukan isinya.",
  "recipe.hint.findingProperties": "Mencari properti teks…",
  "recipe.hint.propertyUnavailable": "“{property}” tidak tersedia di folder ini.",
  "recipe.hint.noPropertiesFound":
    "Tidak ditemukan properti teks yang tidak kosong pada catatan di folder ini.",
  "recipe.hint.chooseInputForProperties":
    "Pilih folder masukan untuk melihat properti teksnya.",
  "recipe.hint.addLscToRun": "Tambahkan setidaknya satu berkas .lsc untuk menjalankan resep.",
  "recipe.moveChangeUp": "Pindahkan {path} (langkah {step}) ke atas",
  "recipe.moveChangeDown": "Pindahkan {path} (langkah {step}) ke bawah",
  "recipe.removeChange": "Singkirkan {path} (langkah {step})",
  "recipe.rulesSkipped": " · {count} dilewati",
  "recipe.readingRules": "Membaca aturan…",
  "recipe.uncheckRuleHint": "Hapus centang aturan untuk melewatinya pada langkah ini.",
  "recipe.noNamedRules": "Tidak ada aturan bernama yang ditemukan dalam berkas ini.",
  "recipe.savedRulesMissing": "Aturan tersimpan tidak lagi ditemukan: {rules}.",
  "recipe.clearMissingRules": "Bersihkan aturan yang hilang",
  "recipe.blocker.chooseInput": "Pilih folder masukan.",
  "recipe.blocker.findingProperties": "Mencari properti…",
  "recipe.blocker.couldNotReadProperties":
    "Tidak dapat membaca properti dari folder masukan.",
  "recipe.blocker.chooseProperty": "Pilih judul catatan atau properti teks.",
  "recipe.blocker.addChange": "Tambahkan berkas perubahan bunyi.",
  "recipe.blocker.chooseOutput": "Pilih folder keluaran.",
  "recipe.blocker.sameFolders":
    "Pilih folder keluaran yang berbeda dari folder masukan.",
  "recipe.status.running": "Menjalankan resep…",
  "recipe.status.waiting": "Menunggu proses sebelumnya…",
  "recipe.status.ready": "Siap dijalankan.",
  "recipe.result.wroteOne": "Menulis 1 catatan.",
  "recipe.result.wroteMany": "Menulis {count} catatan.",
  "recipe.result.wroteOneWithSkipped": "Menulis 1 catatan · {skipped} dilewati.",
  "recipe.result.wroteManyWithSkipped": "Menulis {count} catatan · {skipped} dilewati.",
  "recipe.error.noLscFiles": "Tidak ada berkas .lsc yang ditemukan di dalam brankas.",
  "recipe.error.lscNotFound": "Berkas perubahan bunyi ini tidak dapat ditemukan.",
  "recipe.error.chooseFolders":
    "Pilih folder masukan dan keluaran sebelum menjalankan resep.",
  "recipe.error.chooseProperty":
    "Pilih judul catatan atau properti frontmatter teks sebelum menjalankan resep.",
  "recipe.error.addChange": "Tambahkan berkas perubahan bunyi sebelum menjalankan resep.",
  "recipe.error.differentFolders":
    "Folder masukan dan keluaran resep harus berbeda.",
  "recipe.error.lscMissing": "Berkas perubahan bunyi (.lsc) tidak ditemukan.",
  "recipe.error.lexurgyResultCount":
    "Lexurgy tidak mengembalikan satu hasil teks untuk masing-masing dari {count} masukan.",
  "recipe.error.inputFolderMissing": 'Folder masukan "{path}" tidak ada.',
  "recipe.error.invalidVaultPath": 'Jalur brankas tidak valid "{path}".',
  "recipe.error.outputFolderOccupied": 'Jalur folder keluaran "{path}" sudah ditempati oleh berkas.',
  "recipe.error.duplicateOutput": 'Lebih dari satu catatan masukan akan membuat "{path}".',
  "recipe.error.outputNotOrdinaryFile":
    'Jalur keluaran "{path}" bukan berkas biasa; resep tidak akan menggantinya.',
  "recipe.error.outputNotWritableNote":
    'Jalur keluaran "{path}" sudah ada tetapi bukan catatan Markdown yang dapat ditulis.',
  "recipe.error.invalidTitleEmpty":
    "Judul catatan tidak valid {title}: kosong atau hanya berisi spasi.",
  "recipe.error.invalidTitleDot":
    "Judul catatan tidak valid {title}: diawali dengan titik, yang dianggap tersembunyi oleh Obsidian.",
  "recipe.error.invalidTitleIllegalChar":
    "Judul catatan tidak valid {title}: mengandung karakter yang tidak diizinkan dalam nama berkas.",
  "recipe.error.invalidTitleReserved":
    "Judul catatan tidak valid {title}: merupakan nama perangkat yang dicadangkan.",
  "recipe.error.invalidTitleTooLong":
    "Judul catatan tidak valid {title}: nama berkas melebihi 255 byte.",
  "recipe.error.yamlLocateFailed": "Tidak dapat menemukan nilai YAML yang dipilih.",
  "recipe.error.yamlAnchorReferenced":
    "Nilai YAML yang dipilih adalah jangkar yang digunakan di bagian lain catatan.",
  "recipe.error.yamlReplaceFailed": "Tidak dapat mengganti teks YAML yang dipilih dengan aman.",
  "recipe.error.folderIsLink":
    'Folder "{path}" adalah tautan. Pilih lokasi aslinya sebagai gantinya.',
  "recipe.error.folderOccupied": 'Jalur folder "{path}" ditempati oleh berkas.',
  "recipe.error.folderNestedVault":
    'Folder "{path}" milik brankas Obsidian lain.',
  "recipe.error.disabledRuleNotFound": 'Aturan nonaktif "{name}" tidak ditemukan.',
  "recipe.error.ambiguousRuleBody":
    'Tidak dapat mengidentifikasi isi aturan "{name}" pada baris {line}.',
  "recipe.error.invalidJson": "JSON resep tidak valid: {error}",
  "recipe.error.expectedObject": "Resep tidak valid: diharapkan berupa objek JSON.",
  "recipe.error.invalidTarget": 'Resep tidak valid: target harus berupa "title" jika ditetapkan.',
  "recipe.error.invalidFolders":
    'Resep tidak valid: inputFolder dan outputFolder harus berupa jalur ("/" untuk akar brankas) atau null.',
  "recipe.error.invalidProperty": "Resep tidak valid: property harus berupa teks.",
  "recipe.error.invalidChanges": "Resep tidak valid: changes harus berupa larik.",
  "recipe.error.invalidChangeItem":
    "Resep tidak valid: perubahan {index} memerlukan jalur berkas dan larik disabledRules berisi nama aturan.",

  // Starter vault / demo
  "demo.noticeDesktop":
    "Brankas pemula Langscape telah dibuat. Buka Demo.recipe dan tekan Jalankan resep.",
  "demo.noticeMobile":
    "Brankas pemula Langscape telah dibuat. Coba catatan demo font dan pohon sintaksis.",
  "demo.tree.heading": "Pohon sintaksis",
  "demo.tree.intro": "Sebuah pohon berada pada baris Markdown-nya sendiri:",
  "demo.tree.desktopTip":
    "Font dirender di dalam label simpul. Arahkan kursor ke simpul untuk kontrol tambah dan hapus, klik label untuk mengganti namanya, seret simpul untuk memindahkan subpohonnya, dan gunakan tombol di kanan atas untuk meratakan pohon.",
  "demo.tree.mobileTip":
    "Font dirender di dalam label simpul. Beralih ke Tampilan Baca untuk melihat pohon yang dirender.",
  "demo.font.heading": "Sistem aksara kustom",
  "demo.font.intro1":
    "Langscape memuat berkas `.ttf`, `.otf`, `.woff`, atau `.woff2` apa pun di dalam brankas dan memberinya keluarga CSS.",
  "demo.font.intro2": "Gunakan sintaksis sebaris di bawah ini pada Pratinjau Langsung atau Tampilan Baca:",
  "demo.font.rendersAs":
    "`{Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}` dirender sebagai {Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}.",
  "demo.font.frontmatterIntro": "Untuk menetapkan font bagi seluruh catatan, gunakan frontmatter:",
  "demo.font.commandTip":
    "Coba perintah **Langscape: {command}** untuk memilih font secara visual.",
  "demo.readme.heading": "Demo Langscape",
  "demo.readme.intro":
    "Folder ini dibuat oleh perintah **Langscape: {command}**.",
  "demo.readme.recipeItem":
    "- `Recipes/Demo.recipe` — menerapkan perubahan Lexurgy pada properti `word`.",
  "demo.readme.protoItem":
    "- `Words/Proto` — satu catatan per kata proto, dengan frontmatter `word:`.",
  "demo.readme.changesItem": "- `Changes/Demo.lsc` — perubahan bunyi Lexurgy.",
  "demo.readme.fontFileItem":
    "- `Fonts/NotoSansGothic-Regular.ttf` — font OFL yang digunakan oleh demo font.",
  "demo.readme.fontDemoItem":
    "- `Notes/Font demo.md` — contoh `{nickname: text}` sebaris.",
  "demo.readme.treeDemoItem":
    "- `Notes/Tree demo.md` — pohon sintaksis dengan font di dalam label simpul.",
  "demo.readme.runTip":
    "Buka resep lalu tekan **{runButton}**. Salinannya muncul di `Words/Modern`; catatan proto tetap tidak tersentuh.",
  "demo.readme.installTip":
    "Pasang Lexurgy CLI resmi secara terpisah, lalu tambahkan ke PATH atau konfigurasikan di pengaturan Langscape.",
  "demo.proto.apaDesc": "Bentuk proto hasil rekonstruksi yang digunakan oleh resep demo.",
};
