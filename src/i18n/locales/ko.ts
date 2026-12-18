import type { TranslationCatalog } from "../types";

export const ko: TranslationCatalog = {
  // Common
  "common.cancel": "취소",
  "common.ok": "확인",
  "common.continue": "계속",
  "common.save": "저장",
  "common.delete": "삭제",
  "common.remove": "제거",
  "common.insert": "삽입",
  "common.search": "검색",
  "common.settings": "설정",
  "common.advanced": "고급",
  "common.retry": "다시 시도",
  "common.back": "뒤로",
  "common.checking": "확인 중…",
  "common.notFound": "찾을 수 없음",

  // Commands
  "commands.insertFontSpan": "사용자 지정 글꼴 텍스트 삽입",
  "commands.insertSyntaxTree": "구문 트리 삽입",
  "commands.mergeTableCells": "표 셀 병합",
  "commands.splitTableCell": "병합된 표 셀 분할",
  "commands.rescanFonts": "보관함 글꼴 다시 스캔",
  "commands.createStarterVault": "스타터 보관함 만들기",
  "commands.openSettings": "설정 열기",
  "commands.createSoundChangeFile": "음운 변화 파일 만들기",
  "commands.createRecipe": "레시피 만들기",

  // Context menus
  "menus.syntaxTree": "구문 트리",
  "menus.newLexurgyFile": "새 Lexurgy 파일",
  "menus.newRecipe": "새 레시피",
  "menus.mergeCells": "셀 병합",
  "menus.splitCells": "셀 분할",

  // Notices & desktop defaults
  "notices.openMarkdownForFont": "사용자 지정 글꼴 텍스트를 삽입하려면 Markdown 노트를 여세요.",
  "notices.noFontsLoaded": "로드된 글꼴이 없습니다. 보관함의 아무 곳에나 글꼴 파일을 넣으세요.",
  "notices.openMarkdownForTree": "구문 트리를 삽입하려면 Markdown 노트를 여세요.",
  "notices.loadedFontsOne": "Langscape가 글꼴 1개를 로드했습니다.",
  "notices.loadedFontsMany": "Langscape가 글꼴 {count}개를 로드했습니다.",
  "notices.createStarterVaultFailed": "스타터 보관함을 만들 수 없습니다: {error}",
  "notices.createFileFailed": ".{extension} 파일을 만들 수 없습니다: {error}",
  "desktop.defaultSoundChangeFileName": "음운 변화",
  "desktop.defaultRecipeFileName": "레시피",

  // Settings
  "settings.fonts.heading": "글꼴",
  "settings.fonts.vaultFontsName": "보관함 글꼴",
  "settings.fonts.vaultFontsDesc":
    "보관함 어디에 있든 글꼴을 자동으로 찾습니다. 짧은 별칭을 설정하면 노트에서 {nickname: text} 문법을 사용할 수 있습니다.",
  "settings.fonts.rescan": "다시 스캔",
  "settings.fonts.discoveredName": "발견된 글꼴",
  "settings.fonts.loadedOne": "글꼴 1개를 로드했습니다.",
  "settings.fonts.loadedMany": "글꼴 {count}개를 로드했습니다.",
  "settings.fonts.empty":
    "글꼴을 찾을 수 없습니다. 보관함의 아무 곳에나 .ttf/.otf/.woff/.woff2 파일을 넣은 다음 ‘다시 스캔’을 누르세요.",
  "settings.fonts.sourceVault": "보관함",
  "settings.fonts.sourceWeb": "웹",
  "settings.fonts.loadError": "글꼴을 로드할 수 없습니다: {error}",
  "settings.fonts.setNicknameAria": "글꼴 별칭 설정",
  "settings.fonts.moreOptionsAria": "{name} 추가 옵션",
  "settings.fonts.disableHeaderBold": "제목에서 굵게 표시 비활성화",
  "settings.fonts.deleteFontAria": "글꼴 삭제",
  "settings.fonts.removeFontAria": "글꼴 제거",
  "settings.fonts.nicknameModalTitle": "글꼴 별칭",
  "settings.fonts.nicknameModalDesc":
    "{nickname: text}에 사용할 짧은 코드입니다. 영문자, 숫자, 밑줄 또는 하이픈만 사용할 수 있으며, 비워 두면 글꼴 이름을 사용합니다.",
  "settings.fonts.nicknameInvalid":
    "별칭에는 영문자, 숫자, 밑줄, 하이픈만 사용할 수 있습니다.",
  "settings.fonts.nicknameInUse": "해당 글꼴 별칭이 이미 사용 중입니다.",
  "settings.fonts.deleteConfirmTitle": '"{name}" 글꼴을 삭제하시겠습니까?',
  "settings.fonts.removeConfirmTitle": '"{name}" 글꼴을 제거하시겠습니까?',
  "settings.fonts.deleteConfirmBody": '"{path}" 파일이 휴지통으로 이동됩니다.',
  "settings.fonts.removeConfirmBody": "Langscape 설정에서 이 글꼴 항목을 제거합니다.",
  "settings.fonts.deletedNotice": '"{name}" 글꼴을 삭제했습니다.',
  "settings.fonts.removedNotice": '"{name}" 글꼴을 제거했습니다.',
  "settings.fonts.deleteFailedNotice": "글꼴을 삭제할 수 없습니다: {error}",
  "settings.lexurgy.heading": "Lexurgy",
  "settings.lexurgy.statusName": "Lexurgy 상태",
  "settings.lexurgy.openReleases": "공식 Lexurgy 릴리스 열기",
  "settings.lexurgy.testButton": "테스트",
  "settings.lexurgy.testSuccess": "Lexurgy가 정상 작동합니다 ({version}).",
  "settings.lexurgy.testFailed": "Lexurgy 테스트 실패: {error}",
  "settings.lexurgy.javaPathName": "Java 경로",
  "settings.lexurgy.javaPathDesc": "비워 두면 JAVA_HOME 또는 PATH의 java를 사용합니다.",
  "settings.lexurgy.lexurgyPathName": "Lexurgy 경로",
  "settings.lexurgy.lexurgyPathDesc": "설치 디렉터리, bin 스크립트 또는 .jar 파일입니다.",
  "settings.lexurgy.thirdPartyName": "서드파티 안내",
  "settings.lexurgy.thirdPartyDesc":
    "Lexurgy는 별도의 GPL-3.0 프로그램이며 Langscape에 포함되어 있지 않습니다.",
  "settings.lexurgy.desktopOnly":
    "Lexurgy와 음운 변화 레시피는 데스크톱에서만 사용할 수 있습니다.",
  "settings.lexurgy.getJava": "Java 받기",

  // Fonts
  "fonts.picker.title": "사용자 지정 글꼴 텍스트 삽입",
  "fonts.picker.desc":
    "보관함에서 글꼴을 선택하세요. 삽입된 마크업은 실시간 미리보기, 읽기 보기 및 내보낸 HTML에서 작동합니다.",
  "fonts.picker.filterPlaceholder": "글꼴 필터링…",
  "fonts.picker.noMatches": "검색어와 일치하는 글꼴이 없습니다.",
  "fonts.picker.empty":
    "아직 글꼴을 찾지 못했습니다. 보관함의 아무 곳에나 .ttf/.otf/.woff/.woff2 파일을 넣으세요.",
  "fonts.picker.vaultFont": "보관함 글꼴",
  "fonts.picker.webFont": "웹 글꼴",
  "fonts.render.editPlaceholderTitle": "{name} 텍스트 편집",
  "fonts.render.typeToPreview": "입력하여 미리보기…",
  "fonts.manager.fileNotFound": "사용자 지정 글꼴 파일을 찾을 수 없습니다: {path}",
  "fonts.manager.couldNotRead": "{path} 파일을 읽을 수 없습니다: {error}",
  "fonts.manager.sourceUnreadable": "글꼴 소스를 읽을 수 없습니다.",
  "fonts.manager.unknownError": "알 수 없는 글꼴 오류",

  // Path picker
  "pathPicker.noMatches": "일치하는 항목 없음",
  "pathPicker.create": "“{path}” 만들기",

  // Syntax trees
  "tree.addChildNode": "자식 노드 추가",
  "tree.addSubtext": "보조 텍스트 추가",
  "tree.editSubtext": "보조 텍스트 편집",
  "tree.addNodeSubtextAria": "노드 보조 텍스트 추가",
  "tree.editNodeSubtextAria": "노드 보조 텍스트 편집",
  "tree.subtextPlaceholder": "자질",
  "tree.deleteNode": "노드 삭제",
  "tree.deleteTree": "구문 트리 삭제",
  "tree.alignLeft": "트리 왼쪽 정렬",
  "tree.alignCenter": "트리 가운데 정렬",
  "tree.confirmDeleteTitle": "하위 트리를 삭제하시겠습니까?",
  "tree.thisNode": "이 노드",
  "tree.confirmDeleteBodyOne": "“{label}” 및 하위 노드 1개를 삭제하시겠습니까?",
  "tree.confirmDeleteBodyMany": "“{label}” 및 하위 노드 {count}개를 삭제하시겠습니까?",
  "tree.drag.hint": "라벨 또는 옆 표시 위에 놓기",
  "tree.drag.child": "마지막 자식으로 추가",
  "tree.drag.before": "앞에 삽입",
  "tree.drag.after": "뒤에 삽입",

  // Tables
  "table.error.cursorNotInTable": "먼저 커서를 Markdown 표 안에 두세요.",
  "table.error.selectionOutsideTable": "선택 영역은 하나의 Markdown 표 안에 있어야 합니다.",
  "table.error.selectAtLeastTwo": "병합할 셀을 두 개 이상 선택하세요.",
  "table.error.notMerged": "병합되지 않은 셀입니다.",
  "table.error.noCellLeft": "왼쪽에 셀이 없습니다.",
  "table.error.noCellRight": "오른쪽에 셀이 없습니다.",
  "table.error.noCellUp": "위쪽에 셀이 없습니다.",
  "table.error.noCellDown": "아래쪽에 셀이 없습니다.",

  // Sound changes & test bench
  "soundchange.viewTitle": "음운 변화",
  "soundchange.notChecked": "확인되지 않음",
  "soundchange.resizerAria": "테스트 벤치 크기 조절",
  "soundchange.resizerTitle": "드래그하여 테스트 벤치 크기 조절 · 더블클릭하여 초기화",
  "soundchange.compiles": "컴파일됨",
  "soundchange.validLexurgy": "유효한 Lexurgy 문법",
  "soundchange.errorStatus": "오류",
  "soundchange.errorStatusLine": "오류 · {line}번째 줄",
  "soundchange.invalidFile": "잘못된 Lexurgy 파일",
  "soundchange.lineLabel": "{line}번째 줄",
  "soundchange.lineError": "{line}번째 줄: {message}",
  "soundchange.clickToJumpError": "클릭하여 오류 위치로 이동",
  "soundchange.testBench": "테스트 벤치",
  "soundchange.runAria": "테스트 단어에 음운 변화 적용",
  "soundchange.run": "실행",
  "soundchange.running": "실행 중…",
  "soundchange.docsAria": "Lexurgy 문서 열기",
  "soundchange.docs": "문서",
  "soundchange.openDocsFailed": "Lexurgy 문서 탭을 열 수 없습니다.",
  "soundchange.words": "단어",
  "soundchange.fromRule": "시작 규칙",
  "soundchange.allRules": "모든 규칙",
  "soundchange.stopBefore": "중지 기준 규칙",
  "soundchange.endOfFile": "파일 끝",
  "soundchange.traceAppliedRules": "적용된 규칙 추적",
  "soundchange.checkingLexurgy": "Lexurgy 확인 중…",
  "soundchange.lexurgyReady": "Lexurgy 준비됨",
  "soundchange.lexurgyReadyVersion": "Lexurgy 준비됨 · {version}",
  "soundchange.lexurgyNotFound": "Lexurgy를 찾을 수 없음",
  "soundchange.lexurgyUnavailable": "Lexurgy 사용 불가",
  "soundchange.enterWordError": "테스트할 단어를 하나 이상 입력하세요.",
  "soundchange.tooManyWordsError":
    "단어가 너무 많습니다 ({count}개). 테스트 벤치는 최대 {max}개까지 지원합니다.",
  "soundchange.emptyFileError": "음운 변화 파일이 비어 있습니다.",
  "soundchange.lexurgyRequired": "Lexurgy가 필요합니다",
  "soundchange.whatIsLexurgy": "Lexurgy란 무엇인가요?",
  "soundchange.tableInput": "입력",
  "soundchange.tableOutput": "출력",
  "soundchange.tableTrace": "추적",
  "soundchange.showTraceForAria": "{word} 추적 표시",
  "soundchange.noTraceCollected":
    "이번 실행에서는 추적이 수집되지 않았습니다. ‘적용된 규칙 추적’을 켜고 다시 실행하세요.",
  "soundchange.noRulesChanged": "선택한 단어를 변경한 규칙이 없습니다.",
  "soundchange.scrollTraceLeft": "추적 왼쪽으로 스크롤",
  "soundchange.scrollTraceRight": "추적 오른쪽으로 스크롤",
  "soundchange.traceTableAria": "추적 표입니다. 더 많은 단어를 보려면 가로로 스크롤하세요",
  "soundchange.traceTableTitle": "더 많은 단어를 보려면 가로로 스크롤하세요",
  "soundchange.tableIteration": "반복",

  // Lexurgy docs & environment
  "lexurgy.setupHint":
    "공식 Lexurgy CLI를 직접 다운로드하여 압축을 푼 다음, Langscape 설정에서 Lexurgy 경로를 지정하거나 lexurgy를 PATH에 추가하세요.",
  "lexurgy.docs.title": "Lexurgy 문서",
  "lexurgy.docs.contents": "목차",
  "lexurgy.docs.jumpToSection": "섹션으로 이동",
  "lexurgy.docs.viewOnline": "온라인에서 보기",
  "lexurgy.docs.loading": "Lexurgy 문서를 불러오는 중…",
  "lexurgy.docs.loadFailed":
    "Lexurgy 문서를 불러올 수 없습니다. 연결을 확인하고 다시 시도하거나 ‘온라인에서 보기’를 사용하세요.",
  "lexurgy.docs.inputWords": "입력 단어",
  "lexurgy.docs.examplesUnavailable": "이 탭에서는 예시를 사용할 수 없습니다. ",
  "lexurgy.docs.viewInteractiveOnline": "온라인에서 대화형 예시 보기",
  "lexurgy.docs.noArticle": "공식 매뉴얼에서 문서를 반환하지 않았습니다.",
  "lexurgy.error.desktopOnly": "Lexurgy는 데스크톱에서만 사용할 수 있습니다.",
  "lexurgy.error.javaNotFound":
    "Java를 찾을 수 없습니다. Lexurgy는 Java 17 이상을 권장합니다. JRE를 설치한 뒤 Langscape 설정에서 경로를 지정하거나 java를 PATH에 추가하세요.",
  "lexurgy.error.configuredPathUnusable": "설정된 Lexurgy 경로를 사용할 수 없습니다: {path}",
  "lexurgy.error.notFound":
    "Lexurgy를 찾을 수 없습니다. 공식 CLI를 별도로 다운로드하여 압축을 풀거나, Langscape 설정에서 기존 설치 경로를 지정하세요.",
  "lexurgy.error.notInstalled": "Lexurgy가 설치되어 있지 않습니다.",
  "lexurgy.error.notInstalledHint":
    "Lexurgy가 설치되어 있지 않습니다. 별도로 다운로드한 뒤 Langscape 설정에서 경로를 구성하세요.",
  "lexurgy.error.serverStopped": "Lexurgy 서버가 중지되었습니다.",
  "lexurgy.error.startTimeout":
    "Lexurgy가 {seconds}초 내에 시작되지 않았습니다. Langscape 설정에서 Java 및 Lexurgy 경로를 확인하세요.",
  "lexurgy.error.responseTimeout":
    "Lexurgy 응답이 {seconds}초를 초과했습니다. 프로세스가 재시작되었습니다.",
  "lexurgy.error.unexpectedApplyResponse":
    "Lexurgy가 적용 요청에 예기치 않은 응답을 반환했습니다.",
  "lexurgy.error.writeFailed": "Lexurgy에 쓸 수 없습니다: {error}",
  "lexurgy.error.exitedUnexpectedly":
    "Lexurgy 프로세스가 예기치 않게 종료되었습니다 ({reason}). Java와 Lexurgy가 올바르게 설치되었는지 확인하세요.",
  "lexurgy.error.unknownReason": "알 수 없음",
  "lexurgy.error.commandNotFound":
    '"{command}" 명령을 찾을 수 없습니다. Lexurgy를 설치하거나 설정에서 Java/Lexurgy 경로를 지정하세요.',
  "lexurgy.error.couldNotStart": "Lexurgy를 시작할 수 없습니다 ({command}): {error}",
  "lexurgy.error.unknownProtocolError": "알 수 없는 Lexurgy 오류",
  "lexurgy.install.onPath": "PATH의 Lexurgy ({path})",
  "lexurgy.install.existing": "기존 Lexurgy",
  "lexurgy.install.existingVersion": "기존 Lexurgy {version}",
  "lexurgy.install.jar": "Lexurgy jar ({path})",
  "lexurgy.install.executable": "Lexurgy 실행 파일 ({path})",

  // Recipes
  "recipe.title": "음운 변화 레시피",
  "recipe.subtitle":
    "단어 노트의 속성에 순서대로 정리된 음운 변화 집합을 적용합니다.",
  "recipe.settingsAria": "레시피 설정",
  "recipe.section.inputTitle": "입력",
  "recipe.section.inputHint":
    "폴더를 선택한 다음 노트 제목이나 텍스트 속성을 변환합니다.",
  "recipe.inputFolder": "입력 폴더",
  "recipe.chooseInputFolder": "입력 폴더 선택",
  "recipe.property": "속성",
  "recipe.section.changesTitle": "음운 변화",
  "recipe.section.changesHint":
    "파일은 위에서 아래 순서로 실행됩니다. 각 단계에서 개별 규칙을 건너뛸 수 있습니다.",
  "recipe.addSoundChangesButton": "음운 변화 추가…",
  "recipe.addSoundChangesTitle": "음운 변화 추가",
  "recipe.section.outputTitle": "출력",
  "recipe.section.outputHint":
    "일치하는 노트의 사본을 별도의 폴더에 씁니다. 실행할 때마다 파일 이름이 같은 출력 노트를 덮어씁니다.",
  "recipe.outputFolder": "출력 폴더",
  "recipe.chooseOutputFolder": "출력 폴더 선택",
  "recipe.runButton": "레시피 실행",
  "recipe.recovery.title": "이 레시피를 읽을 수 없습니다",
  "recipe.recovery.desc":
    "레시피 파일은 YAML이 아니라 JSON 형식을 사용합니다. 아래에서 소스를 수정하거나 내용을 비워 새로 시작하세요. 읽을 수 있는 소스를 적용하기 전까지는 저장되지 않습니다.",
  "recipe.recovery.sourceAria": "레시피 소스",
  "recipe.recovery.applySource": "소스 적용",
  "recipe.vaultRoot": "보관함 루트 (/)",
  "recipe.chooseFolder": "폴더 선택…",
  "recipe.folderAriaValue": "{label}: {path}",
  "recipe.searchFoldersOrNew": "폴더 검색 또는 새 경로 입력…",
  "recipe.searchFolders": "폴더 검색…",
  "recipe.searchLscFiles": ".lsc 파일 검색…",
  "recipe.choosePropertyOption": "제목 또는 속성 선택…",
  "recipe.noteTitleOption": "노트 제목 (파일 이름)",
  "recipe.hint.titleTarget": "내용은 그대로 두고 각 사본의 파일 이름만 변경합니다.",
  "recipe.hint.findingProperties": "텍스트 속성을 찾는 중…",
  "recipe.hint.propertyUnavailable": "“{property}” 속성은 이 폴더에서 사용할 수 없습니다.",
  "recipe.hint.noPropertiesFound":
    "이 폴더의 노트에서 비어 있지 않은 텍스트 속성을 찾을 수 없습니다.",
  "recipe.hint.chooseInputForProperties":
    "텍스트 속성을 보려면 입력 폴더를 선택하세요.",
  "recipe.hint.addLscToRun": "레시피를 실행하려면 .lsc 파일을 하나 이상 추가하세요.",
  "recipe.moveChangeUp": "{path} (단계 {step}) 위로 이동",
  "recipe.moveChangeDown": "{path} (단계 {step}) 아래로 이동",
  "recipe.removeChange": "{path} (단계 {step}) 제거",
  "recipe.rulesSkipped": " · {count}개 건너뜀",
  "recipe.readingRules": "규칙을 읽는 중…",
  "recipe.uncheckRuleHint": "이 단계에서 건너뛰려면 규칙의 선택을 해제하세요.",
  "recipe.noNamedRules": "이 파일에서 이름이 지정된 규칙을 찾을 수 없습니다.",
  "recipe.savedRulesMissing": "저장된 규칙을 더 이상 찾을 수 없습니다: {rules}.",
  "recipe.clearMissingRules": "누락된 규칙 지우기",
  "recipe.blocker.chooseInput": "입력 폴더를 선택하세요.",
  "recipe.blocker.findingProperties": "속성을 찾는 중…",
  "recipe.blocker.couldNotReadProperties":
    "입력 폴더에서 속성을 읽을 수 없습니다.",
  "recipe.blocker.chooseProperty": "노트 제목 또는 텍스트 속성을 선택하세요.",
  "recipe.blocker.addChange": "음운 변화 파일을 추가하세요.",
  "recipe.blocker.chooseOutput": "출력 폴더를 선택하세요.",
  "recipe.blocker.sameFolders":
    "입력 폴더와 다른 출력 폴더를 선택하세요.",
  "recipe.status.running": "레시피 실행 중…",
  "recipe.status.waiting": "이전 실행이 끝나기를 기다리는 중…",
  "recipe.status.ready": "실행 준비 완료.",
  "recipe.result.wroteOne": "노트 1개를 작성했습니다.",
  "recipe.result.wroteMany": "노트 {count}개를 작성했습니다.",
  "recipe.result.wroteOneWithSkipped": "노트 1개를 작성했습니다 · {skipped}개 건너뜀.",
  "recipe.result.wroteManyWithSkipped": "노트 {count}개를 작성했습니다 · {skipped}개 건너뜀.",
  "recipe.error.noLscFiles": "보관함에서 .lsc 파일을 찾을 수 없습니다.",
  "recipe.error.lscNotFound": "이 음운 변화 파일을 찾을 수 없습니다.",
  "recipe.error.chooseFolders":
    "레시피를 실행하기 전에 입력 폴더와 출력 폴더를 선택하세요.",
  "recipe.error.chooseProperty":
    "레시피를 실행하기 전에 노트 제목 또는 텍스트 프런트매터 속성을 선택하세요.",
  "recipe.error.addChange": "레시피를 실행하기 전에 음운 변화 파일을 추가하세요.",
  "recipe.error.differentFolders":
    "레시피의 입력 폴더와 출력 폴더는 서로 달라야 합니다.",
  "recipe.error.lscMissing": "음운 변화 파일(.lsc)을 찾을 수 없습니다.",
  "recipe.error.lexurgyResultCount":
    "Lexurgy가 {count}개의 입력 각각에 대해 텍스트 결과를 하나씩 반환하지 않았습니다.",
  "recipe.error.inputFolderMissing": '입력 폴더 "{path}" 경로가 존재하지 않습니다.',
  "recipe.error.invalidVaultPath": '잘못된 보관함 경로 "{path}"입니다.',
  "recipe.error.outputFolderOccupied": '출력 폴더 경로 "{path}" 위치가 이미 파일로 사용 중입니다.',
  "recipe.error.duplicateOutput": '둘 이상의 입력 노트가 같은 경로 "{path}" 파일을 생성하게 됩니다.',
  "recipe.error.outputNotOrdinaryFile":
    '출력 경로 "{path}" 항목이 일반 파일이 아니므로 레시피가 이를 덮어쓰지 않습니다.',
  "recipe.error.outputNotWritableNote":
    '출력 경로 "{path}" 파일이 이미 존재하지만 쓸 수 있는 Markdown 노트가 아닙니다.',
  "recipe.error.invalidTitleEmpty":
    "잘못된 노트 제목 {title}: 비어 있거나 공백만 포함되어 있습니다.",
  "recipe.error.invalidTitleDot":
    "잘못된 노트 제목 {title}: 점으로 시작하여 Obsidian에서 숨김 파일로 처리됩니다.",
  "recipe.error.invalidTitleIllegalChar":
    "잘못된 노트 제목 {title}: 파일 이름에 허용되지 않는 문자가 포함되어 있습니다.",
  "recipe.error.invalidTitleReserved":
    "잘못된 노트 제목 {title}: 예약된 장치 이름입니다.",
  "recipe.error.invalidTitleTooLong":
    "잘못된 노트 제목 {title}: 파일 이름이 255바이트를 초과합니다.",
  "recipe.error.yamlLocateFailed": "선택한 YAML 값의 위치를 찾을 수 없습니다.",
  "recipe.error.yamlAnchorReferenced":
    "선택한 YAML 값은 노트의 다른 곳에서 참조되는 앵커입니다.",
  "recipe.error.yamlReplaceFailed": "선택한 YAML 텍스트를 안전하게 바꿀 수 없습니다.",
  "recipe.error.folderIsLink":
    '폴더 "{path}" 경로는 링크입니다. 대신 원본 위치를 선택하세요.',
  "recipe.error.folderOccupied": '폴더 경로 "{path}" 위치가 이미 파일로 사용 중입니다.',
  "recipe.error.folderNestedVault":
    '폴더 "{path}" 경로는 다른 Obsidian 보관함에 속합니다.',
  "recipe.error.disabledRuleNotFound": '비활성화된 규칙 "{name}" 항목을 찾을 수 없습니다.',
  "recipe.error.ambiguousRuleBody":
    '{line}번째 줄의 "{name}" 규칙 본문을 식별할 수 없습니다.',
  "recipe.error.invalidJson": "잘못된 레시피 JSON: {error}",
  "recipe.error.expectedObject": "잘못된 레시피: JSON 객체여야 합니다.",
  "recipe.error.invalidTarget": '잘못된 레시피: target을 설정하는 경우 값은 "title"이어야 합니다.',
  "recipe.error.invalidFolders":
    '잘못된 레시피: inputFolder와 outputFolder는 경로(보관함 루트는 "/") 또는 null이어야 합니다.',
  "recipe.error.invalidProperty": "잘못된 레시피: property는 텍스트여야 합니다.",
  "recipe.error.invalidChanges": "잘못된 레시피: changes는 배열이어야 합니다.",
  "recipe.error.invalidChangeItem":
    "잘못된 레시피: 변경 {index}에는 파일 경로와 규칙 이름 배열인 disabledRules가 필요합니다.",

  // Starter vault / demo
  "demo.noticeDesktop":
    "Langscape 스타터 보관함을 만들었습니다. Demo.recipe 파일을 열고 ‘레시피 실행’을 누르세요.",
  "demo.noticeMobile":
    "Langscape 스타터 보관함을 만들었습니다. 글꼴과 구문 트리 데모 노트를 사용해 보세요.",
  "demo.tree.heading": "구문 트리",
  "demo.tree.intro": "구문 트리는 독립된 Markdown 한 줄에 작성합니다:",
  "demo.tree.desktopTip":
    "노드 라벨 안에서 글꼴이 렌더링됩니다. 노드에 마우스를 올리면 추가 및 삭제 버튼이 나타나고, 라벨을 클릭해 이름을 바꿀 수 있으며, 노드를 드래그해 하위 트리를 이동하고 오른쪽 상단 토글로 트리를 정렬할 수 있습니다.",
  "demo.tree.mobileTip":
    "노드 라벨 안에서 글꼴이 렌더링됩니다. 렌더링된 트리를 보려면 읽기 보기로 전환하세요.",
  "demo.font.heading": "사용자 지정 문자 체계",
  "demo.font.intro1":
    "Langscape는 보관함의 모든 `.ttf`, `.otf`, `.woff`, `.woff2` 파일을 로드하여 CSS 글꼴 패밀리를 부여합니다.",
  "demo.font.intro2": "실시간 미리보기나 읽기 보기에서 아래 인라인 문법을 사용하세요:",
  "demo.font.rendersAs":
    "`{Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}` 문법은 {Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}처럼 표시됩니다.",
  "demo.font.frontmatterIntro": "노트 전체에 글꼴을 지정하려면 프런트매터를 사용하세요:",
  "demo.font.commandTip":
    "**Langscape: {command}** 명령을 실행해 글꼴을 시각적으로 선택해 보세요.",
  "demo.readme.heading": "Langscape 데모",
  "demo.readme.intro":
    "이 폴더는 **Langscape: {command}** 명령으로 생성되었습니다.",
  "demo.readme.recipeItem":
    "- `Recipes/Demo.recipe` — `word` 속성에 Lexurgy 음운 변화를 적용합니다.",
  "demo.readme.protoItem":
    "- `Words/Proto` — `word:` 프런트매터가 포함된 조어 단어별 노트.",
  "demo.readme.changesItem": "- `Changes/Demo.lsc` — Lexurgy 음운 변화 규칙.",
  "demo.readme.fontFileItem":
    "- `Fonts/NotoSansGothic-Regular.ttf` — 글꼴 데모에서 사용하는 OFL 글꼴.",
  "demo.readme.fontDemoItem":
    "- `Notes/Font demo.md` — 인라인 `{nickname: text}` 예시.",
  "demo.readme.treeDemoItem":
    "- `Notes/Tree demo.md` — 노드 라벨에 글꼴이 적용된 구문 트리.",
  "demo.readme.runTip":
    "레시피를 열고 **{runButton}** 버튼을 누르세요. 사본이 `Words/Modern`에 생성되며 조어 노트는 그대로 유지됩니다.",
  "demo.readme.installTip":
    "공식 Lexurgy CLI를 별도로 설치한 뒤 PATH에 추가하거나 Langscape 설정에서 경로를 지정하세요.",
  "demo.proto.apaDesc": "데모 레시피에서 사용되는 재구된 조어형입니다.",
};
