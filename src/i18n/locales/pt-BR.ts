import type { TranslationCatalog } from "../types";

export const ptBR: TranslationCatalog = {
  // Common
  "common.cancel": "Cancelar",
  "common.ok": "OK",
  "common.continue": "Continuar",
  "common.save": "Salvar",
  "common.delete": "Excluir",
  "common.remove": "Remover",
  "common.insert": "Inserir",
  "common.search": "Pesquisar",
  "common.settings": "Configurações",
  "common.advanced": "Avançado",
  "common.retry": "Tentar novamente",
  "common.back": "Voltar",
  "common.checking": "Verificando…",
  "common.notFound": "não encontrado",

  // Commands
  "commands.insertFontSpan": "Inserir texto com fonte personalizada",
  "commands.insertSyntaxTree": "Inserir árvore sintática",
  "commands.mergeTableCells": "Mesclar células da tabela",
  "commands.splitTableCell": "Dividir célula mesclada da tabela",
  "commands.rescanFonts": "Reescanear fontes do cofre",
  "commands.createStarterVault": "Criar cofre inicial",
  "commands.openSettings": "Abrir configurações",
  "commands.createSoundChangeFile": "Criar arquivo de mudanças sonoras",
  "commands.createRecipe": "Criar receita",

  // Context menus
  "menus.syntaxTree": "Árvore sintática",
  "menus.newLexurgyFile": "Novo arquivo Lexurgy",
  "menus.newRecipe": "Nova receita",
  "menus.mergeCells": "Mesclar células",
  "menus.splitCells": "Dividir células",

  // Notices & desktop defaults
  "notices.openMarkdownForFont":
    "Abra uma nota Markdown para inserir texto com fonte personalizada.",
  "notices.noFontsLoaded":
    "Nenhuma fonte carregada. Solte um arquivo de fonte em qualquer lugar do cofre.",
  "notices.openMarkdownForTree":
    "Abra uma nota Markdown para inserir uma árvore sintática.",
  "notices.loadedFontsOne": "O Langscape carregou 1 fonte.",
  "notices.loadedFontsMany": "O Langscape carregou {count} fontes.",
  "notices.createStarterVaultFailed": "Não foi possível criar o cofre inicial: {error}",
  "notices.createFileFailed": "Não foi possível criar o arquivo .{extension}: {error}",
  "desktop.defaultSoundChangeFileName": "Mudanças sonoras",
  "desktop.defaultRecipeFileName": "Receita",

  // Settings
  "settings.fonts.heading": "Fontes",
  "settings.fonts.vaultFontsName": "Fontes do cofre",
  "settings.fonts.vaultFontsDesc":
    "As fontes são detectadas em qualquer lugar do cofre. Defina um apelido curto para usar {nickname: text} nas notas.",
  "settings.fonts.rescan": "Reescanear",
  "settings.fonts.discoveredName": "Fontes encontradas",
  "settings.fonts.loadedOne": "1 fonte carregada.",
  "settings.fonts.loadedMany": "{count} fontes carregadas.",
  "settings.fonts.empty":
    "Nenhuma fonte encontrada. Solte um arquivo .ttf/.otf/.woff/.woff2 em qualquer lugar do cofre e pressione Reescanear.",
  "settings.fonts.sourceVault": "cofre",
  "settings.fonts.sourceWeb": "web",
  "settings.fonts.loadError": "Não foi possível carregar a fonte: {error}",
  "settings.fonts.setNicknameAria": "Definir apelido da fonte",
  "settings.fonts.moreOptionsAria": "Mais opções para {name}",
  "settings.fonts.disableHeaderBold": "Desativar negrito em cabeçalhos",
  "settings.fonts.deleteFontAria": "Excluir fonte",
  "settings.fonts.removeFontAria": "Remover fonte",
  "settings.fonts.nicknameModalTitle": "Apelido da fonte",
  "settings.fonts.nicknameModalDesc":
    "Um código curto para {nickname: text}. Use letras, números, sublinhados ou hífens; deixe em branco para usar o nome da fonte.",
  "settings.fonts.nicknameInvalid":
    "Os apelidos podem conter apenas letras, números, sublinhados e hífens.",
  "settings.fonts.nicknameInUse": "Esse apelido de fonte já está em uso.",
  "settings.fonts.deleteConfirmTitle": 'Excluir "{name}"?',
  "settings.fonts.removeConfirmTitle": 'Remover "{name}"?',
  "settings.fonts.deleteConfirmBody": 'Isso move "{path}" para a lixeira.',
  "settings.fonts.removeConfirmBody":
    "Isso remove a entrada da fonte das configurações do Langscape.",
  "settings.fonts.deletedNotice": '"{name}" excluída.',
  "settings.fonts.removedNotice": '"{name}" removida.',
  "settings.fonts.deleteFailedNotice": "Não foi possível excluir a fonte: {error}",
  "settings.lexurgy.heading": "Lexurgy",
  "settings.lexurgy.statusName": "Status do Lexurgy",
  "settings.lexurgy.openReleases": "Abrir versões oficiais do Lexurgy",
  "settings.lexurgy.testButton": "Testar",
  "settings.lexurgy.testSuccess": "Lexurgy funcionando ({version}).",
  "settings.lexurgy.testFailed": "Falha no teste do Lexurgy: {error}",
  "settings.lexurgy.javaPathName": "Caminho do Java",
  "settings.lexurgy.javaPathDesc": "Em branco usa JAVA_HOME ou java no PATH.",
  "settings.lexurgy.lexurgyPathName": "Caminho do Lexurgy",
  "settings.lexurgy.lexurgyPathDesc": "Diretório de instalação, script bin ou .jar.",
  "settings.lexurgy.thirdPartyName": "Aviso de terceiros",
  "settings.lexurgy.thirdPartyDesc":
    "O Lexurgy é um programa GPL-3.0 separado e não é empacotado com o Langscape.",
  "settings.lexurgy.desktopOnly":
    "O Lexurgy e as receitas de mudanças sonoras estão disponíveis apenas no desktop.",
  "settings.lexurgy.getJava": "Obter Java",

  // Fonts
  "fonts.picker.title": "Inserir texto com fonte personalizada",
  "fonts.picker.desc":
    "Escolha uma fonte do seu cofre. A marcação inserida funciona na Visualização ao vivo, no Modo de leitura e em HTML exportado.",
  "fonts.picker.filterPlaceholder": "Filtrar fontes…",
  "fonts.picker.noMatches": "Nenhuma fonte corresponde a essa pesquisa.",
  "fonts.picker.empty":
    "Nenhuma fonte encontrada ainda. Solte um arquivo .ttf/.otf/.woff/.woff2 em qualquer lugar do cofre.",
  "fonts.picker.vaultFont": "fonte do cofre",
  "fonts.picker.webFont": "fonte web",
  "fonts.render.editPlaceholderTitle": "Editar texto de {name}",
  "fonts.render.typeToPreview": "Digite para pré-visualizar…",
  "fonts.manager.fileNotFound": "Arquivo de fonte personalizada não encontrado: {path}",
  "fonts.manager.couldNotRead": "Não foi possível ler {path}: {error}",
  "fonts.manager.sourceUnreadable": "Não foi possível ler a origem da fonte.",
  "fonts.manager.unknownError": "Erro de fonte desconhecido",

  // Path picker
  "pathPicker.noMatches": "Nenhuma correspondência",
  "pathPicker.create": "Criar “{path}”",

  // Syntax trees
  "tree.addChildNode": "Adicionar nó filho",
  "tree.addSubtext": "Adicionar subtexto",
  "tree.editSubtext": "Editar subtexto",
  "tree.addNodeSubtextAria": "Adicionar subtexto ao nó",
  "tree.editNodeSubtextAria": "Editar subtexto do nó",
  "tree.subtextPlaceholder": "traço",
  "tree.deleteNode": "Excluir nó",
  "tree.deleteTree": "Excluir árvore",
  "tree.alignLeft": "Alinhar árvore à esquerda",
  "tree.alignCenter": "Centralizar árvore",
  "tree.confirmDeleteTitle": "Excluir subárvore?",
  "tree.thisNode": "este nó",
  "tree.confirmDeleteBodyOne": "Excluir “{label}” e seu descendente?",
  "tree.confirmDeleteBodyMany": "Excluir “{label}” e seus {count} descendentes?",
  "tree.drag.hint": "Solte em um rótulo ou em uma marca lateral",
  "tree.drag.child": "Adicionar como último filho",
  "tree.drag.before": "Inserir antes",
  "tree.drag.after": "Inserir depois",

  // Tables
  "table.error.cursorNotInTable": "Coloque o cursor em uma tabela Markdown primeiro.",
  "table.error.selectionOutsideTable":
    "A seleção deve permanecer dentro de uma única tabela Markdown.",
  "table.error.selectAtLeastTwo": "Selecione pelo menos duas células para mesclar.",
  "table.error.notMerged": "Esta célula não está mesclada.",
  "table.error.noCellLeft": "Não há nenhuma célula à esquerda.",
  "table.error.noCellRight": "Não há nenhuma célula à direita.",
  "table.error.noCellUp": "Não há nenhuma célula acima.",
  "table.error.noCellDown": "Não há nenhuma célula abaixo.",

  // Sound changes & test bench
  "soundchange.viewTitle": "Mudanças sonoras",
  "soundchange.notChecked": "Não verificado",
  "soundchange.resizerAria": "Redimensionar a bancada de testes",
  "soundchange.resizerTitle":
    "Arraste para redimensionar a bancada de testes · clique duas vezes para redefinir",
  "soundchange.compiles": "Compila",
  "soundchange.validLexurgy": "Lexurgy válido",
  "soundchange.errorStatus": "Erro",
  "soundchange.errorStatusLine": "Erro · linha {line}",
  "soundchange.invalidFile": "Arquivo Lexurgy inválido",
  "soundchange.lineLabel": "Linha {line}",
  "soundchange.lineError": "Linha {line}: {message}",
  "soundchange.clickToJumpError": "Clique para ir até o erro",
  "soundchange.testBench": "Bancada de testes",
  "soundchange.runAria": "Aplicar mudanças sonoras às palavras de teste",
  "soundchange.run": "Executar",
  "soundchange.running": "Executando…",
  "soundchange.docsAria": "Abrir documentação do Lexurgy",
  "soundchange.docs": "Docs",
  "soundchange.openDocsFailed":
    "Não foi possível abrir a aba de Documentação do Lexurgy.",
  "soundchange.words": "Palavras",
  "soundchange.fromRule": "A partir da regra",
  "soundchange.allRules": "Todas as regras",
  "soundchange.stopBefore": "Parar antes de",
  "soundchange.endOfFile": "Fim do arquivo",
  "soundchange.traceAppliedRules": "Rastrear regras aplicadas",
  "soundchange.checkingLexurgy": "Verificando o Lexurgy…",
  "soundchange.lexurgyReady": "Lexurgy pronto",
  "soundchange.lexurgyReadyVersion": "Lexurgy pronto · {version}",
  "soundchange.lexurgyNotFound": "Lexurgy não encontrado",
  "soundchange.lexurgyUnavailable": "Lexurgy indisponível",
  "soundchange.enterWordError": "Digite pelo menos uma palavra para testar.",
  "soundchange.tooManyWordsError":
    "Muitas palavras ({count}); a bancada de testes é limitada a {max}.",
  "soundchange.emptyFileError": "O arquivo de mudanças sonoras está vazio.",
  "soundchange.lexurgyRequired": "O Lexurgy é necessário",
  "soundchange.whatIsLexurgy": "O que é o Lexurgy?",
  "soundchange.tableInput": "Entrada",
  "soundchange.tableOutput": "Saída",
  "soundchange.tableTrace": "Rastreamento",
  "soundchange.showTraceForAria": "Mostrar rastreamento de {word}",
  "soundchange.noTraceCollected":
    "Nenhum rastreamento foi coletado nesta execução. Execute novamente com “Rastrear regras aplicadas” ativado.",
  "soundchange.noRulesChanged": "Nenhuma regra alterou as palavras selecionadas.",
  "soundchange.scrollTraceLeft": "Rolar rastreamento para a esquerda",
  "soundchange.scrollTraceRight": "Rolar rastreamento para a direita",
  "soundchange.traceTableAria":
    "Tabela de rastreamento; role lateralmente para ver mais palavras",
  "soundchange.traceTableTitle": "Role lateralmente para ver mais palavras",
  "soundchange.tableIteration": "Iteração",

  // Lexurgy docs & environment
  "lexurgy.setupHint":
    "Baixe e extraia você mesmo a CLI oficial do Lexurgy e, em seguida, defina o caminho do Lexurgy nas configurações do Langscape ou adicione lexurgy ao PATH.",
  "lexurgy.docs.title": "Documentação do Lexurgy",
  "lexurgy.docs.contents": "Sumário",
  "lexurgy.docs.jumpToSection": "Ir para a seção",
  "lexurgy.docs.viewOnline": "Ver online",
  "lexurgy.docs.loading": "Carregando documentação do Lexurgy…",
  "lexurgy.docs.loadFailed":
    "Não foi possível carregar a documentação do Lexurgy. Verifique sua conexão, tente novamente ou use Ver online.",
  "lexurgy.docs.inputWords": "Palavras de entrada",
  "lexurgy.docs.examplesUnavailable": "Os exemplos não estão disponíveis nesta aba. ",
  "lexurgy.docs.viewInteractiveOnline": "Ver os exemplos interativos online",
  "lexurgy.docs.noArticle": "O manual oficial não retornou nenhum artigo.",
  "lexurgy.error.desktopOnly": "O Lexurgy está disponível apenas no desktop.",
  "lexurgy.error.javaNotFound":
    "Java não encontrado. O Lexurgy recomenda Java 17 ou superior. Instale um JRE e defina o caminho dele nas configurações do Langscape (ou adicione java ao PATH).",
  "lexurgy.error.configuredPathUnusable":
    "O caminho configurado do Lexurgy não pôde ser usado: {path}",
  "lexurgy.error.notFound":
    "Lexurgy não encontrado. Baixe e extraia a CLI oficial separadamente ou aponte o Langscape para uma instalação existente nas configurações.",
  "lexurgy.error.notInstalled": "O Lexurgy não está instalado.",
  "lexurgy.error.notInstalledHint":
    "O Lexurgy não está instalado. Baixe-o separadamente e configure o caminho dele nas configurações do Langscape.",
  "lexurgy.error.serverStopped": "O servidor do Lexurgy foi interrompido.",
  "lexurgy.error.startTimeout":
    "O Lexurgy não iniciou em {seconds} segundos. Verifique os caminhos do Java e do Lexurgy nas configurações do Langscape.",
  "lexurgy.error.responseTimeout":
    "O Lexurgy levou mais de {seconds} segundos para responder. O processo foi reiniciado.",
  "lexurgy.error.unexpectedApplyResponse":
    "O Lexurgy retornou uma resposta inesperada para uma solicitação de aplicação.",
  "lexurgy.error.writeFailed": "Não foi possível gravar para o Lexurgy: {error}",
  "lexurgy.error.exitedUnexpectedly":
    "O processo do Lexurgy foi encerrado inesperadamente ({reason}). Verifique se o Java e o Lexurgy estão instalados corretamente.",
  "lexurgy.error.unknownReason": "desconhecido",
  "lexurgy.error.commandNotFound":
    'Não foi possível encontrar "{command}". Instale o Lexurgy ou defina os caminhos do Java/Lexurgy nas configurações.',
  "lexurgy.error.couldNotStart": "Não foi possível iniciar o Lexurgy ({command}): {error}",
  "lexurgy.error.unknownProtocolError": "Erro desconhecido do Lexurgy",
  "lexurgy.install.onPath": "Lexurgy no PATH ({path})",
  "lexurgy.install.existing": "Lexurgy existente",
  "lexurgy.install.existingVersion": "Lexurgy existente {version}",
  "lexurgy.install.jar": "Arquivo .jar do Lexurgy ({path})",
  "lexurgy.install.executable": "Executável do Lexurgy ({path})",

  // Recipes
  "recipe.title": "Receita de mudanças sonoras",
  "recipe.subtitle":
    "Aplique uma sequência ordenada de mudanças sonoras a uma propriedade nas suas notas de palavras.",
  "recipe.settingsAria": "Configurações da receita",
  "recipe.section.inputTitle": "Entrada",
  "recipe.section.inputHint":
    "Escolha uma pasta e transforme os títulos das notas ou uma propriedade de texto.",
  "recipe.inputFolder": "Pasta de entrada",
  "recipe.chooseInputFolder": "Escolher pasta de entrada",
  "recipe.property": "Propriedade",
  "recipe.section.changesTitle": "Mudanças sonoras",
  "recipe.section.changesHint":
    "Os arquivos são executados de cima para baixo. Cada etapa pode ignorar regras individuais.",
  "recipe.addSoundChangesButton": "Adicionar mudanças sonoras…",
  "recipe.addSoundChangesTitle": "Adicionar mudanças sonoras",
  "recipe.section.outputTitle": "Saída",
  "recipe.section.outputHint":
    "Grava cópias das notas correspondentes em uma pasta separada. Cada execução substitui as notas de saída com os mesmos nomes de arquivo.",
  "recipe.outputFolder": "Pasta de saída",
  "recipe.chooseOutputFolder": "Escolher pasta de saída",
  "recipe.runButton": "Executar receita",
  "recipe.recovery.title": "Não foi possível ler esta receita",
  "recipe.recovery.desc":
    "Arquivos de receita usam JSON, não YAML. Corrija o código-fonte abaixo ou limpe-o para recomeçar. Nada é salvo até que você aplique um código-fonte legível.",
  "recipe.recovery.sourceAria": "Código-fonte da receita",
  "recipe.recovery.applySource": "Aplicar código-fonte",
  "recipe.vaultRoot": "Raiz do cofre (/)",
  "recipe.chooseFolder": "Escolher pasta…",
  "recipe.folderAriaValue": "{label}: {path}",
  "recipe.searchFoldersOrNew": "Pesquisar pastas ou digitar um novo caminho…",
  "recipe.searchFolders": "Pesquisar pastas…",
  "recipe.searchLscFiles": "Pesquisar arquivos .lsc…",
  "recipe.choosePropertyOption": "Escolher título ou propriedade…",
  "recipe.noteTitleOption": "Título da nota (nome do arquivo)",
  "recipe.hint.titleTarget":
    "Altera o nome do arquivo de cada cópia, não o seu conteúdo.",
  "recipe.hint.findingProperties": "Procurando propriedades de texto…",
  "recipe.hint.propertyUnavailable": "“{property}” não está disponível nesta pasta.",
  "recipe.hint.noPropertiesFound":
    "Nenhuma propriedade de texto preenchida foi encontrada nas notas desta pasta.",
  "recipe.hint.chooseInputForProperties":
    "Escolha uma pasta de entrada para ver suas propriedades de texto.",
  "recipe.hint.addLscToRun": "Adicione pelo menos um arquivo .lsc para executar a receita.",
  "recipe.moveChangeUp": "Mover {path} (etapa {step}) para cima",
  "recipe.moveChangeDown": "Mover {path} (etapa {step}) para baixo",
  "recipe.removeChange": "Remover {path} (etapa {step})",
  "recipe.rulesSkipped": " · {count} ignoradas",
  "recipe.readingRules": "Lendo regras…",
  "recipe.uncheckRuleHint": "Desmarque uma regra para ignorá-la nesta etapa.",
  "recipe.noNamedRules": "Nenhuma regra nomeada foi encontrada neste arquivo.",
  "recipe.savedRulesMissing": "Regras salvas não mais encontradas: {rules}.",
  "recipe.clearMissingRules": "Limpar regras ausentes",
  "recipe.blocker.chooseInput": "Escolha uma pasta de entrada.",
  "recipe.blocker.findingProperties": "Procurando propriedades…",
  "recipe.blocker.couldNotReadProperties":
    "Não foi possível ler as propriedades da pasta de entrada.",
  "recipe.blocker.chooseProperty":
    "Escolha o título da nota ou uma propriedade de texto.",
  "recipe.blocker.addChange": "Adicione um arquivo de mudanças sonoras.",
  "recipe.blocker.chooseOutput": "Escolha uma pasta de saída.",
  "recipe.blocker.sameFolders":
    "Escolha uma pasta de saída diferente da pasta de entrada.",
  "recipe.status.running": "Executando receita…",
  "recipe.status.waiting": "Aguardando a execução anterior…",
  "recipe.status.ready": "Pronta para executar.",
  "recipe.result.wroteOne": "1 nota gravada.",
  "recipe.result.wroteMany": "{count} notas gravadas.",
  "recipe.result.wroteOneWithSkipped": "1 nota gravada · {skipped} ignoradas.",
  "recipe.result.wroteManyWithSkipped": "{count} notas gravadas · {skipped} ignoradas.",
  "recipe.error.noLscFiles": "Nenhum arquivo .lsc encontrado no cofre.",
  "recipe.error.lscNotFound": "Não foi possível encontrar este arquivo de mudanças sonoras.",
  "recipe.error.chooseFolders":
    "Escolha uma pasta de entrada e uma de saída antes de executar a receita.",
  "recipe.error.chooseProperty":
    "Escolha o título da nota ou uma propriedade de texto do frontmatter antes de executar a receita.",
  "recipe.error.addChange":
    "Adicione um arquivo de mudanças sonoras antes de executar a receita.",
  "recipe.error.differentFolders":
    "As pastas de entrada e de saída da receita devem ser diferentes.",
  "recipe.error.lscMissing": "Arquivo de mudanças sonoras (.lsc) não encontrado.",
  "recipe.error.lexurgyResultCount":
    "O Lexurgy não retornou um resultado de texto para cada uma das {count} entradas.",
  "recipe.error.inputFolderMissing": 'A pasta de entrada "{path}" não existe.',
  "recipe.error.invalidVaultPath": 'Caminho de cofre inválido "{path}".',
  "recipe.error.outputFolderOccupied":
    'O caminho da pasta de saída "{path}" está ocupado por um arquivo.',
  "recipe.error.duplicateOutput": 'Mais de uma nota de entrada criaria "{path}".',
  "recipe.error.outputNotOrdinaryFile":
    'O caminho de saída "{path}" não é um arquivo comum; a receita não o substituirá.',
  "recipe.error.outputNotWritableNote":
    'O caminho de saída "{path}" já existe, mas não é uma nota Markdown gravável.',
  "recipe.error.invalidTitleEmpty":
    "Título de nota inválido {title}: está vazio ou contém apenas espaços em branco.",
  "recipe.error.invalidTitleDot":
    "Título de nota inválido {title}: começa com um ponto, que o Obsidian trata como oculto.",
  "recipe.error.invalidTitleIllegalChar":
    "Título de nota inválido {title}: contém um caractere não permitido em nomes de arquivo.",
  "recipe.error.invalidTitleReserved":
    "Título de nota inválido {title}: é um nome de dispositivo reservado.",
  "recipe.error.invalidTitleTooLong":
    "Título de nota inválido {title}: o nome do arquivo excede 255 bytes.",
  "recipe.error.yamlLocateFailed": "Não foi possível localizar o valor YAML selecionado.",
  "recipe.error.yamlAnchorReferenced":
    "O valor YAML selecionado é uma âncora usada em outra parte da nota.",
  "recipe.error.yamlReplaceFailed":
    "Não foi possível substituir com segurança o texto YAML selecionado.",
  "recipe.error.folderIsLink":
    'A pasta "{path}" é um link. Escolha o local original em vez disso.',
  "recipe.error.folderOccupied":
    'O caminho da pasta "{path}" está ocupado por um arquivo.',
  "recipe.error.folderNestedVault":
    'A pasta "{path}" pertence a outro cofre do Obsidian.',
  "recipe.error.disabledRuleNotFound": 'A regra desativada "{name}" não foi encontrada.',
  "recipe.error.ambiguousRuleBody":
    'Não é possível identificar o corpo da regra "{name}" na linha {line}.',
  "recipe.error.invalidJson": "JSON da receita inválido: {error}",
  "recipe.error.expectedObject": "Receita inválida: era esperado um objeto JSON.",
  "recipe.error.invalidTarget":
    'Receita inválida: target deve ser "title" se estiver definido.',
  "recipe.error.invalidFolders":
    'Receita inválida: inputFolder e outputFolder devem ser caminhos ("/" para a raiz do cofre) ou null.',
  "recipe.error.invalidProperty": "Receita inválida: property deve ser texto.",
  "recipe.error.invalidChanges": "Receita inválida: changes deve ser um array.",
  "recipe.error.invalidChangeItem":
    "Receita inválida: a mudança {index} precisa de um caminho de arquivo e um array disabledRules de nomes de regras.",

  // Starter vault / demo
  "demo.noticeDesktop":
    "Cofre inicial do Langscape criado. Abra Demo.recipe e clique em Executar receita.",
  "demo.noticeMobile":
    "Cofre inicial do Langscape criado. Experimente as notas de demonstração de fontes e árvores sintáticas.",
  "demo.tree.heading": "Árvores sintáticas",
  "demo.tree.intro": "Uma árvore ocupa sua própria linha Markdown:",
  "demo.tree.desktopTip":
    "As fontes são renderizadas dentro dos rótulos dos nós. Passe o mouse sobre um nó para ver os controles de adicionar e excluir, clique em um rótulo para renomeá-lo, arraste um nó para mover sua subárvore e use o botão de alternância no canto superior direito para alinhar a árvore.",
  "demo.tree.mobileTip":
    "As fontes são renderizadas dentro dos rótulos dos nós. Mude para o Modo de leitura para ver a árvore renderizada.",
  "demo.font.heading": "Sistemas de escrita personalizados",
  "demo.font.intro1":
    "O Langscape carrega qualquer arquivo `.ttf`, `.otf`, `.woff` ou `.woff2` no cofre e atribui a ele uma família CSS.",
  "demo.font.intro2":
    "Use a sintaxe em linha abaixo na Visualização ao vivo ou no Modo de leitura:",
  "demo.font.rendersAs":
    "`{Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}` é exibido como {Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}.",
  "demo.font.frontmatterIntro":
    "Para definir uma fonte para toda uma nota, use o frontmatter:",
  "demo.font.commandTip":
    "Experimente o comando **Langscape: {command}** para escolher uma fonte visualmente.",
  "demo.readme.heading": "Demonstração do Langscape",
  "demo.readme.intro":
    "Esta pasta foi criada pelo comando **Langscape: {command}**.",
  "demo.readme.recipeItem":
    "- `Recipes/Demo.recipe` — aplica mudanças do Lexurgy à propriedade `word`.",
  "demo.readme.protoItem":
    "- `Words/Proto` — uma nota por proto-palavra, com frontmatter `word:`.",
  "demo.readme.changesItem": "- `Changes/Demo.lsc` — mudanças sonoras do Lexurgy.",
  "demo.readme.fontFileItem":
    "- `Fonts/NotoSansGothic-Regular.ttf` — uma fonte OFL usada pela demonstração de fontes.",
  "demo.readme.fontDemoItem":
    "- `Notes/Font demo.md` — exemplos em linha de `{nickname: text}`.",
  "demo.readme.treeDemoItem":
    "- `Notes/Tree demo.md` — uma árvore sintática com uma fonte dentro do rótulo de um nó.",
  "demo.readme.runTip":
    "Abra a receita e clique em **{runButton}**. As cópias aparecem em `Words/Modern`; as notas proto permanecem intactas.",
  "demo.readme.installTip":
    "Instale a CLI oficial do Lexurgy separadamente e adicione-a ao PATH ou configure-a nas configurações do Langscape.",
  "demo.proto.apaDesc": "Uma protoforma reconstruída usada pela receita de demonstração.",
};
