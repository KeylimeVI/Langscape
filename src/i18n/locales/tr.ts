import type { TranslationCatalog } from "../types";

export const tr: TranslationCatalog = {
  // Common
  "common.cancel": "İptal",
  "common.ok": "Tamam",
  "common.continue": "Devam et",
  "common.save": "Kaydet",
  "common.delete": "Sil",
  "common.remove": "Kaldır",
  "common.insert": "Ekle",
  "common.search": "Ara",
  "common.settings": "Ayarlar",
  "common.advanced": "Gelişmiş",
  "common.retry": "Yeniden dene",
  "common.back": "Geri",
  "common.checking": "Denetleniyor…",
  "common.notFound": "bulunamadı",

  // Commands
  "commands.insertFontSpan": "Özel yazı tipli metin ekle",
  "commands.insertSyntaxTree": "Sözdizimi ağacı ekle",
  "commands.mergeTableCells": "Tablo hücrelerini birleştir",
  "commands.splitTableCell": "Birleştirilmiş tablo hücresini böl",
  "commands.rescanFonts": "Kasa yazı tiplerini yeniden tara",
  "commands.createStarterVault": "Başlangıç kasası oluştur",
  "commands.openSettings": "Ayarları aç",
  "commands.createSoundChangeFile": "Ses değişimi dosyası oluştur",
  "commands.createRecipe": "Tarif oluştur",

  // Context menus
  "menus.syntaxTree": "Sözdizimi ağacı",
  "menus.newLexurgyFile": "Yeni Lexurgy dosyası",
  "menus.newRecipe": "Yeni tarif",
  "menus.mergeCells": "Hücreleri birleştir",
  "menus.splitCells": "Hücreleri böl",

  // Notices & desktop defaults
  "notices.openMarkdownForFont":
    "Özel yazı tipli metin eklemek için bir Markdown notu açın.",
  "notices.noFontsLoaded":
    "Hiç yazı tipi yüklenmedi. Kasanın herhangi bir yerine bir yazı tipi dosyası bırakın.",
  "notices.openMarkdownForTree":
    "Sözdizimi ağacı eklemek için bir Markdown notu açın.",
  "notices.loadedFontsOne": "Langscape 1 yazı tipi yükledi.",
  "notices.loadedFontsMany": "Langscape {count} yazı tipi yükledi.",
  "notices.createStarterVaultFailed": "Başlangıç kasası oluşturulamadı: {error}",
  "notices.createFileFailed": ".{extension} dosyası oluşturulamadı: {error}",
  "desktop.defaultSoundChangeFileName": "Ses Değişimleri",
  "desktop.defaultRecipeFileName": "Tarif",

  // Settings
  "settings.fonts.heading": "Yazı tipleri",
  "settings.fonts.vaultFontsName": "Kasa yazı tipleri",
  "settings.fonts.vaultFontsDesc":
    "Yazı tipleri kasanın her yerinde bulunur. Notlarda {nickname: text} kullanmak için kısa bir takma ad belirleyin.",
  "settings.fonts.rescan": "Yeniden tara",
  "settings.fonts.discoveredName": "Bulunan yazı tipleri",
  "settings.fonts.loadedOne": "1 yazı tipi yüklendi.",
  "settings.fonts.loadedMany": "{count} yazı tipi yüklendi.",
  "settings.fonts.empty":
    "Yazı tipi bulunamadı. Kasanın herhangi bir yerine bir .ttf/.otf/.woff/.woff2 dosyası bırakın, ardından Yeniden tara düğmesine basın.",
  "settings.fonts.sourceVault": "kasa",
  "settings.fonts.sourceWeb": "web",
  "settings.fonts.loadError": "Yazı tipi yüklenemedi: {error}",
  "settings.fonts.setNicknameAria": "Yazı tipi takma adını belirle",
  "settings.fonts.moreOptionsAria": "{name} için daha fazla seçenek",
  "settings.fonts.disableHeaderBold": "Başlıklarda kalın yazıyı devre dışı bırak",
  "settings.fonts.deleteFontAria": "Yazı tipini sil",
  "settings.fonts.removeFontAria": "Yazı tipini kaldır",
  "settings.fonts.nicknameModalTitle": "Yazı tipi takma adı",
  "settings.fonts.nicknameModalDesc":
    "{nickname: text} için kısa bir kod. Harf, rakam, alt çizgi veya tire kullanın; yazı tipi adını kullanmak için boş bırakın.",
  "settings.fonts.nicknameInvalid":
    "Takma adlar yalnızca harf, rakam, alt çizgi ve tire içerebilir.",
  "settings.fonts.nicknameInUse": "Bu yazı tipi takma adı zaten kullanımda.",
  "settings.fonts.deleteConfirmTitle": '"{name}" silinsin mi?',
  "settings.fonts.removeConfirmTitle": '"{name}" kaldırılsın mı?',
  "settings.fonts.deleteConfirmBody": 'Bu işlem "{path}" dosyasını çöp kutusuna taşır.',
  "settings.fonts.removeConfirmBody":
    "Bu işlem yazı tipi girişini Langscape ayarlarından kaldırır.",
  "settings.fonts.deletedNotice": '"{name}" silindi.',
  "settings.fonts.removedNotice": '"{name}" kaldırıldı.',
  "settings.fonts.deleteFailedNotice": "Yazı tipi silinemedi: {error}",
  "settings.lexurgy.heading": "Lexurgy",
  "settings.lexurgy.statusName": "Lexurgy durumu",
  "settings.lexurgy.openReleases": "Resmî Lexurgy sürümlerini aç",
  "settings.lexurgy.testButton": "Sına",
  "settings.lexurgy.testSuccess": "Lexurgy çalışıyor ({version}).",
  "settings.lexurgy.testFailed": "Lexurgy sınaması başarısız: {error}",
  "settings.lexurgy.javaPathName": "Java yolu",
  "settings.lexurgy.javaPathDesc":
    "Boş bırakılırsa JAVA_HOME veya PATH üzerindeki java kullanılır.",
  "settings.lexurgy.lexurgyPathName": "Lexurgy yolu",
  "settings.lexurgy.lexurgyPathDesc": "Kurulum dizini, bin betiği veya .jar.",
  "settings.lexurgy.thirdPartyName": "Üçüncü taraf bildirimi",
  "settings.lexurgy.thirdPartyDesc":
    "Lexurgy ayrı bir GPL-3.0 programıdır ve Langscape ile birlikte paketlenmez.",
  "settings.lexurgy.desktopOnly":
    "Lexurgy ve ses değişimi tarifleri yalnızca masaüstünde kullanılabilir.",
  "settings.lexurgy.getJava": "Java edin",

  // Fonts
  "fonts.picker.title": "Özel yazı tipli metin ekle",
  "fonts.picker.desc":
    "Kasanızdan bir yazı tipi seçin. Eklenen sözdizimi Canlı Önizleme, Okuma görünümü ve dışa aktarılan HTML içinde çalışır.",
  "fonts.picker.filterPlaceholder": "Yazı tiplerini filtrele…",
  "fonts.picker.noMatches": "Bu aramayla eşleşen yazı tipi yok.",
  "fonts.picker.empty":
    "Henüz yazı tipi bulunamadı. Kasanın herhangi bir yerine bir .ttf/.otf/.woff/.woff2 dosyası bırakın.",
  "fonts.picker.vaultFont": "kasa yazı tipi",
  "fonts.picker.webFont": "web yazı tipi",
  "fonts.render.editPlaceholderTitle": "{name} metnini düzenle",
  "fonts.render.typeToPreview": "Önizlemek için yazın…",
  "fonts.manager.fileNotFound": "Özel yazı tipi dosyası bulunamadı: {path}",
  "fonts.manager.couldNotRead": "{path} okunamadı: {error}",
  "fonts.manager.sourceUnreadable": "Yazı tipi kaynağı okunamadı.",
  "fonts.manager.unknownError": "Bilinmeyen yazı tipi hatası",

  // Path picker
  "pathPicker.noMatches": "Eşleşme yok",
  "pathPicker.create": "“{path}” oluştur",

  // Syntax trees
  "tree.addChildNode": "Alt düğüm ekle",
  "tree.addSubtext": "Alt metin ekle",
  "tree.editSubtext": "Alt metni düzenle",
  "tree.addNodeSubtextAria": "Düğüm alt metni ekle",
  "tree.editNodeSubtextAria": "Düğüm alt metnini düzenle",
  "tree.subtextPlaceholder": "özellik",
  "tree.deleteNode": "Düğümü sil",
  "tree.deleteTree": "Ağacı sil",
  "tree.alignLeft": "Ağacı sola hizala",
  "tree.alignCenter": "Ağacı ortala",
  "tree.confirmDeleteTitle": "Alt ağaç silinsin mi?",
  "tree.thisNode": "bu düğüm",
  "tree.confirmDeleteBodyOne": "“{label}” ve 1 alt düğümü silinsin mi?",
  "tree.confirmDeleteBodyMany": "“{label}” ve {count} alt düğümü silinsin mi?",
  "tree.drag.hint": "Bir etiketin veya yan işaretin üzerine bırakın",
  "tree.drag.child": "Son alt düğüm olarak ekle",
  "tree.drag.before": "Öncesine ekle",
  "tree.drag.after": "Sonrasına ekle",

  // Tables
  "table.error.cursorNotInTable": "Önce imleci bir Markdown tablosunun içine yerleştirin.",
  "table.error.selectionOutsideTable": "Seçim tek bir Markdown tablosu içinde kalmalıdır.",
  "table.error.selectAtLeastTwo": "Birleştirmek için en az iki hücre seçin.",
  "table.error.notMerged": "Bu hücre birleştirilmemiş.",
  "table.error.noCellLeft": "Solda hücre yok.",
  "table.error.noCellRight": "Sağda hücre yok.",
  "table.error.noCellUp": "Yukarıda hücre yok.",
  "table.error.noCellDown": "Aşağıda hücre yok.",

  // Sound changes & test bench
  "soundchange.viewTitle": "Ses değişimleri",
  "soundchange.notChecked": "Denetlenmedi",
  "soundchange.resizerAria": "Test alanını yeniden boyutlandır",
  "soundchange.resizerTitle":
    "Test alanını yeniden boyutlandırmak için sürükleyin · sıfırlamak için çift tıklayın",
  "soundchange.compiles": "Derlenir",
  "soundchange.validLexurgy": "Geçerli Lexurgy",
  "soundchange.errorStatus": "Hata",
  "soundchange.errorStatusLine": "Hata · satır {line}",
  "soundchange.invalidFile": "Geçersiz Lexurgy dosyası",
  "soundchange.lineLabel": "Satır {line}",
  "soundchange.lineError": "Satır {line}: {message}",
  "soundchange.clickToJumpError": "Hataya gitmek için tıklayın",
  "soundchange.testBench": "Test alanı",
  "soundchange.runAria": "Ses değişimlerini test sözcüklerine uygula",
  "soundchange.run": "Çalıştır",
  "soundchange.running": "Çalıştırılıyor…",
  "soundchange.docsAria": "Lexurgy belgelerini aç",
  "soundchange.docs": "Belgeler",
  "soundchange.openDocsFailed": "Lexurgy Belgeleri sekmesi açılamadı.",
  "soundchange.words": "Sözcükler",
  "soundchange.fromRule": "Başlangıç kuralı",
  "soundchange.allRules": "Tüm kurallar",
  "soundchange.stopBefore": "Öncesinde dur",
  "soundchange.endOfFile": "Dosya sonu",
  "soundchange.traceAppliedRules": "Uygulanan kuralları izle",
  "soundchange.checkingLexurgy": "Lexurgy denetleniyor…",
  "soundchange.lexurgyReady": "Lexurgy hazır",
  "soundchange.lexurgyReadyVersion": "Lexurgy hazır · {version}",
  "soundchange.lexurgyNotFound": "Lexurgy bulunamadı",
  "soundchange.lexurgyUnavailable": "Lexurgy kullanılamıyor",
  "soundchange.enterWordError": "Test etmek için en az bir sözcük girin.",
  "soundchange.tooManyWordsError":
    "Çok fazla sözcük ({count}); test alanı en fazla {max} sözcükle sınırlıdır.",
  "soundchange.emptyFileError": "Ses değişimi dosyası boş.",
  "soundchange.lexurgyRequired": "Lexurgy gerekli",
  "soundchange.whatIsLexurgy": "Lexurgy nedir?",
  "soundchange.tableInput": "Girdi",
  "soundchange.tableOutput": "Çıktı",
  "soundchange.tableTrace": "İz",
  "soundchange.showTraceForAria": "{word} için izi göster",
  "soundchange.noTraceCollected":
    "Bu çalıştırma için iz toplanmadı. “Uygulanan kuralları izle” etkinleştirilmiş olarak yeniden çalıştırın.",
  "soundchange.noRulesChanged": "Hiçbir kural seçili sözcükleri değiştirmedi.",
  "soundchange.scrollTraceLeft": "İzi sola kaydır",
  "soundchange.scrollTraceRight": "İzi sağa kaydır",
  "soundchange.traceTableAria":
    "İz tablosu; daha fazla sözcük görmek için yana kaydırın",
  "soundchange.traceTableTitle": "Daha fazla sözcük görmek için yana kaydırın",
  "soundchange.tableIteration": "Yineleme",

  // Lexurgy docs & environment
  "lexurgy.setupHint":
    "Resmî Lexurgy CLI aracını kendiniz indirip çıkarın, ardından Langscape ayarlarında Lexurgy yolunu belirleyin veya lexurgy komutunu PATH değişkenine ekleyin.",
  "lexurgy.docs.title": "Lexurgy Belgeleri",
  "lexurgy.docs.contents": "İçindekiler",
  "lexurgy.docs.jumpToSection": "Bölüme atla",
  "lexurgy.docs.viewOnline": "Çevrimiçi görüntüle",
  "lexurgy.docs.loading": "Lexurgy belgeleri yükleniyor…",
  "lexurgy.docs.loadFailed":
    "Lexurgy belgeleri yüklenemedi. Bağlantınızı kontrol edin, yeniden deneyin veya Çevrimiçi görüntüle seçeneğini kullanın.",
  "lexurgy.docs.inputWords": "Girdi sözcükleri",
  "lexurgy.docs.examplesUnavailable": "Örnekler bu sekmede kullanılamıyor. ",
  "lexurgy.docs.viewInteractiveOnline": "Etkileşimli örnekleri çevrimiçi görüntüle",
  "lexurgy.docs.noArticle": "Resmî kılavuz herhangi bir makale döndürmedi.",
  "lexurgy.error.desktopOnly": "Lexurgy yalnızca masaüstünde kullanılabilir.",
  "lexurgy.error.javaNotFound":
    "Java bulunamadı. Lexurgy, Java 17 veya daha yeni bir sürüm önerir. Bir JRE kurun, ardından Langscape ayarlarında yolunu belirtin (veya java komutunu PATH değişkenine ekleyin).",
  "lexurgy.error.configuredPathUnusable":
    "Yapılandırılan Lexurgy yolu kullanılamıyor: {path}",
  "lexurgy.error.notFound":
    "Lexurgy bulunamadı. Resmî CLI aracını ayrı olarak indirip çıkarın veya Langscape ayarlarında mevcut bir kurulumu gösterin.",
  "lexurgy.error.notInstalled": "Lexurgy kurulu değil.",
  "lexurgy.error.notInstalledHint":
    "Lexurgy kurulu değil. Ayrı olarak indirin, ardından Langscape ayarlarında yolunu yapılandırın.",
  "lexurgy.error.serverStopped": "Lexurgy sunucusu durduruldu.",
  "lexurgy.error.startTimeout":
    "Lexurgy {seconds} saniye içinde başlamadı. Langscape ayarlarındaki Java ve Lexurgy yollarını kontrol edin.",
  "lexurgy.error.responseTimeout":
    "Lexurgy {seconds} saniyeden uzun süre yanıt vermedi. İşlem yeniden başlatıldı.",
  "lexurgy.error.unexpectedApplyResponse":
    "Lexurgy bir uygulama isteğine beklenmedik bir yanıt döndürdü.",
  "lexurgy.error.writeFailed": "Lexurgy sürecine yazılamadı: {error}",
  "lexurgy.error.exitedUnexpectedly":
    "Lexurgy işlemi beklenmedik şekilde sonlandı ({reason}). Java ve Lexurgy kurulumlarının doğru olduğunu kontrol edin.",
  "lexurgy.error.unknownReason": "bilinmiyor",
  "lexurgy.error.commandNotFound":
    '"{command}" bulunamadı. Lexurgy kurun veya ayarlarda Java/Lexurgy yollarını belirleyin.',
  "lexurgy.error.couldNotStart": "Lexurgy ({command}) başlatılamadı: {error}",
  "lexurgy.error.unknownProtocolError": "Bilinmeyen Lexurgy hatası",
  "lexurgy.install.onPath": "PATH üzerinde Lexurgy ({path})",
  "lexurgy.install.existing": "Mevcut Lexurgy",
  "lexurgy.install.existingVersion": "Mevcut Lexurgy {version}",
  "lexurgy.install.jar": "Lexurgy jar ({path})",
  "lexurgy.install.executable": "Lexurgy yürütülebilir dosyası ({path})",

  // Recipes
  "recipe.title": "Ses değişimi tarifi",
  "recipe.subtitle":
    "Sözcük notlarınızdaki bir özelliğe sıralı bir ses değişimi kümesi uygulayın.",
  "recipe.settingsAria": "Tarif ayarları",
  "recipe.section.inputTitle": "Girdi",
  "recipe.section.inputHint":
    "Bir klasör seçin, ardından not başlıklarını veya bir metin özelliğini dönüştürün.",
  "recipe.inputFolder": "Girdi klasörü",
  "recipe.chooseInputFolder": "Girdi klasörü seç",
  "recipe.property": "Özellik",
  "recipe.section.changesTitle": "Ses değişimleri",
  "recipe.section.changesHint":
    "Dosyalar yukarıdan aşağıya çalışır. Her adım tekil kuralları atlayabilir.",
  "recipe.addSoundChangesButton": "Ses değişimleri ekle…",
  "recipe.addSoundChangesTitle": "Ses değişimleri ekle",
  "recipe.section.outputTitle": "Çıktı",
  "recipe.section.outputHint":
    "Eşleşen notların kopyalarını ayrı bir klasöre yazar. Her çalıştırma aynı dosya adına sahip çıktı notlarının üzerine yazar.",
  "recipe.outputFolder": "Çıktı klasörü",
  "recipe.chooseOutputFolder": "Çıktı klasörü seç",
  "recipe.runButton": "Tarifi çalıştır",
  "recipe.recovery.title": "Bu tarif okunamadı",
  "recipe.recovery.desc":
    "Tarif dosyaları YAML değil JSON kullanır. Aşağıdaki kaynağı düzeltin veya baştan başlamak için temizleyin. Okunabilir kaynak uygulanana kadar hiçbir şey kaydedilmez.",
  "recipe.recovery.sourceAria": "Tarif kaynağı",
  "recipe.recovery.applySource": "Kaynağı uygula",
  "recipe.vaultRoot": "Kasa kökü (/)",
  "recipe.chooseFolder": "Klasör seç…",
  "recipe.folderAriaValue": "{label}: {path}",
  "recipe.searchFoldersOrNew": "Klasör arayın veya yeni bir yol yazın…",
  "recipe.searchFolders": "Klasör ara…",
  "recipe.searchLscFiles": ".lsc dosyalarını ara…",
  "recipe.choosePropertyOption": "Başlık veya özellik seçin…",
  "recipe.noteTitleOption": "Not başlığı (dosya adı)",
  "recipe.hint.titleTarget":
    "Her kopyanın içeriğini değil, dosya adını değiştirir.",
  "recipe.hint.findingProperties": "Metin özellikleri aranıyor…",
  "recipe.hint.propertyUnavailable": "“{property}” bu klasörde mevcut değil.",
  "recipe.hint.noPropertiesFound":
    "Bu klasördeki notlarda boş olmayan metin özelliği bulunamadı.",
  "recipe.hint.chooseInputForProperties":
    "Metin özelliklerini görmek için bir girdi klasörü seçin.",
  "recipe.hint.addLscToRun":
    "Tarifi çalıştırmak için en az bir .lsc dosyası ekleyin.",
  "recipe.moveChangeUp": "{path} (adım {step}) öğesini yukarı taşı",
  "recipe.moveChangeDown": "{path} (adım {step}) öğesini aşağı taşı",
  "recipe.removeChange": "{path} (adım {step}) öğesini kaldır",
  "recipe.rulesSkipped": " · {count} atlandı",
  "recipe.readingRules": "Kurallar okunuyor…",
  "recipe.uncheckRuleHint":
    "Bu adımda atlamak için bir kuralın işaretini kaldırın.",
  "recipe.noNamedRules": "Bu dosyada adlandırılmış kural bulunamadı.",
  "recipe.savedRulesMissing": "Kaydedilen kurallar artık bulunamıyor: {rules}.",
  "recipe.clearMissingRules": "Eksik kuralları temizle",
  "recipe.blocker.chooseInput": "Bir girdi klasörü seçin.",
  "recipe.blocker.findingProperties": "Özellikler aranıyor…",
  "recipe.blocker.couldNotReadProperties":
    "Girdi klasöründen özellikler okunamadı.",
  "recipe.blocker.chooseProperty": "Not başlığını veya bir metin özelliğini seçin.",
  "recipe.blocker.addChange": "Bir ses değişimi dosyası ekleyin.",
  "recipe.blocker.chooseOutput": "Bir çıktı klasörü seçin.",
  "recipe.blocker.sameFolders":
    "Girdi klasöründen farklı bir çıktı klasörü seçin.",
  "recipe.status.running": "Tarif çalıştırılıyor…",
  "recipe.status.waiting": "Önceki çalıştırma bekleniyor…",
  "recipe.status.ready": "Çalıştırmaya hazır.",
  "recipe.result.wroteOne": "1 not yazıldı.",
  "recipe.result.wroteMany": "{count} not yazıldı.",
  "recipe.result.wroteOneWithSkipped": "1 not yazıldı · {skipped} atlandı.",
  "recipe.result.wroteManyWithSkipped":
    "{count} not yazıldı · {skipped} atlandı.",
  "recipe.error.noLscFiles": "Kasada .lsc dosyası bulunamadı.",
  "recipe.error.lscNotFound": "Bu ses değişimi dosyası bulunamadı.",
  "recipe.error.chooseFolders":
    "Tarifi çalıştırmadan önce bir girdi ve bir çıktı klasörü seçin.",
  "recipe.error.chooseProperty":
    "Tarifi çalıştırmadan önce not başlığını veya bir metin frontmatter özelliğini seçin.",
  "recipe.error.addChange":
    "Tarifi çalıştırmadan önce bir ses değişimi dosyası ekleyin.",
  "recipe.error.differentFolders":
    "Tarifin girdi ve çıktı klasörleri farklı olmalıdır.",
  "recipe.error.lscMissing": "Ses değişimi dosyası (.lsc) bulunamadı.",
  "recipe.error.lexurgyResultCount":
    "Lexurgy, {count} girdinin her biri için bir metin sonucu döndürmedi.",
  "recipe.error.inputFolderMissing": '"{path}" girdi klasörü mevcut değil.',
  "recipe.error.invalidVaultPath": 'Geçersiz kasa yolu "{path}".',
  "recipe.error.outputFolderOccupied":
    '"{path}" çıktı klasörü yolu bir dosya tarafından kullanılıyor.',
  "recipe.error.duplicateOutput":
    'Birden fazla girdi notu "{path}" dosyasını oluşturuyor.',
  "recipe.error.outputNotOrdinaryFile":
    '"{path}" çıktı yolu sıradan bir dosya değil; tarif bunu değiştirmeyecek.',
  "recipe.error.outputNotWritableNote":
    '"{path}" çıktı yolu zaten mevcut ancak yazılabilir bir Markdown notu değil.',
  "recipe.error.invalidTitleEmpty":
    "Geçersiz not başlığı {title}: boş veya yalnızca boşluk karakterlerinden oluşuyor.",
  "recipe.error.invalidTitleDot":
    "Geçersiz not başlığı {title}: bir nokta ile başlıyor ve Obsidian bunu gizli sayar.",
  "recipe.error.invalidTitleIllegalChar":
    "Geçersiz not başlığı {title}: dosya adlarında izin verilmeyen bir karakter içeriyor.",
  "recipe.error.invalidTitleReserved":
    "Geçersiz not başlığı {title}: ayrılmış bir aygıt adı.",
  "recipe.error.invalidTitleTooLong":
    "Geçersiz not başlığı {title}: dosya adı 255 baytı aşıyor.",
  "recipe.error.yamlLocateFailed": "Seçilen YAML değeri bulunamadı.",
  "recipe.error.yamlAnchorReferenced":
    "Seçilen YAML değeri notun başka bir yerinde kullanılan bir çapa.",
  "recipe.error.yamlReplaceFailed":
    "Seçilen YAML metni güvenli biçimde değiştirilemedi.",
  "recipe.error.folderIsLink":
    '"{path}" klasörü bir bağlantı. Bunun yerine özgün konumunu seçin.',
  "recipe.error.folderOccupied":
    '"{path}" klasör yolu bir dosya tarafından kullanılıyor.',
  "recipe.error.folderNestedVault":
    '"{path}" klasörü başka bir Obsidian kasasına ait.',
  "recipe.error.disabledRuleNotFound":
    'Devre dışı bırakılan "{name}" kuralı bulunamadı.',
  "recipe.error.ambiguousRuleBody":
    '{line}. satırdaki "{name}" kuralının gövdesi belirlenemiyor.',
  "recipe.error.invalidJson": "Geçersiz tarif JSON verisi: {error}",
  "recipe.error.expectedObject": "Geçersiz tarif: bir JSON nesnesi bekleniyordu.",
  "recipe.error.invalidTarget":
    'Geçersiz tarif: target ayarlanırsa "title" olmalıdır.',
  "recipe.error.invalidFolders":
    'Geçersiz tarif: inputFolder ve outputFolder birer yol (kasa kökü için "/") veya null olmalıdır.',
  "recipe.error.invalidProperty": "Geçersiz tarif: property metin olmalıdır.",
  "recipe.error.invalidChanges": "Geçersiz tarif: changes bir dizi olmalıdır.",
  "recipe.error.invalidChangeItem":
    "Geçersiz tarif: {index}. değişiklik için bir dosya yolu ve kural adlarından oluşan bir disabledRules dizisi gerekir.",

  // Starter vault / demo
  "demo.noticeDesktop":
    "Langscape başlangıç kasası oluşturuldu. Demo.recipe dosyasını açın ve Tarifi çalıştır düğmesine basın.",
  "demo.noticeMobile":
    "Langscape başlangıç kasası oluşturuldu. Yazı tipi ve sözdizimi ağacı demo notlarını deneyin.",
  "demo.tree.heading": "Sözdizimi ağaçları",
  "demo.tree.intro": "Bir ağaç kendi Markdown satırında yer alır:",
  "demo.tree.desktopTip":
    "Yazı tipleri düğüm etiketlerinin içinde görüntülenir. Ekleme ve silme denetimleri için bir düğümün üzerine gelin, yeniden adlandırmak için etikete tıklayın, alt ağacını taşımak için bir düğümü sürükleyin ve ağacı hizalamak için sağ üstteki düğmeyi kullanın.",
  "demo.tree.mobileTip":
    "Yazı tipleri düğüm etiketlerinin içinde görüntülenir. Oluşturulan ağacı görmek için Okuma görünümüne geçin.",
  "demo.font.heading": "Özel yazı sistemleri",
  "demo.font.intro1":
    "Langscape kasadaki herhangi bir `.ttf`, `.otf`, `.woff` veya `.woff2` dosyasını yükler ve ona bir CSS ailesi atar.",
  "demo.font.intro2":
    "Canlı Önizleme veya Okuma görünümünde aşağıdaki satır içi sözdizimini kullanın:",
  "demo.font.rendersAs":
    "`{Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}` ifadesi {Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴} olarak görüntülenir.",
  "demo.font.frontmatterIntro":
    "Tüm not için bir yazı tipi ayarlamak üzere frontmatter kullanın:",
  "demo.font.commandTip":
    "Bir yazı tipini görsel olarak seçmek için **Langscape: {command}** komutunu deneyin.",
  "demo.readme.heading": "Langscape demosu",
  "demo.readme.intro":
    "Bu klasör **Langscape: {command}** komutuyla oluşturuldu.",
  "demo.readme.recipeItem":
    "- `Recipes/Demo.recipe` — `word` özelliğine Lexurgy değişimlerini uygular.",
  "demo.readme.protoItem":
    "- `Words/Proto` — `word:` frontmatter özelliğiyle her proto-sözcük için bir not.",
  "demo.readme.changesItem": "- `Changes/Demo.lsc` — Lexurgy ses değişimleri.",
  "demo.readme.fontFileItem":
    "- `Fonts/NotoSansGothic-Regular.ttf` — yazı tipi demosunda kullanılan bir OFL yazı tipi.",
  "demo.readme.fontDemoItem":
    "- `Notes/Font demo.md` — satır içi `{nickname: text}` örnekleri.",
  "demo.readme.treeDemoItem":
    "- `Notes/Tree demo.md` — düğüm etiketinde yazı tipi içeren bir sözdizimi ağacı.",
  "demo.readme.runTip":
    "Tarifi açın ve **{runButton}** düğmesine basın. Kopyalar `Words/Modern` klasöründe görünür; proto notlarına dokunulmaz.",
  "demo.readme.installTip":
    "Resmî Lexurgy CLI aracını ayrı olarak kurun, ardından PATH değişkenine ekleyin veya Langscape ayarlarında yapılandırın.",
  "demo.proto.apaDesc":
    "Demo tarifinde kullanılan yeniden yapılandırılmış bir proto-biçim.",
};
