import type { TranslationCatalog } from "../types";

export const th: TranslationCatalog = {
  // Common
  "common.cancel": "ยกเลิก",
  "common.ok": "ตกลง",
  "common.continue": "ดำเนินการต่อ",
  "common.save": "บันทึก",
  "common.delete": "ลบ",
  "common.remove": "นำออก",
  "common.insert": "แทรก",
  "common.search": "ค้นหา",
  "common.settings": "การตั้งค่า",
  "common.advanced": "ขั้นสูง",
  "common.retry": "ลองใหม่",
  "common.back": "ย้อนกลับ",
  "common.checking": "กำลังตรวจสอบ…",
  "common.notFound": "ไม่พบ",

  // Commands
  "commands.insertFontSpan": "แทรกข้อความฟอนต์กำหนดเอง",
  "commands.insertSyntaxTree": "แทรกต้นไม้วากยสัมพันธ์",
  "commands.mergeTableCells": "ผสานเซลล์ตาราง",
  "commands.splitTableCell": "แยกเซลล์ตารางที่ผสาน",
  "commands.rescanFonts": "สแกนฟอนต์ในคลังใหม่",
  "commands.createStarterVault": "สร้างคลังเริ่มต้น",
  "commands.openSettings": "เปิดการตั้งค่า",
  "commands.createSoundChangeFile": "สร้างไฟล์การเปลี่ยนแปลงเสียง",
  "commands.createRecipe": "สร้างสูตร",

  // Context menus
  "menus.syntaxTree": "ต้นไม้วากยสัมพันธ์",
  "menus.newLexurgyFile": "ไฟล์ Lexurgy ใหม่",
  "menus.newRecipe": "สูตรใหม่",
  "menus.mergeCells": "ผสานเซลล์",
  "menus.splitCells": "แยกเซลล์",

  // Notices & desktop defaults
  "notices.openMarkdownForFont": "เปิดโน้ต Markdown เพื่อแทรกข้อความฟอนต์กำหนดเอง",
  "notices.noFontsLoaded": "ยังไม่ได้โหลดฟอนต์ วางไฟล์ฟอนต์ไว้ที่ใดก็ได้ในคลัง",
  "notices.openMarkdownForTree": "เปิดโน้ต Markdown เพื่อแทรกต้นไม้วากยสัมพันธ์",
  "notices.loadedFontsOne": "Langscape โหลดแล้ว 1 ฟอนต์",
  "notices.loadedFontsMany": "Langscape โหลดแล้ว {count} ฟอนต์",
  "notices.createStarterVaultFailed": "ไม่สามารถสร้างคลังเริ่มต้นได้: {error}",
  "notices.createFileFailed": "ไม่สามารถสร้างไฟล์ .{extension} ได้: {error}",
  "desktop.defaultSoundChangeFileName": "การเปลี่ยนแปลงเสียง",
  "desktop.defaultRecipeFileName": "สูตร",

  // Settings
  "settings.fonts.heading": "ฟอนต์",
  "settings.fonts.vaultFontsName": "ฟอนต์ในคลัง",
  "settings.fonts.vaultFontsDesc":
    "ระบบจะค้นหาฟอนต์ทั่วทั้งคลัง ตั้งชื่อย่อเพื่อใช้ {nickname: text} ในโน้ต",
  "settings.fonts.rescan": "สแกนใหม่",
  "settings.fonts.discoveredName": "ฟอนต์ที่พบ",
  "settings.fonts.loadedOne": "โหลดแล้ว 1 ฟอนต์",
  "settings.fonts.loadedMany": "โหลดแล้ว {count} ฟอนต์",
  "settings.fonts.empty":
    "ไม่พบฟอนต์ วางไฟล์ .ttf/.otf/.woff/.woff2 ไว้ที่ใดก็ได้ในคลัง แล้วกด สแกนใหม่",
  "settings.fonts.sourceVault": "คลัง",
  "settings.fonts.sourceWeb": "เว็บ",
  "settings.fonts.loadError": "ไม่สามารถโหลดฟอนต์ได้: {error}",
  "settings.fonts.setNicknameAria": "ตั้งชื่อย่อฟอนต์",
  "settings.fonts.moreOptionsAria": "ตัวเลือกเพิ่มเติมสำหรับ {name}",
  "settings.fonts.disableHeaderBold": "ปิดตัวหนาในหัวเรื่อง",
  "settings.fonts.deleteFontAria": "ลบฟอนต์",
  "settings.fonts.removeFontAria": "นำฟอนต์ออก",
  "settings.fonts.nicknameModalTitle": "ชื่อย่อฟอนต์",
  "settings.fonts.nicknameModalDesc":
    "รหัสสั้นสำหรับ {nickname: text} ใช้ตัวอักษร ตัวเลข ขีดล่าง หรือขีดกลาง เว้นว่างไว้เพื่อใช้ชื่อฟอนต์",
  "settings.fonts.nicknameInvalid":
    "ชื่อย่อต้องประกอบด้วยตัวอักษร ตัวเลข ขีดล่าง และขีดกลางเท่านั้น",
  "settings.fonts.nicknameInUse": "ชื่อย่อฟอนต์นี้ถูกใช้งานแล้ว",
  "settings.fonts.deleteConfirmTitle": 'ลบ "{name}" หรือไม่?',
  "settings.fonts.removeConfirmTitle": 'นำ "{name}" ออกหรือไม่?',
  "settings.fonts.deleteConfirmBody": 'การดำเนินการนี้จะย้าย "{path}" ไปยังถังขยะ',
  "settings.fonts.removeConfirmBody":
    "การดำเนินการนี้จะนำรายการฟอนต์ออกจากการตั้งค่า Langscape",
  "settings.fonts.deletedNotice": 'ลบ "{name}" แล้ว',
  "settings.fonts.removedNotice": 'นำ "{name}" ออกแล้ว',
  "settings.fonts.deleteFailedNotice": "ไม่สามารถลบฟอนต์ได้: {error}",
  "settings.lexurgy.heading": "Lexurgy",
  "settings.lexurgy.statusName": "สถานะ Lexurgy",
  "settings.lexurgy.openReleases": "เปิดหน้ารุ่นเผยแพร่อย่างเป็นทางการของ Lexurgy",
  "settings.lexurgy.testButton": "ทดสอบ",
  "settings.lexurgy.testSuccess": "Lexurgy ทำงานได้ปกติ ({version})",
  "settings.lexurgy.testFailed": "การทดสอบ Lexurgy ล้มเหลว: {error}",
  "settings.lexurgy.javaPathName": "เส้นทาง Java",
  "settings.lexurgy.javaPathDesc": "เว้นว่างไว้เพื่อใช้ JAVA_HOME หรือ java ใน PATH",
  "settings.lexurgy.lexurgyPathName": "เส้นทาง Lexurgy",
  "settings.lexurgy.lexurgyPathDesc": "โฟลเดอร์ติดตั้ง สคริปต์ bin หรือไฟล์ .jar",
  "settings.lexurgy.thirdPartyName": "ประกาศซอฟต์แวร์บุคคลที่สาม",
  "settings.lexurgy.thirdPartyDesc":
    "Lexurgy เป็นโปรแกรมแยกต่างหากภายใต้สัญญาอนุญาต GPL-3.0 และไม่ได้รวมมากับ Langscape",
  "settings.lexurgy.desktopOnly":
    "Lexurgy และสูตรการเปลี่ยนแปลงเสียงใช้งานได้เฉพาะบนเดสก์ท็อปเท่านั้น",
  "settings.lexurgy.getJava": "รับ Java",

  // Fonts
  "fonts.picker.title": "แทรกข้อความฟอนต์กำหนดเอง",
  "fonts.picker.desc":
    "เลือกฟอนต์จากคลังของคุณ มาร์กอัปที่แทรกใช้งานได้ในมุมมองแสดงตัวอย่างสด มุมมองการอ่าน และ HTML ที่ส่งออก",
  "fonts.picker.filterPlaceholder": "กรองฟอนต์…",
  "fonts.picker.noMatches": "ไม่มีฟอนต์ที่ตรงกับการค้นหานี้",
  "fonts.picker.empty":
    "ยังไม่พบฟอนต์ วางไฟล์ .ttf/.otf/.woff/.woff2 ไว้ที่ใดก็ได้ในคลัง",
  "fonts.picker.vaultFont": "ฟอนต์ในคลัง",
  "fonts.picker.webFont": "เว็บฟอนต์",
  "fonts.render.editPlaceholderTitle": "แก้ไขข้อความ {name}",
  "fonts.render.typeToPreview": "พิมพ์เพื่อดูตัวอย่าง…",
  "fonts.manager.fileNotFound": "ไม่พบไฟล์ฟอนต์กำหนดเอง: {path}",
  "fonts.manager.couldNotRead": "ไม่สามารถอ่าน {path} ได้: {error}",
  "fonts.manager.sourceUnreadable": "ไม่สามารถอ่านแหล่งที่มาของฟอนต์ได้",
  "fonts.manager.unknownError": "ข้อผิดพลาดฟอนต์ที่ไม่ทราบสาเหตุ",

  // Path picker
  "pathPicker.noMatches": "ไม่พบรายการที่ตรงกัน",
  "pathPicker.create": "สร้าง “{path}”",

  // Syntax trees
  "tree.addChildNode": "เพิ่มโหนดลูก",
  "tree.addSubtext": "เพิ่มข้อความย่อย",
  "tree.editSubtext": "แก้ไขข้อความย่อย",
  "tree.addNodeSubtextAria": "เพิ่มข้อความย่อยของโหนด",
  "tree.editNodeSubtextAria": "แก้ไขข้อความย่อยของโหนด",
  "tree.subtextPlaceholder": "ลักษณะ",
  "tree.deleteNode": "ลบโหนด",
  "tree.deleteTree": "ลบต้นไม้",
  "tree.alignLeft": "จัดต้นไม้ชิดซ้าย",
  "tree.alignCenter": "จัดต้นไม้กึ่งกลาง",
  "tree.confirmDeleteTitle": "ลบต้นไม้ย่อยหรือไม่?",
  "tree.thisNode": "โหนดนี้",
  "tree.confirmDeleteBodyOne": "ลบ “{label}” และโหนดลูกหลานอีก 1 โหนดหรือไม่?",
  "tree.confirmDeleteBodyMany": "ลบ “{label}” และโหนดลูกหลานอีก {count} โหนดหรือไม่?",
  "tree.drag.hint": "วางลงบนป้ายชื่อหรือเครื่องหมายด้านข้าง",
  "tree.drag.child": "เพิ่มเป็นโหนดลูกสุดท้าย",
  "tree.drag.before": "แทรกก่อนหน้า",
  "tree.drag.after": "แทรกถัดไป",

  // Tables
  "table.error.cursorNotInTable": "วางเคอร์เซอร์ไว้ในตาราง Markdown ก่อน",
  "table.error.selectionOutsideTable":
    "ส่วนที่เลือกต้องอยู่ภายในตาราง Markdown เดียวกัน",
  "table.error.selectAtLeastTwo": "เลือกอย่างน้อยสองเซลล์เพื่อผสาน",
  "table.error.notMerged": "เซลล์นี้ไม่ได้ถูกผสานไว้",
  "table.error.noCellLeft": "ไม่มีเซลล์ทางด้านซ้าย",
  "table.error.noCellRight": "ไม่มีเซลล์ทางด้านขวา",
  "table.error.noCellUp": "ไม่มีเซลล์ด้านบน",
  "table.error.noCellDown": "ไม่มีเซลล์ด้านล่าง",

  // Sound changes & test bench
  "soundchange.viewTitle": "การเปลี่ยนแปลงเสียง",
  "soundchange.notChecked": "ยังไม่ตรวจสอบ",
  "soundchange.resizerAria": "ปรับขนาดแผงทดสอบ",
  "soundchange.resizerTitle": "ลากเพื่อปรับขนาดแผงทดสอบ · ดับเบิลคลิกเพื่อรีเซ็ต",
  "soundchange.compiles": "คอมไพล์ผ่าน",
  "soundchange.validLexurgy": "Lexurgy ถูกต้อง",
  "soundchange.errorStatus": "ข้อผิดพลาด",
  "soundchange.errorStatusLine": "ข้อผิดพลาด · บรรทัด {line}",
  "soundchange.invalidFile": "ไฟล์ Lexurgy ไม่ถูกต้อง",
  "soundchange.lineLabel": "บรรทัด {line}",
  "soundchange.lineError": "บรรทัด {line}: {message}",
  "soundchange.clickToJumpError": "คลิกเพื่อไปยังตำแหน่งข้อผิดพลาด",
  "soundchange.testBench": "แผงทดสอบ",
  "soundchange.runAria": "ใช้การเปลี่ยนแปลงเสียงกับคำทดสอบ",
  "soundchange.run": "เรียกใช้",
  "soundchange.running": "กำลังเรียกใช้…",
  "soundchange.docsAria": "เปิดเอกสารประกอบ Lexurgy",
  "soundchange.docs": "เอกสาร",
  "soundchange.openDocsFailed": "ไม่สามารถเปิดแท็บเอกสาร Lexurgy ได้",
  "soundchange.words": "คำ",
  "soundchange.fromRule": "จากกฎ",
  "soundchange.allRules": "ทุกกฎ",
  "soundchange.stopBefore": "หยุดก่อน",
  "soundchange.endOfFile": "ท้ายไฟล์",
  "soundchange.traceAppliedRules": "ติดตามกฎที่ถูกนำมาใช้",
  "soundchange.checkingLexurgy": "กำลังตรวจสอบ Lexurgy…",
  "soundchange.lexurgyReady": "Lexurgy พร้อมใช้งาน",
  "soundchange.lexurgyReadyVersion": "Lexurgy พร้อมใช้งาน · {version}",
  "soundchange.lexurgyNotFound": "ไม่พบ Lexurgy",
  "soundchange.lexurgyUnavailable": "Lexurgy ไม่พร้อมใช้งาน",
  "soundchange.enterWordError": "ป้อนอย่างน้อยหนึ่งคำเพื่อทดสอบ",
  "soundchange.tooManyWordsError":
    "มีคำมากเกินไป ({count}) แผงทดสอบจำกัดไว้ที่ {max} คำ",
  "soundchange.emptyFileError": "ไฟล์การเปลี่ยนแปลงเสียงว่างเปล่า",
  "soundchange.lexurgyRequired": "จำเป็นต้องใช้ Lexurgy",
  "soundchange.whatIsLexurgy": "Lexurgy คืออะไร?",
  "soundchange.tableInput": "อินพุต",
  "soundchange.tableOutput": "เอาต์พุต",
  "soundchange.tableTrace": "การติดตาม",
  "soundchange.showTraceForAria": "แสดงการติดตามสำหรับ {word}",
  "soundchange.noTraceCollected":
    "ไม่มีข้อมูลการติดตามที่บันทึกไว้สำหรับการเรียกใช้นี้ ลองเรียกใช้อีกครั้งโดยเปิดใช้งาน “ติดตามกฎที่ถูกนำมาใช้”",
  "soundchange.noRulesChanged": "ไม่มีกฎใดที่เปลี่ยนแปลงคำที่เลือก",
  "soundchange.scrollTraceLeft": "เลื่อนตารางการติดตามไปทางซ้าย",
  "soundchange.scrollTraceRight": "เลื่อนตารางการติดตามไปทางขวา",
  "soundchange.traceTableAria": "ตารางการติดตาม เลื่อนไปด้านข้างเพื่อดูคำเพิ่มเติม",
  "soundchange.traceTableTitle": "เลื่อนไปด้านข้างเพื่อดูคำเพิ่มเติม",
  "soundchange.tableIteration": "รอบ",

  // Lexurgy docs & environment
  "lexurgy.setupHint":
    "ดาวน์โหลดและแตกไฟล์ Lexurgy CLI อย่างเป็นทางการด้วยตนเอง จากนั้นตั้งค่าเส้นทาง Lexurgy ในการตั้งค่า Langscape หรือเพิ่ม lexurgy ลงใน PATH",
  "lexurgy.docs.title": "เอกสาร Lexurgy",
  "lexurgy.docs.contents": "สารบัญ",
  "lexurgy.docs.jumpToSection": "ข้ามไปยังหัวข้อ",
  "lexurgy.docs.viewOnline": "ดูออนไลน์",
  "lexurgy.docs.loading": "กำลังโหลดเอกสารประกอบ Lexurgy…",
  "lexurgy.docs.loadFailed":
    "ไม่สามารถโหลดเอกสารประกอบ Lexurgy ได้ ตรวจสอบการเชื่อมต่อ ลองอีกครั้ง หรือใช้ ดูออนไลน์",
  "lexurgy.docs.inputWords": "คำอินพุต",
  "lexurgy.docs.examplesUnavailable": "ไม่สามารถใช้งานตัวอย่างในแท็บนี้ได้ ",
  "lexurgy.docs.viewInteractiveOnline": "ดูตัวอย่างแบบโต้ตอบออนไลน์",
  "lexurgy.docs.noArticle": "คู่มืออย่างเป็นทางการไม่ได้ส่งคืนบทความ",
  "lexurgy.error.desktopOnly": "Lexurgy ใช้งานได้เฉพาะบนเดสก์ท็อปเท่านั้น",
  "lexurgy.error.javaNotFound":
    "ไม่พบ Java โดย Lexurgy แนะนำ Java 17 ขึ้นไป โปรดติดตั้ง JRE แล้วตั้งค่าเส้นทางในการตั้งค่า Langscape (หรือเพิ่ม java ลงใน PATH)",
  "lexurgy.error.configuredPathUnusable":
    "เส้นทาง Lexurgy ที่ตั้งค่าไว้ไม่สามารถใช้งานได้: {path}",
  "lexurgy.error.notFound":
    "ไม่พบ Lexurgy ดาวน์โหลดและแตกไฟล์ CLI อย่างเป็นทางการแยกต่างหาก หรือชี้ Langscape ไปยังการติดตั้งที่มีอยู่ในการตั้งค่า",
  "lexurgy.error.notInstalled": "ยังไม่ได้ติดตั้ง Lexurgy",
  "lexurgy.error.notInstalledHint":
    "ยังไม่ได้ติดตั้ง Lexurgy ดาวน์โหลดแยกต่างหาก แล้วกำหนดเส้นทางในการตั้งค่า Langscape",
  "lexurgy.error.serverStopped": "เซิร์ฟเวอร์ Lexurgy หยุดทำงานแล้ว",
  "lexurgy.error.startTimeout":
    "Lexurgy ไม่เริ่มทำงานภายใน {seconds} วินาที ตรวจสอบเส้นทาง Java และ Lexurgy ในการตั้งค่า Langscape",
  "lexurgy.error.responseTimeout":
    "Lexurgy ใช้เวลาตอบกลับนานกว่า {seconds} วินาที ระบบได้เริ่มโพรเซสใหม่แล้ว",
  "lexurgy.error.unexpectedApplyResponse":
    "Lexurgy ส่งคืนการตอบกลับที่ไม่คาดคิดสำหรับคำขอประมวลผล",
  "lexurgy.error.writeFailed": "ไม่สามารถส่งข้อมูลไปยัง Lexurgy ได้: {error}",
  "lexurgy.error.exitedUnexpectedly":
    "โพรเซส Lexurgy ปิดตัวลงอย่างไม่คาดคิด ({reason}) ตรวจสอบว่าติดตั้ง Java และ Lexurgy อย่างถูกต้องแล้ว",
  "lexurgy.error.unknownReason": "ไม่ทราบสาเหตุ",
  "lexurgy.error.commandNotFound":
    'ไม่พบ "{command}" โปรดติดตั้ง Lexurgy หรือตั้งค่าเส้นทาง Java/Lexurgy ในการตั้งค่า',
  "lexurgy.error.couldNotStart": "ไม่สามารถเริ่ม Lexurgy ({command}) ได้: {error}",
  "lexurgy.error.unknownProtocolError": "ข้อผิดพลาด Lexurgy ที่ไม่ทราบสาเหตุ",
  "lexurgy.install.onPath": "Lexurgy ใน PATH ({path})",
  "lexurgy.install.existing": "Lexurgy ที่มีอยู่",
  "lexurgy.install.existingVersion": "Lexurgy ที่มีอยู่ {version}",
  "lexurgy.install.jar": "ไฟล์ jar ของ Lexurgy ({path})",
  "lexurgy.install.executable": "ไฟล์ปฏิบัติการของ Lexurgy ({path})",

  // Recipes
  "recipe.title": "สูตรการเปลี่ยนแปลงเสียง",
  "recipe.subtitle":
    "ใช้ชุดการเปลี่ยนแปลงเสียงตามลำดับกับคุณสมบัติในโน้ตคำศัพท์ของคุณ",
  "recipe.settingsAria": "การตั้งค่าสูตร",
  "recipe.section.inputTitle": "อินพุต",
  "recipe.section.inputHint":
    "เลือกโฟลเดอร์ แล้วแปลงชื่อเรื่องของโน้ตหรือคุณสมบัติข้อความ",
  "recipe.inputFolder": "โฟลเดอร์อินพุต",
  "recipe.chooseInputFolder": "เลือกโฟลเดอร์อินพุต",
  "recipe.property": "คุณสมบัติ",
  "recipe.section.changesTitle": "การเปลี่ยนแปลงเสียง",
  "recipe.section.changesHint":
    "ไฟล์จะทำงานจากบนลงล่าง แต่ละขั้นตอนสามารถข้ามกฎเฉพาะข้อได้",
  "recipe.addSoundChangesButton": "เพิ่มการเปลี่ยนแปลงเสียง…",
  "recipe.addSoundChangesTitle": "เพิ่มการเปลี่ยนแปลงเสียง",
  "recipe.section.outputTitle": "เอาต์พุต",
  "recipe.section.outputHint":
    "เขียนสำเนาของโน้ตที่ตรงกันไปยังโฟลเดอร์แยกต่างหาก การเรียกใช้แต่ละครั้งจะแทนที่โน้ตเอาต์พุตที่มีชื่อไฟล์เดียวกัน",
  "recipe.outputFolder": "โฟลเดอร์เอาต์พุต",
  "recipe.chooseOutputFolder": "เลือกโฟลเดอร์เอาต์พุต",
  "recipe.runButton": "เรียกใช้สูตร",
  "recipe.recovery.title": "ไม่สามารถอ่านสูตรนี้ได้",
  "recipe.recovery.desc":
    "ไฟล์สูตรใช้รูปแบบ JSON ไม่ใช่ YAML แก้ไขซอร์สด้านล่าง หรือล้างเพื่อเริ่มต้นใหม่ ระบบจะไม่บันทึกจนกว่าคุณจะใช้ซอร์สที่อ่านได้",
  "recipe.recovery.sourceAria": "ซอร์สของสูตร",
  "recipe.recovery.applySource": "นำซอร์สไปใช้",
  "recipe.vaultRoot": "รากของคลัง (/)",
  "recipe.chooseFolder": "เลือกโฟลเดอร์…",
  "recipe.folderAriaValue": "{label}: {path}",
  "recipe.searchFoldersOrNew": "ค้นหาโฟลเดอร์หรือพิมพ์เส้นทางใหม่…",
  "recipe.searchFolders": "ค้นหาโฟลเดอร์…",
  "recipe.searchLscFiles": "ค้นหาไฟล์ .lsc…",
  "recipe.choosePropertyOption": "เลือกชื่อเรื่องหรือคุณสมบัติ…",
  "recipe.noteTitleOption": "ชื่อเรื่องโน้ต (ชื่อไฟล์)",
  "recipe.hint.titleTarget": "เปลี่ยนชื่อไฟล์ของแต่ละสำเนาโดยไม่เปลี่ยนเนื้อหา",
  "recipe.hint.findingProperties": "กำลังค้นหาคุณสมบัติข้อความ…",
  "recipe.hint.propertyUnavailable": "ไม่พบ “{property}” ในโฟลเดอร์นี้",
  "recipe.hint.noPropertiesFound":
    "ไม่พบคุณสมบัติข้อความที่ไม่ว่างในโน้ตของโฟลเดอร์นี้",
  "recipe.hint.chooseInputForProperties":
    "เลือกโฟลเดอร์อินพุตเพื่อดูคุณสมบัติข้อความที่มี",
  "recipe.hint.addLscToRun": "เพิ่มไฟล์ .lsc อย่างน้อยหนึ่งไฟล์เพื่อเรียกใช้สูตร",
  "recipe.moveChangeUp": "เลื่อน {path} (ขั้นตอนที่ {step}) ขึ้น",
  "recipe.moveChangeDown": "เลื่อน {path} (ขั้นตอนที่ {step}) ลง",
  "recipe.removeChange": "นำ {path} (ขั้นตอนที่ {step}) ออก",
  "recipe.rulesSkipped": " · ข้าม {count} กฎ",
  "recipe.readingRules": "กำลังอ่านกฎ…",
  "recipe.uncheckRuleHint": "ยกเลิกการเลือกกฎเพื่อข้ามในขั้นตอนนี้",
  "recipe.noNamedRules": "ไม่พบกฎที่มีชื่อในไฟล์นี้",
  "recipe.savedRulesMissing": "ไม่พบกฎที่บันทึกไว้อีกต่อไป: {rules}",
  "recipe.clearMissingRules": "ล้างกฎที่หายไป",
  "recipe.blocker.chooseInput": "เลือกโฟลเดอร์อินพุต",
  "recipe.blocker.findingProperties": "กำลังค้นหาคุณสมบัติ…",
  "recipe.blocker.couldNotReadProperties":
    "ไม่สามารถอ่านคุณสมบัติจากโฟลเดอร์อินพุตได้",
  "recipe.blocker.chooseProperty": "เลือกชื่อเรื่องโน้ตหรือคุณสมบัติข้อความ",
  "recipe.blocker.addChange": "เพิ่มไฟล์การเปลี่ยนแปลงเสียง",
  "recipe.blocker.chooseOutput": "เลือกโฟลเดอร์เอาต์พุต",
  "recipe.blocker.sameFolders": "เลือกโฟลเดอร์เอาต์พุตที่แตกต่างจากโฟลเดอร์อินพุต",
  "recipe.status.running": "กำลังเรียกใช้สูตร…",
  "recipe.status.waiting": "กำลังรอการทำงานก่อนหน้า…",
  "recipe.status.ready": "พร้อมเรียกใช้",
  "recipe.result.wroteOne": "เขียนแล้ว 1 โน้ต",
  "recipe.result.wroteMany": "เขียนแล้ว {count} โน้ต",
  "recipe.result.wroteOneWithSkipped": "เขียนแล้ว 1 โน้ต · ข้าม {skipped} โน้ต",
  "recipe.result.wroteManyWithSkipped": "เขียนแล้ว {count} โน้ต · ข้าม {skipped} โน้ต",
  "recipe.error.noLscFiles": "ไม่พบไฟล์ .lsc ในคลัง",
  "recipe.error.lscNotFound": "ไม่พบไฟล์การเปลี่ยนแปลงเสียงนี้",
  "recipe.error.chooseFolders": "เลือกโฟลเดอร์อินพุตและเอาต์พุตก่อนเรียกใช้สูตร",
  "recipe.error.chooseProperty":
    "เลือกชื่อเรื่องโน้ตหรือคุณสมบัติข้อความใน frontmatter ก่อนเรียกใช้สูตร",
  "recipe.error.addChange": "เพิ่มไฟล์การเปลี่ยนแปลงเสียงก่อนเรียกใช้สูตร",
  "recipe.error.differentFolders":
    "โฟลเดอร์อินพุตและโฟลเดอร์เอาต์พุตของสูตรต้องแตกต่างกัน",
  "recipe.error.lscMissing": "ไม่พบไฟล์การเปลี่ยนแปลงเสียง (.lsc)",
  "recipe.error.lexurgyResultCount":
    "Lexurgy ไม่ได้ส่งคืนผลลัพธ์ข้อความครบหนึ่งรายการสำหรับแต่ละอินพุตจากทั้งหมด {count} รายการ",
  "recipe.error.inputFolderMissing": 'ไม่พบโฟลเดอร์อินพุต "{path}"',
  "recipe.error.invalidVaultPath": 'เส้นทางคลังไม่ถูกต้อง "{path}"',
  "recipe.error.outputFolderOccupied":
    'เส้นทางโฟลเดอร์เอาต์พุต "{path}" ถูกใช้งานโดยไฟล์อยู่แล้ว',
  "recipe.error.duplicateOutput":
    'มีโน้ตอินพุตมากกว่าหนึ่งรายการที่จะสร้าง "{path}"',
  "recipe.error.outputNotOrdinaryFile":
    'เส้นทางเอาต์พุต "{path}" ไม่ใช่ไฟล์ปกติ สูตรจะไม่แทนที่รายการนี้',
  "recipe.error.outputNotWritableNote":
    'เส้นทางเอาต์พุต "{path}" มีอยู่แล้วแต่ไม่ใช่โน้ต Markdown ที่เขียนทับได้',
  "recipe.error.invalidTitleEmpty":
    "ชื่อเรื่องโน้ต {title} ไม่ถูกต้อง: ว่างเปล่าหรือมีเฉพาะช่องว่าง",
  "recipe.error.invalidTitleDot":
    "ชื่อเรื่องโน้ต {title} ไม่ถูกต้อง: ขึ้นต้นด้วยจุด ซึ่ง Obsidian ถือเป็นไฟล์ที่ซ่อนอยู่",
  "recipe.error.invalidTitleIllegalChar":
    "ชื่อเรื่องโน้ต {title} ไม่ถูกต้อง: มีอักขระที่ไม่อนุญาตให้ใช้ในชื่อไฟล์",
  "recipe.error.invalidTitleReserved":
    "ชื่อเรื่องโน้ต {title} ไม่ถูกต้อง: เป็นชื่ออุปกรณ์ที่สงวนไว้",
  "recipe.error.invalidTitleTooLong":
    "ชื่อเรื่องโน้ต {title} ไม่ถูกต้อง: ชื่อไฟล์ยาวเกิน 255 ไบต์",
  "recipe.error.yamlLocateFailed": "ไม่สามารถระบุตำแหน่งค่า YAML ที่เลือกได้",
  "recipe.error.yamlAnchorReferenced":
    "ค่า YAML ที่เลือกเป็นแองเคอร์ที่ถูกอ้างอิงอยู่ที่อื่นในโน้ต",
  "recipe.error.yamlReplaceFailed":
    "ไม่สามารถแทนที่ข้อความ YAML ที่เลือกได้อย่างปลอดภัย",
  "recipe.error.folderIsLink":
    'โฟลเดอร์ "{path}" เป็นลิงก์ โปรดเลือกตำแหน่งต้นฉบับแทน',
  "recipe.error.folderOccupied":
    'เส้นทางโฟลเดอร์ "{path}" ถูกใช้งานโดยไฟล์อยู่แล้ว',
  "recipe.error.folderNestedVault": 'โฟลเดอร์ "{path}" เป็นของคลัง Obsidian อื่น',
  "recipe.error.disabledRuleNotFound": 'ไม่พบกฎที่ปิดใช้งาน "{name}"',
  "recipe.error.ambiguousRuleBody":
    'ไม่สามารถระบุเนื้อหาของกฎ "{name}" ที่บรรทัด {line} ได้',
  "recipe.error.invalidJson": "JSON ของสูตรไม่ถูกต้อง: {error}",
  "recipe.error.expectedObject": "สูตรไม่ถูกต้อง: คาดหวังอ็อบเจกต์ JSON",
  "recipe.error.invalidTarget":
    'สูตรไม่ถูกต้อง: หากกำหนด target ไว้ ค่าต้องเป็น "title"',
  "recipe.error.invalidFolders":
    'สูตรไม่ถูกต้อง: inputFolder และ outputFolder ต้องเป็นเส้นทาง ("/" สำหรับรากของคลัง) หรือ null',
  "recipe.error.invalidProperty": "สูตรไม่ถูกต้อง: property ต้องเป็นข้อความ",
  "recipe.error.invalidChanges": "สูตรไม่ถูกต้อง: changes ต้องเป็นอาร์เรย์",
  "recipe.error.invalidChangeItem":
    "สูตรไม่ถูกต้อง: รายการเปลี่ยนแปลง {index} ต้องมีเส้นทางไฟล์และอาร์เรย์ disabledRules ของชื่อกฎ",

  // Starter vault / demo
  "demo.noticeDesktop":
    "สร้างคลังเริ่มต้นของ Langscape แล้ว เปิด Demo.recipe แล้วกด เรียกใช้สูตร",
  "demo.noticeMobile":
    "สร้างคลังเริ่มต้นของ Langscape แล้ว ลองดูโน้ตตัวอย่างฟอนต์และต้นไม้วากยสัมพันธ์",
  "demo.tree.heading": "ต้นไม้วากยสัมพันธ์",
  "demo.tree.intro": "ต้นไม้แต่ละต้นอยู่ในบรรทัด Markdown ของตัวเอง:",
  "demo.tree.desktopTip":
    "ฟอนต์จะแสดงผลภายในป้ายชื่อโหนด วางเมาส์เหนือโหนดเพื่อดูปุ่มเพิ่มและลบ คลิกที่ป้ายชื่อเพื่อเปลี่ยนชื่อ ลากโหนดเพื่อย้ายต้นไม้ย่อย และใช้ปุ่มสลับด้านบนขวาเพื่อจัดแนวต้นไม้",
  "demo.tree.mobileTip":
    "ฟอนต์จะแสดงผลภายในป้ายชื่อโหนด สลับไปยังมุมมองการอ่านเพื่อดูต้นไม้ที่แสดงผลแล้ว",
  "demo.font.heading": "ระบบการเขียนกำหนดเอง",
  "demo.font.intro1":
    "Langscape จะโหลดไฟล์ `.ttf`, `.otf`, `.woff` หรือ `.woff2` ใดก็ได้ในคลังและกำหนดตระกูลฟอนต์ CSS ให้",
  "demo.font.intro2":
    "ใช้ไวยากรณ์แบบอินไลน์ด้านล่างในมุมมองแสดงตัวอย่างสดหรือมุมมองการอ่าน:",
  "demo.font.rendersAs":
    "`{Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}` จะแสดงผลเป็น {Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}",
  "demo.font.frontmatterIntro":
    "หากต้องการตั้งค่าฟอนต์สำหรับทั้งโน้ต ให้ใช้ frontmatter:",
  "demo.font.commandTip":
    "ลองใช้คำสั่ง **Langscape: {command}** เพื่อเลือกฟอนต์แบบเห็นภาพ",
  "demo.readme.heading": "ตัวอย่างการใช้งาน Langscape",
  "demo.readme.intro": "โฟลเดอร์นี้สร้างขึ้นโดยคำสั่ง **Langscape: {command}**",
  "demo.readme.recipeItem":
    "- `Recipes/Demo.recipe` — ใช้การเปลี่ยนแปลงของ Lexurgy กับคุณสมบัติ `word`",
  "demo.readme.protoItem":
    "- `Words/Proto` — โน้ตหนึ่งฉบับต่อคำดั้งเดิมหนึ่งคำ พร้อม `word:` ใน frontmatter",
  "demo.readme.changesItem": "- `Changes/Demo.lsc` — การเปลี่ยนแปลงเสียงของ Lexurgy",
  "demo.readme.fontFileItem":
    "- `Fonts/NotoSansGothic-Regular.ttf` — ฟอนต์สัญญาอนุญาต OFL ที่ใช้ในตัวอย่างฟอนต์",
  "demo.readme.fontDemoItem":
    "- `Notes/Font demo.md` — ตัวอย่าง `{nickname: text}` แบบอินไลน์",
  "demo.readme.treeDemoItem":
    "- `Notes/Tree demo.md` — ต้นไม้วากยสัมพันธ์ที่มีฟอนต์อยู่ภายในป้ายชื่อโหนด",
  "demo.readme.runTip":
    "เปิดสูตรแล้วกด **{runButton}** สำเนาจะปรากฏใน `Words/Modern` โดยโน้ตคำดั้งเดิมจะยังคงเดิมไม่ถูกแก้ไข",
  "demo.readme.installTip":
    "ติดตั้ง Lexurgy CLI อย่างเป็นทางการแยกต่างหาก จากนั้นเพิ่มลงใน PATH หรือตั้งค่าในการตั้งค่า Langscape",
  "demo.proto.apaDesc": "รูปดั้งเดิมที่สืบสร้างขึ้นซึ่งใช้โดยสูตรตัวอย่าง",
};
