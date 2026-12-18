import type { TranslationCatalog } from "../types";

export const pt: TranslationCatalog = {
  // Common
  "common.cancel": "Cancelar",
  "common.ok": "OK",
  "common.continue": "Continuar",
  "common.save": "Guardar",
  "common.delete": "Eliminar",
  "common.remove": "Remover",
  "common.insert": "Inserir",
  "common.search": "Pesquisar",
  "common.settings": "Definições",
  "common.advanced": "Avançadas",
  "common.retry": "Tentar novamente",
  "common.back": "Voltar",
  "common.checking": "A verificar…",
  "common.notFound": "não encontrado",

  // Commands
  "commands.insertFontSpan": "Inserir texto com tipo de letra personalizado",
  "commands.insertSyntaxTree": "Inserir árvore sintática",
  "commands.mergeTableCells": "Unir células da tabela",
  "commands.splitTableCell": "Dividir célula unida da tabela",
  "commands.rescanFonts": "Reanalisar tipos de letra do cofre",
  "commands.createStarterVault": "Criar cofre inicial",
  "commands.openSettings": "Abrir definições",
  "commands.createSoundChangeFile": "Criar ficheiro de mudanças sonoras",
  "commands.createRecipe": "Criar receita",

  // Context menus
  "menus.syntaxTree": "Árvore sintática",
  "menus.newLexurgyFile": "Novo ficheiro Lexurgy",
  "menus.newRecipe": "Nova receita",
  "menus.mergeCells": "Unir células",
  "menus.splitCells": "Dividir células",

  // Notices & desktop defaults
  "notices.openMarkdownForFont":
    "Abra uma nota Markdown para inserir texto com tipo de letra personalizado.",
  "notices.noFontsLoaded":
    "Nenhum tipo de letra carregado. Largue um ficheiro de tipo de letra em qualquer lugar do cofre.",
  "notices.openMarkdownForTree":
    "Abra uma nota Markdown para inserir uma árvore sintática.",
  "notices.loadedFontsOne": "O Langscape carregou 1 tipo de letra.",
  "notices.loadedFontsMany": "O Langscape carregou {count} tipos de letra.",
  "notices.createStarterVaultFailed": "Não foi possível criar o cofre inicial: {error}",
  "notices.createFileFailed": "Não foi possível criar o ficheiro .{extension}: {error}",
  "desktop.defaultSoundChangeFileName": "Mudanças sonoras",
  "desktop.defaultRecipeFileName": "Receita",

  // Settings
  "settings.fonts.heading": "Tipos de letra",
  "settings.fonts.vaultFontsName": "Tipos de letra do cofre",
  "settings.fonts.vaultFontsDesc":
    "Os tipos de letra são detetados em todo o cofre. Defina uma alcunha curta para usar {nickname: text} nas notas.",
  "settings.fonts.rescan": "Reanalisar",
  "settings.fonts.discoveredName": "Tipos de letra encontrados",
  "settings.fonts.loadedOne": "1 tipo de letra carregado.",
  "settings.fonts.loadedMany": "{count} tipos de letra carregados.",
  "settings.fonts.empty":
    "Nenhum tipo de letra encontrado. Largue um ficheiro .ttf/.otf/.woff/.woff2 em qualquer lugar do cofre e prima Reanalisar.",
  "settings.fonts.sourceVault": "cofre",
  "settings.fonts.sourceWeb": "web",
  "settings.fonts.loadError": "Não foi possível carregar o tipo de letra: {error}",
  "settings.fonts.setNicknameAria": "Definir alcunha do tipo de letra",
  "settings.fonts.moreOptionsAria": "Mais opções para {name}",
  "settings.fonts.disableHeaderBold": "Desativar negrito em cabeçalhos",
  "settings.fonts.deleteFontAria": "Eliminar tipo de letra",
  "settings.fonts.removeFontAria": "Remover tipo de letra",
  "settings.fonts.nicknameModalTitle": "Alcunha do tipo de letra",
  "settings.fonts.nicknameModalDesc":
    "Um código curto para {nickname: text}. Utilize letras, números, sublinhados ou hífenes; deixe em branco para usar o nome do tipo de letra.",
  "settings.fonts.nicknameInvalid":
    "As alcunhas só podem conter letras, números, sublinhados e hífenes.",
  "settings.fonts.nicknameInUse": "Essa alcunha de tipo de letra já está a ser utilizada.",
  "settings.fonts.deleteConfirmTitle": 'Eliminar "{name}"?',
  "settings.fonts.removeConfirmTitle": 'Remover "{name}"?',
  "settings.fonts.deleteConfirmBody": 'Isto move "{path}" para o lixo.',
  "settings.fonts.removeConfirmBody":
    "Isto remove a entrada do tipo de letra das definições do Langscape.",
  "settings.fonts.deletedNotice": '"{name}" eliminado.',
  "settings.fonts.removedNotice": '"{name}" removido.',
  "settings.fonts.deleteFailedNotice": "Não foi possível eliminar o tipo de letra: {error}",
  "settings.lexurgy.heading": "Lexurgy",
  "settings.lexurgy.statusName": "Estado do Lexurgy",
  "settings.lexurgy.openReleases": "Abrir versões oficiais do Lexurgy",
  "settings.lexurgy.testButton": "Testar",
  "settings.lexurgy.testSuccess": "O Lexurgy está a funcionar ({version}).",
  "settings.lexurgy.testFailed": "Falha no teste do Lexurgy: {error}",
  "settings.lexurgy.javaPathName": "Caminho do Java",
  "settings.lexurgy.javaPathDesc": "Em branco utiliza JAVA_HOME ou java no PATH.",
  "settings.lexurgy.lexurgyPathName": "Caminho do Lexurgy",
  "settings.lexurgy.lexurgyPathDesc": "Diretório de instalação, script bin ou .jar.",
  "settings.lexurgy.thirdPartyName": "Aviso de terceiros",
  "settings.lexurgy.thirdPartyDesc":
    "O Lexurgy é um programa GPL-3.0 separado e não está incluído no Langscape.",
  "settings.lexurgy.desktopOnly":
    "O Lexurgy e as receitas de mudanças sonoras estão disponíveis apenas no computador.",
  "settings.lexurgy.getJava": "Obter Java",

  // Fonts
  "fonts.picker.title": "Inserir texto com tipo de letra personalizado",
  "fonts.picker.desc":
    "Escolha um tipo de letra do seu cofre. A marcação inserida funciona na Pré-visualização em direto, na Vista de leitura e em HTML exportado.",
  "fonts.picker.filterPlaceholder": "Filtrar tipos de letra…",
  "fonts.picker.noMatches": "Nenhum tipo de letra corresponde a essa pesquisa.",
  "fonts.picker.empty":
    "Ainda não foi encontrado nenhum tipo de letra. Largue um ficheiro .ttf/.otf/.woff/.woff2 em qualquer lugar do cofre.",
  "fonts.picker.vaultFont": "tipo de letra do cofre",
  "fonts.picker.webFont": "tipo de letra web",
  "fonts.render.editPlaceholderTitle": "Editar texto de {name}",
  "fonts.render.typeToPreview": "Escreva para pré-visualizar…",
  "fonts.manager.fileNotFound":
    "Ficheiro de tipo de letra personalizado não encontrado: {path}",
  "fonts.manager.couldNotRead": "Não foi possível ler {path}: {error}",
  "fonts.manager.sourceUnreadable": "Não foi possível ler a origem do tipo de letra.",
  "fonts.manager.unknownError": "Erro desconhecido no tipo de letra",

  // Path picker
  "pathPicker.noMatches": "Sem correspondências",
  "pathPicker.create": "Criar “{path}”",

  // Syntax trees
  "tree.addChildNode": "Adicionar nó filho",
  "tree.addSubtext": "Adicionar subtexto",
  "tree.editSubtext": "Editar subtexto",
  "tree.addNodeSubtextAria": "Adicionar subtexto ao nó",
  "tree.editNodeSubtextAria": "Editar subtexto do nó",
  "tree.subtextPlaceholder": "traço",
  "tree.deleteNode": "Eliminar nó",
  "tree.deleteTree": "Eliminar árvore",
  "tree.alignLeft": "Alinhar árvore à esquerda",
  "tree.alignCenter": "Centrar árvore",
  "tree.confirmDeleteTitle": "Eliminar subárvore?",
  "tree.thisNode": "este nó",
  "tree.confirmDeleteBodyOne": "Eliminar “{label}” e o respetivo descendente?",
  "tree.confirmDeleteBodyMany": "Eliminar “{label}” e os respetivos {count} descendentes?",
  "tree.drag.hint": "Largue sobre uma etiqueta ou marca lateral",
  "tree.drag.child": "Adicionar como último filho",
  "tree.drag.before": "Inserir antes",
  "tree.drag.after": "Inserir depois",

  // Tables
  "table.error.cursorNotInTable": "Coloque primeiro o cursor numa tabela Markdown.",
  "table.error.selectionOutsideTable":
    "A seleção tem de permanecer dentro de uma única tabela Markdown.",
  "table.error.selectAtLeastTwo": "Selecione pelo menos duas células para unir.",
  "table.error.notMerged": "Esta célula não está unida.",
  "table.error.noCellLeft": "Não existe nenhuma célula à esquerda.",
  "table.error.noCellRight": "Não existe nenhuma célula à direita.",
  "table.error.noCellUp": "Não existe nenhuma célula acima.",
  "table.error.noCellDown": "Não existe nenhuma célula abaixo.",

  // Sound changes & test bench
  "soundchange.viewTitle": "Mudanças sonoras",
  "soundchange.notChecked": "Não verificado",
  "soundchange.resizerAria": "Redimensionar a bancada de testes",
  "soundchange.resizerTitle":
    "Arraste para redimensionar a bancada de testes · faça duplo clique para repor",
  "soundchange.compiles": "Compila",
  "soundchange.validLexurgy": "Lexurgy válido",
  "soundchange.errorStatus": "Erro",
  "soundchange.errorStatusLine": "Erro · linha {line}",
  "soundchange.invalidFile": "Ficheiro Lexurgy inválido",
  "soundchange.lineLabel": "Linha {line}",
  "soundchange.lineError": "Linha {line}: {message}",
  "soundchange.clickToJumpError": "Clique para ir para o erro",
  "soundchange.testBench": "Bancada de testes",
  "soundchange.runAria": "Aplicar mudanças sonoras às palavras de teste",
  "soundchange.run": "Executar",
  "soundchange.running": "A executar…",
  "soundchange.docsAria": "Abrir documentação do Lexurgy",
  "soundchange.docs": "Docs",
  "soundchange.openDocsFailed":
    "Não foi possível abrir o separador Documentação do Lexurgy.",
  "soundchange.words": "Palavras",
  "soundchange.fromRule": "A partir da regra",
  "soundchange.allRules": "Todas as regras",
  "soundchange.stopBefore": "Parar antes de",
  "soundchange.endOfFile": "Fim do ficheiro",
  "soundchange.traceAppliedRules": "Rastrear regras aplicadas",
  "soundchange.checkingLexurgy": "A verificar o Lexurgy…",
  "soundchange.lexurgyReady": "Lexurgy pronto",
  "soundchange.lexurgyReadyVersion": "Lexurgy pronto · {version}",
  "soundchange.lexurgyNotFound": "Lexurgy não encontrado",
  "soundchange.lexurgyUnavailable": "Lexurgy indisponível",
  "soundchange.enterWordError": "Introduza pelo menos uma palavra para testar.",
  "soundchange.tooManyWordsError":
    "Demasiadas palavras ({count}); a bancada de testes está limitada a {max}.",
  "soundchange.emptyFileError": "O ficheiro de mudanças sonoras está vazio.",
  "soundchange.lexurgyRequired": "O Lexurgy é necessário",
  "soundchange.whatIsLexurgy": "O que é o Lexurgy?",
  "soundchange.tableInput": "Entrada",
  "soundchange.tableOutput": "Saída",
  "soundchange.tableTrace": "Rastreio",
  "soundchange.showTraceForAria": "Mostrar rastreio para {word}",
  "soundchange.noTraceCollected":
    "Não foi recolhido nenhum rastreio nesta execução. Execute novamente com “Rastrear regras aplicadas” ativado.",
  "soundchange.noRulesChanged": "Nenhuma regra alterou as palavras selecionadas.",
  "soundchange.scrollTraceLeft": "Deslocar rastreio para a esquerda",
  "soundchange.scrollTraceRight": "Deslocar rastreio para a direita",
  "soundchange.traceTableAria":
    "Tabela de rastreio; desloque lateralmente para ver mais palavras",
  "soundchange.traceTableTitle": "Desloque lateralmente para ver mais palavras",
  "soundchange.tableIteration": "Iteração",

  // Lexurgy docs & environment
  "lexurgy.setupHint":
    "Transfira e extraia manualmente a CLI oficial do Lexurgy e, em seguida, defina o caminho do Lexurgy nas definições do Langscape ou adicione lexurgy ao PATH.",
  "lexurgy.docs.title": "Documentação do Lexurgy",
  "lexurgy.docs.contents": "Índice",
  "lexurgy.docs.jumpToSection": "Ir para a secção",
  "lexurgy.docs.viewOnline": "Ver online",
  "lexurgy.docs.loading": "A carregar a documentação do Lexurgy…",
  "lexurgy.docs.loadFailed":
    "Não foi possível carregar a documentação do Lexurgy. Verifique a ligação, tente novamente ou utilize Ver online.",
  "lexurgy.docs.inputWords": "Palavras de entrada",
  "lexurgy.docs.examplesUnavailable":
    "Os exemplos não estão disponíveis neste separador. ",
  "lexurgy.docs.viewInteractiveOnline": "Ver os exemplos interativos online",
  "lexurgy.docs.noArticle": "O manual oficial não devolveu nenhum artigo.",
  "lexurgy.error.desktopOnly": "O Lexurgy está disponível apenas no computador.",
  "lexurgy.error.javaNotFound":
    "Java não encontrado. O Lexurgy recomenda Java 17 ou mais recente. Instale um JRE e defina o respetivo caminho nas definições do Langscape (ou adicione java ao PATH).",
  "lexurgy.error.configuredPathUnusable":
    "Não foi possível utilizar o caminho configurado do Lexurgy: {path}",
  "lexurgy.error.notFound":
    "Lexurgy não encontrado. Transfira e extraia separadamente a CLI oficial ou indique ao Langscape uma instalação existente nas definições.",
  "lexurgy.error.notInstalled": "O Lexurgy não está instalado.",
  "lexurgy.error.notInstalledHint":
    "O Lexurgy não está instalado. Transfira-o separadamente e configure o respetivo caminho nas definições do Langscape.",
  "lexurgy.error.serverStopped": "O servidor do Lexurgy foi parado.",
  "lexurgy.error.startTimeout":
    "O Lexurgy não iniciou em {seconds} segundos. Verifique os caminhos do Java e do Lexurgy nas definições do Langscape.",
  "lexurgy.error.responseTimeout":
    "O Lexurgy demorou mais de {seconds} segundos a responder. O processo foi reiniciado.",
  "lexurgy.error.unexpectedApplyResponse":
    "O Lexurgy devolveu uma resposta inesperada a um pedido de aplicação.",
  "lexurgy.error.writeFailed": "Não foi possível escrever para o Lexurgy: {error}",
  "lexurgy.error.exitedUnexpectedly":
    "O processo do Lexurgy terminou inesperadamente ({reason}). Verifique se o Java e o Lexurgy estão instalados corretamente.",
  "lexurgy.error.unknownReason": "desconhecido",
  "lexurgy.error.commandNotFound":
    'Não foi possível encontrar "{command}". Instale o Lexurgy ou defina os caminhos do Java/Lexurgy nas definições.',
  "lexurgy.error.couldNotStart": "Não foi possível iniciar o Lexurgy ({command}): {error}",
  "lexurgy.error.unknownProtocolError": "Erro desconhecido do Lexurgy",
  "lexurgy.install.onPath": "Lexurgy no PATH ({path})",
  "lexurgy.install.existing": "Lexurgy existente",
  "lexurgy.install.existingVersion": "Lexurgy existente {version}",
  "lexurgy.install.jar": "Ficheiro .jar do Lexurgy ({path})",
  "lexurgy.install.executable": "Executável do Lexurgy ({path})",

  // Recipes
  "recipe.title": "Receita de mudanças sonoras",
  "recipe.subtitle":
    "Aplique um conjunto ordenado de mudanças sonoras a uma propriedade nas suas notas de palavras.",
  "recipe.settingsAria": "Definições da receita",
  "recipe.section.inputTitle": "Entrada",
  "recipe.section.inputHint":
    "Escolha uma pasta e transforme os títulos das notas ou uma propriedade de texto.",
  "recipe.inputFolder": "Pasta de entrada",
  "recipe.chooseInputFolder": "Escolher pasta de entrada",
  "recipe.property": "Propriedade",
  "recipe.section.changesTitle": "Mudanças sonoras",
  "recipe.section.changesHint":
    "Os ficheiros são executados de cima para baixo. Cada passo pode ignorar regras individuais.",
  "recipe.addSoundChangesButton": "Adicionar mudanças sonoras…",
  "recipe.addSoundChangesTitle": "Adicionar mudanças sonoras",
  "recipe.section.outputTitle": "Saída",
  "recipe.section.outputHint":
    "Grava cópias das notas correspondentes numa pasta separada. Cada execução substitui as notas de saída com os mesmos nomes de ficheiro.",
  "recipe.outputFolder": "Pasta de saída",
  "recipe.chooseOutputFolder": "Escolher pasta de saída",
  "recipe.runButton": "Executar receita",
  "recipe.recovery.title": "Não foi possível ler esta receita",
  "recipe.recovery.desc":
    "Os ficheiros de receita utilizam JSON e não YAML. Corrija o código-fonte abaixo ou limpe-o para recomeçar. Nada é guardado até aplicar um código-fonte legível.",
  "recipe.recovery.sourceAria": "Código-fonte da receita",
  "recipe.recovery.applySource": "Aplicar código-fonte",
  "recipe.vaultRoot": "Raiz do cofre (/)",
  "recipe.chooseFolder": "Escolher pasta…",
  "recipe.folderAriaValue": "{label}: {path}",
  "recipe.searchFoldersOrNew": "Pesquisar pastas ou introduzir um novo caminho…",
  "recipe.searchFolders": "Pesquisar pastas…",
  "recipe.searchLscFiles": "Pesquisar ficheiros .lsc…",
  "recipe.choosePropertyOption": "Escolher título ou propriedade…",
  "recipe.noteTitleOption": "Título da nota (nome do ficheiro)",
  "recipe.hint.titleTarget":
    "Altera o nome do ficheiro de cada cópia, e não o seu conteúdo.",
  "recipe.hint.findingProperties": "A procurar propriedades de texto…",
  "recipe.hint.propertyUnavailable": "“{property}” não está disponível nesta pasta.",
  "recipe.hint.noPropertiesFound":
    "Não foram encontradas propriedades de texto preenchidas nas notas desta pasta.",
  "recipe.hint.chooseInputForProperties":
    "Escolha uma pasta de entrada para ver as respetivas propriedades de texto.",
  "recipe.hint.addLscToRun":
    "Adicione pelo menos um ficheiro .lsc para executar a receita.",
  "recipe.moveChangeUp": "Mover {path} (passo {step}) para cima",
  "recipe.moveChangeDown": "Mover {path} (passo {step}) para baixo",
  "recipe.removeChange": "Remover {path} (passo {step})",
  "recipe.rulesSkipped": " · {count} ignoradas",
  "recipe.readingRules": "A ler regras…",
  "recipe.uncheckRuleHint": "Desmarque uma regra para a ignorar neste passo.",
  "recipe.noNamedRules": "Não foram encontradas regras com nome neste ficheiro.",
  "recipe.savedRulesMissing": "Regras guardadas que já não existem: {rules}.",
  "recipe.clearMissingRules": "Limpar regras em falta",
  "recipe.blocker.chooseInput": "Escolha uma pasta de entrada.",
  "recipe.blocker.findingProperties": "A procurar propriedades…",
  "recipe.blocker.couldNotReadProperties":
    "Não foi possível ler as propriedades da pasta de entrada.",
  "recipe.blocker.chooseProperty":
    "Escolha o título da nota ou uma propriedade de texto.",
  "recipe.blocker.addChange": "Adicione um ficheiro de mudanças sonoras.",
  "recipe.blocker.chooseOutput": "Escolha uma pasta de saída.",
  "recipe.blocker.sameFolders":
    "Escolha uma pasta de saída diferente da pasta de entrada.",
  "recipe.status.running": "A executar a receita…",
  "recipe.status.waiting": "A aguardar pela execução anterior…",
  "recipe.status.ready": "Pronta para executar.",
  "recipe.result.wroteOne": "1 nota gravada.",
  "recipe.result.wroteMany": "{count} notas gravadas.",
  "recipe.result.wroteOneWithSkipped": "1 nota gravada · {skipped} ignoradas.",
  "recipe.result.wroteManyWithSkipped": "{count} notas gravadas · {skipped} ignoradas.",
  "recipe.error.noLscFiles": "Não foram encontrados ficheiros .lsc no cofre.",
  "recipe.error.lscNotFound":
    "Não foi possível encontrar este ficheiro de mudanças sonoras.",
  "recipe.error.chooseFolders":
    "Escolha uma pasta de entrada e uma pasta de saída antes de executar a receita.",
  "recipe.error.chooseProperty":
    "Escolha o título da nota ou uma propriedade de texto no frontmatter antes de executar a receita.",
  "recipe.error.addChange":
    "Adicione um ficheiro de mudanças sonoras antes de executar a receita.",
  "recipe.error.differentFolders":
    "As pastas de entrada e de saída da receita têm de ser diferentes.",
  "recipe.error.lscMissing": "Ficheiro de mudanças sonoras (.lsc) não encontrado.",
  "recipe.error.lexurgyResultCount":
    "O Lexurgy não devolveu um resultado de texto para cada uma das {count} entradas.",
  "recipe.error.inputFolderMissing": 'A pasta de entrada "{path}" não existe.',
  "recipe.error.invalidVaultPath": 'Caminho do cofre inválido "{path}".',
  "recipe.error.outputFolderOccupied":
    'O caminho da pasta de saída "{path}" está ocupado por um ficheiro.',
  "recipe.error.duplicateOutput": 'Mais do que uma nota de entrada criaria "{path}".',
  "recipe.error.outputNotOrdinaryFile":
    'O caminho de saída "{path}" não é um ficheiro normal; a receita não o irá substituir.',
  "recipe.error.outputNotWritableNote":
    'O caminho de saída "{path}" já existe, mas não é uma nota Markdown gravável.',
  "recipe.error.invalidTitleEmpty":
    "Título de nota inválido {title}: está vazio ou contém apenas espaços em branco.",
  "recipe.error.invalidTitleDot":
    "Título de nota inválido {title}: começa com um ponto, que o Obsidian trata como oculto.",
  "recipe.error.invalidTitleIllegalChar":
    "Título de nota inválido {title}: contém um caráter não permitido em nomes de ficheiro.",
  "recipe.error.invalidTitleReserved":
    "Título de nota inválido {title}: é um nome de dispositivo reservado.",
  "recipe.error.invalidTitleTooLong":
    "Título de nota inválido {title}: o nome do ficheiro excede 255 bytes.",
  "recipe.error.yamlLocateFailed": "Não foi possível localizar o valor YAML selecionado.",
  "recipe.error.yamlAnchorReferenced":
    "O valor YAML selecionado é uma âncora utilizada noutra parte da nota.",
  "recipe.error.yamlReplaceFailed":
    "Não foi possível substituir em segurança o texto YAML selecionado.",
  "recipe.error.folderIsLink":
    'A pasta "{path}" é uma ligação. Escolha antes a localização original.',
  "recipe.error.folderOccupied":
    'O caminho da pasta "{path}" está ocupado por um ficheiro.',
  "recipe.error.folderNestedVault":
    'A pasta "{path}" pertence a outro cofre do Obsidian.',
  "recipe.error.disabledRuleNotFound": 'A regra desativada "{name}" não foi encontrada.',
  "recipe.error.ambiguousRuleBody":
    'Não é possível identificar o corpo da regra "{name}" na linha {line}.',
  "recipe.error.invalidJson": "JSON da receita inválido: {error}",
  "recipe.error.expectedObject": "Receita inválida: era esperado um objeto JSON.",
  "recipe.error.invalidTarget":
    'Receita inválida: se definido, target tem de ser "title".',
  "recipe.error.invalidFolders":
    'Receita inválida: inputFolder e outputFolder têm de ser caminhos ("/" para a raiz do cofre) ou null.',
  "recipe.error.invalidProperty": "Receita inválida: property tem de ser texto.",
  "recipe.error.invalidChanges": "Receita inválida: changes tem de ser um array.",
  "recipe.error.invalidChangeItem":
    "Receita inválida: a mudança {index} precisa de um caminho de ficheiro e de um array disabledRules de nomes de regras.",

  // Starter vault / demo
  "demo.noticeDesktop":
    "Cofre inicial do Langscape criado. Abra Demo.recipe e prima Executar receita.",
  "demo.noticeMobile":
    "Cofre inicial do Langscape criado. Experimente as notas de demonstração de tipos de letra e árvores sintáticas.",
  "demo.tree.heading": "Árvores sintáticas",
  "demo.tree.intro": "Uma árvore ocupa a sua própria linha Markdown:",
  "demo.tree.desktopTip":
    "Os tipos de letra são renderizados dentro das etiquetas dos nós. Passe o cursor sobre um nó para ver os controlos de adicionar e eliminar, clique numa etiqueta para lhe mudar o nome, arraste um nó para mover a respetiva subárvore e utilize o interruptor no canto superior direito para alinhar a árvore.",
  "demo.tree.mobileTip":
    "Os tipos de letra são renderizados dentro das etiquetas dos nós. Mude para a Vista de leitura para ver a árvore renderizada.",
  "demo.font.heading": "Sistemas de escrita personalizados",
  "demo.font.intro1":
    "O Langscape carrega qualquer ficheiro `.ttf`, `.otf`, `.woff` ou `.woff2` no cofre e atribui-lhe uma família CSS.",
  "demo.font.intro2":
    "Utilize a sintaxe em linha abaixo na Pré-visualização em direto ou na Vista de leitura:",
  "demo.font.rendersAs":
    "`{Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}` é apresentado como {Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}.",
  "demo.font.frontmatterIntro":
    "Para definir um tipo de letra para uma nota inteira, utilize o frontmatter:",
  "demo.font.commandTip":
    "Experimente o comando **Langscape: {command}** para escolher um tipo de letra visualmente.",
  "demo.readme.heading": "Demonstração do Langscape",
  "demo.readme.intro":
    "Esta pasta foi criada pelo comando **Langscape: {command}**.",
  "demo.readme.recipeItem":
    "- `Recipes/Demo.recipe` — aplica mudanças do Lexurgy à propriedade `word`.",
  "demo.readme.protoItem":
    "- `Words/Proto` — uma nota por proto-palavra, com frontmatter `word:`.",
  "demo.readme.changesItem": "- `Changes/Demo.lsc` — mudanças sonoras do Lexurgy.",
  "demo.readme.fontFileItem":
    "- `Fonts/NotoSansGothic-Regular.ttf` — um tipo de letra OFL utilizado na demonstração de tipos de letra.",
  "demo.readme.fontDemoItem":
    "- `Notes/Font demo.md` — exemplos em linha de `{nickname: text}`.",
  "demo.readme.treeDemoItem":
    "- `Notes/Tree demo.md` — uma árvore sintática com um tipo de letra dentro da etiqueta de um nó.",
  "demo.readme.runTip":
    "Abra a receita e prima **{runButton}**. As cópias aparecem em `Words/Modern`; as notas proto permanecem intactas.",
  "demo.readme.installTip":
    "Instale separadamente a CLI oficial do Lexurgy e, em seguida, adicione-a ao PATH ou configure-a nas definições do Langscape.",
  "demo.proto.apaDesc": "Uma protoforma reconstruída utilizada pela receita de demonstração.",
};
