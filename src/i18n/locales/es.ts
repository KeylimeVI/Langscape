import type { TranslationCatalog } from "../types";

export const es: TranslationCatalog = {
  // Common
  "common.cancel": "Cancelar",
  "common.ok": "Aceptar",
  "common.continue": "Continuar",
  "common.save": "Guardar",
  "common.delete": "Eliminar",
  "common.remove": "Quitar",
  "common.insert": "Insertar",
  "common.search": "Buscar",
  "common.settings": "Ajustes",
  "common.advanced": "Avanzado",
  "common.retry": "Reintentar",
  "common.back": "Atrás",
  "common.checking": "Comprobando…",
  "common.notFound": "no encontrado",

  // Commands
  "commands.insertFontSpan": "Insertar texto con fuente personalizada",
  "commands.insertSyntaxTree": "Insertar árbol sintáctico",
  "commands.mergeTableCells": "Combinar celdas de tabla",
  "commands.splitTableCell": "Dividir celda de tabla combinada",
  "commands.rescanFonts": "Volver a escanear fuentes de la bóveda",
  "commands.createStarterVault": "Crear bóveda inicial",
  "commands.openSettings": "Abrir ajustes",
  "commands.createSoundChangeFile": "Crear archivo de cambios fonéticos",
  "commands.createRecipe": "Crear receta",

  // Context menus
  "menus.syntaxTree": "Árbol sintáctico",
  "menus.newLexurgyFile": "Nuevo archivo de Lexurgy",
  "menus.newRecipe": "Nueva receta",
  "menus.mergeCells": "Combinar celdas",
  "menus.splitCells": "Dividir celdas",

  // Notices & desktop defaults
  "notices.openMarkdownForFont":
    "Abre una nota Markdown para insertar texto con fuente personalizada.",
  "notices.noFontsLoaded":
    "No hay fuentes cargadas. Suelta un archivo de fuente en cualquier lugar de la bóveda.",
  "notices.openMarkdownForTree": "Abre una nota Markdown para insertar un árbol sintáctico.",
  "notices.loadedFontsOne": "Langscape cargó 1 fuente.",
  "notices.loadedFontsMany": "Langscape cargó {count} fuentes.",
  "notices.createStarterVaultFailed": "No se pudo crear la bóveda inicial: {error}",
  "notices.createFileFailed": "No se pudo crear el archivo .{extension}: {error}",
  "desktop.defaultSoundChangeFileName": "Cambios fonéticos",
  "desktop.defaultRecipeFileName": "Receta",

  // Settings
  "settings.fonts.heading": "Fuentes",
  "settings.fonts.vaultFontsName": "Fuentes de la bóveda",
  "settings.fonts.vaultFontsDesc":
    "Las fuentes se detectan en cualquier lugar de la bóveda. Define un alias corto para usar {nickname: text} en las notas.",
  "settings.fonts.rescan": "Volver a escanear",
  "settings.fonts.discoveredName": "Fuentes detectadas",
  "settings.fonts.loadedOne": "1 fuente cargada.",
  "settings.fonts.loadedMany": "{count} fuentes cargadas.",
  "settings.fonts.empty":
    "No se encontraron fuentes. Suelta un archivo .ttf/.otf/.woff/.woff2 en cualquier lugar de la bóveda y pulsa Volver a escanear.",
  "settings.fonts.sourceVault": "bóveda",
  "settings.fonts.sourceWeb": "web",
  "settings.fonts.loadError": "No se pudo cargar la fuente: {error}",
  "settings.fonts.setNicknameAria": "Definir alias de la fuente",
  "settings.fonts.moreOptionsAria": "Más opciones para {name}",
  "settings.fonts.disableHeaderBold": "Desactivar negrita en encabezados",
  "settings.fonts.deleteFontAria": "Eliminar fuente",
  "settings.fonts.removeFontAria": "Quitar fuente",
  "settings.fonts.nicknameModalTitle": "Alias de la fuente",
  "settings.fonts.nicknameModalDesc":
    "Un código corto para {nickname: text}. Usa letras, números, guiones bajos o guiones; déjalo en blanco para usar el nombre de la fuente.",
  "settings.fonts.nicknameInvalid":
    "Los alias solo pueden contener letras, números, guiones bajos y guiones.",
  "settings.fonts.nicknameInUse": "Ese alias de fuente ya está en uso.",
  "settings.fonts.deleteConfirmTitle": '¿Eliminar "{name}"?',
  "settings.fonts.removeConfirmTitle": '¿Quitar "{name}"?',
  "settings.fonts.deleteConfirmBody": 'Esto mueve "{path}" a la papelera.',
  "settings.fonts.removeConfirmBody":
    "Esto quita la entrada de la fuente de los ajustes de Langscape.",
  "settings.fonts.deletedNotice": 'Se eliminó "{name}".',
  "settings.fonts.removedNotice": 'Se quitó "{name}".',
  "settings.fonts.deleteFailedNotice": "No se pudo eliminar la fuente: {error}",
  "settings.lexurgy.heading": "Lexurgy",
  "settings.lexurgy.statusName": "Estado de Lexurgy",
  "settings.lexurgy.openReleases": "Abrir versiones oficiales de Lexurgy",
  "settings.lexurgy.testButton": "Probar",
  "settings.lexurgy.testSuccess": "Lexurgy funciona ({version}).",
  "settings.lexurgy.testFailed": "Error al probar Lexurgy: {error}",
  "settings.lexurgy.javaPathName": "Ruta de Java",
  "settings.lexurgy.javaPathDesc": "Si se deja en blanco, se usa JAVA_HOME o java en PATH.",
  "settings.lexurgy.lexurgyPathName": "Ruta de Lexurgy",
  "settings.lexurgy.lexurgyPathDesc": "Directorio de instalación, script bin o .jar.",
  "settings.lexurgy.thirdPartyName": "Aviso de terceros",
  "settings.lexurgy.thirdPartyDesc":
    "Lexurgy es un programa independiente bajo licencia GPL-3.0 y no viene incluido con Langscape.",
  "settings.lexurgy.desktopOnly":
    "Lexurgy y las recetas de cambios fonéticos solo están disponibles en escritorio.",
  "settings.lexurgy.getJava": "Obtener Java",

  // Fonts
  "fonts.picker.title": "Insertar texto con fuente personalizada",
  "fonts.picker.desc":
    "Elige una fuente de tu bóveda. El marcado insertado funciona en Vista previa en vivo, Vista de lectura y HTML exportado.",
  "fonts.picker.filterPlaceholder": "Filtrar fuentes…",
  "fonts.picker.noMatches": "Ninguna fuente coincide con esa búsqueda.",
  "fonts.picker.empty":
    "Aún no se encontraron fuentes. Suelta un archivo .ttf/.otf/.woff/.woff2 en cualquier lugar de la bóveda.",
  "fonts.picker.vaultFont": "fuente de la bóveda",
  "fonts.picker.webFont": "fuente web",
  "fonts.render.editPlaceholderTitle": "Editar texto en {name}",
  "fonts.render.typeToPreview": "Escribe para previsualizar…",
  "fonts.manager.fileNotFound": "No se encontró el archivo de fuente personalizada: {path}",
  "fonts.manager.couldNotRead": "No se pudo leer {path}: {error}",
  "fonts.manager.sourceUnreadable": "No se pudo leer el origen de la fuente.",
  "fonts.manager.unknownError": "Error de fuente desconocido",

  // Path picker
  "pathPicker.noMatches": "Sin coincidencias",
  "pathPicker.create": "Crear “{path}”",

  // Syntax trees
  "tree.addChildNode": "Añadir nodo hijo",
  "tree.addSubtext": "Añadir subtexto",
  "tree.editSubtext": "Editar subtexto",
  "tree.addNodeSubtextAria": "Añadir subtexto al nodo",
  "tree.editNodeSubtextAria": "Editar subtexto del nodo",
  "tree.subtextPlaceholder": "rasgo",
  "tree.deleteNode": "Eliminar nodo",
  "tree.deleteTree": "Eliminar árbol",
  "tree.alignLeft": "Alinear árbol a la izquierda",
  "tree.alignCenter": "Centrar árbol",
  "tree.confirmDeleteTitle": "¿Eliminar subárbol?",
  "tree.thisNode": "este nodo",
  "tree.confirmDeleteBodyOne": "¿Eliminar “{label}” y su descendiente?",
  "tree.confirmDeleteBodyMany": "¿Eliminar “{label}” y sus {count} descendientes?",
  "tree.drag.hint": "Suelta sobre una etiqueta o una marca lateral",
  "tree.drag.child": "Añadir como último hijo",
  "tree.drag.before": "Insertar antes",
  "tree.drag.after": "Insertar después",

  // Tables
  "table.error.cursorNotInTable": "Coloca primero el cursor dentro de una tabla Markdown.",
  "table.error.selectionOutsideTable":
    "La selección debe permanecer dentro de una sola tabla Markdown.",
  "table.error.selectAtLeastTwo": "Selecciona al menos dos celdas para combinarlas.",
  "table.error.notMerged": "Esta celda no está combinada.",
  "table.error.noCellLeft": "No hay ninguna celda a la izquierda.",
  "table.error.noCellRight": "No hay ninguna celda a la derecha.",
  "table.error.noCellUp": "No hay ninguna celda arriba.",
  "table.error.noCellDown": "No hay ninguna celda abajo.",

  // Sound changes & test bench
  "soundchange.viewTitle": "Cambios fonéticos",
  "soundchange.notChecked": "Sin comprobar",
  "soundchange.resizerAria": "Redimensionar el banco de pruebas",
  "soundchange.resizerTitle":
    "Arrastra para redimensionar el banco de pruebas · doble clic para restablecer",
  "soundchange.compiles": "Compila",
  "soundchange.validLexurgy": "Lexurgy válido",
  "soundchange.errorStatus": "Error",
  "soundchange.errorStatusLine": "Error · línea {line}",
  "soundchange.invalidFile": "Archivo de Lexurgy no válido",
  "soundchange.lineLabel": "Línea {line}",
  "soundchange.lineError": "Línea {line}: {message}",
  "soundchange.clickToJumpError": "Haz clic para ir al error",
  "soundchange.testBench": "Banco de pruebas",
  "soundchange.runAria": "Aplicar cambios fonéticos a las palabras de prueba",
  "soundchange.run": "Ejecutar",
  "soundchange.running": "Ejecutando…",
  "soundchange.docsAria": "Abrir documentación de Lexurgy",
  "soundchange.docs": "Docs",
  "soundchange.openDocsFailed": "No se pudo abrir la pestaña de documentación de Lexurgy.",
  "soundchange.words": "Palabras",
  "soundchange.fromRule": "Desde la regla",
  "soundchange.allRules": "Todas las reglas",
  "soundchange.stopBefore": "Detener antes de",
  "soundchange.endOfFile": "Final del archivo",
  "soundchange.traceAppliedRules": "Rastrear reglas aplicadas",
  "soundchange.checkingLexurgy": "Comprobando Lexurgy…",
  "soundchange.lexurgyReady": "Lexurgy listo",
  "soundchange.lexurgyReadyVersion": "Lexurgy listo · {version}",
  "soundchange.lexurgyNotFound": "Lexurgy no encontrado",
  "soundchange.lexurgyUnavailable": "Lexurgy no disponible",
  "soundchange.enterWordError": "Introduce al menos una palabra para probar.",
  "soundchange.tooManyWordsError":
    "Demasiadas palabras ({count}); el banco de pruebas tiene un límite de {max}.",
  "soundchange.emptyFileError": "El archivo de cambios fonéticos está vacío.",
  "soundchange.lexurgyRequired": "Se requiere Lexurgy",
  "soundchange.whatIsLexurgy": "¿Qué es Lexurgy?",
  "soundchange.tableInput": "Entrada",
  "soundchange.tableOutput": "Salida",
  "soundchange.tableTrace": "Traza",
  "soundchange.showTraceForAria": "Mostrar traza para {word}",
  "soundchange.noTraceCollected":
    "No se recopiló ninguna traza en esta ejecución. Vuelve a ejecutar con “Rastrear reglas aplicadas” activado.",
  "soundchange.noRulesChanged": "Ninguna regla modificó las palabras seleccionadas.",
  "soundchange.scrollTraceLeft": "Desplazar traza a la izquierda",
  "soundchange.scrollTraceRight": "Desplazar traza a la derecha",
  "soundchange.traceTableAria":
    "Tabla de trazas; desplázate lateralmente para ver más palabras",
  "soundchange.traceTableTitle": "Desplázate lateralmente para ver más palabras",
  "soundchange.tableIteration": "Iteración",

  // Lexurgy docs & environment
  "lexurgy.setupHint":
    "Descarga y extrae por tu cuenta la CLI oficial de Lexurgy, luego configura la ruta de Lexurgy en los ajustes de Langscape o añade lexurgy a PATH.",
  "lexurgy.docs.title": "Documentación de Lexurgy",
  "lexurgy.docs.contents": "Contenido",
  "lexurgy.docs.jumpToSection": "Ir a la sección",
  "lexurgy.docs.viewOnline": "Ver en línea",
  "lexurgy.docs.loading": "Cargando documentación de Lexurgy…",
  "lexurgy.docs.loadFailed":
    "No se pudo cargar la documentación de Lexurgy. Comprueba tu conexión, vuelve a intentarlo o usa Ver en línea.",
  "lexurgy.docs.inputWords": "Palabras de entrada",
  "lexurgy.docs.examplesUnavailable": "Los ejemplos no están disponibles en esta pestaña. ",
  "lexurgy.docs.viewInteractiveOnline": "Ver los ejemplos interactivos en línea",
  "lexurgy.docs.noArticle": "El manual oficial no devolvió ningún artículo.",
  "lexurgy.error.desktopOnly": "Lexurgy solo está disponible en escritorio.",
  "lexurgy.error.javaNotFound":
    "No se encontró Java. Lexurgy recomienda Java 17 o superior. Instala un JRE y configura su ruta en los ajustes de Langscape (o añade java a PATH).",
  "lexurgy.error.configuredPathUnusable":
    "La ruta configurada de Lexurgy no se puede usar: {path}",
  "lexurgy.error.notFound":
    "No se encontró Lexurgy. Descarga y extrae la CLI oficial por separado o indica a Langscape una instalación existente en los ajustes.",
  "lexurgy.error.notInstalled": "Lexurgy no está instalado.",
  "lexurgy.error.notInstalledHint":
    "Lexurgy no está instalado. Descárgalo por separado y configura su ruta en los ajustes de Langscape.",
  "lexurgy.error.serverStopped": "El servidor de Lexurgy se detuvo.",
  "lexurgy.error.startTimeout":
    "Lexurgy no inició en {seconds} segundos. Comprueba las rutas de Java y Lexurgy en los ajustes de Langscape.",
  "lexurgy.error.responseTimeout":
    "Lexurgy tardó más de {seconds} segundos en responder. El proceso se ha reiniciado.",
  "lexurgy.error.unexpectedApplyResponse":
    "Lexurgy devolvió una respuesta inesperada a una solicitud de aplicación.",
  "lexurgy.error.writeFailed": "No se pudo escribir en Lexurgy: {error}",
  "lexurgy.error.exitedUnexpectedly":
    "El proceso de Lexurgy terminó de forma inesperada ({reason}). Comprueba que Java y Lexurgy estén instalados correctamente.",
  "lexurgy.error.unknownReason": "desconocido",
  "lexurgy.error.commandNotFound":
    'No se encontró "{command}". Instala Lexurgy o configura las rutas de Java/Lexurgy en los ajustes.',
  "lexurgy.error.couldNotStart": "No se pudo iniciar Lexurgy ({command}): {error}",
  "lexurgy.error.unknownProtocolError": "Error desconocido de Lexurgy",
  "lexurgy.install.onPath": "Lexurgy en PATH ({path})",
  "lexurgy.install.existing": "Lexurgy existente",
  "lexurgy.install.existingVersion": "Lexurgy existente {version}",
  "lexurgy.install.jar": "Archivo jar de Lexurgy ({path})",
  "lexurgy.install.executable": "Ejecutable de Lexurgy ({path})",

  // Recipes
  "recipe.title": "Receta de cambios fonéticos",
  "recipe.subtitle":
    "Aplica un conjunto ordenado de cambios fonéticos a una propiedad de tus notas de palabras.",
  "recipe.settingsAria": "Ajustes de la receta",
  "recipe.section.inputTitle": "Entrada",
  "recipe.section.inputHint":
    "Elige una carpeta y transforma los títulos de las notas o una propiedad de texto.",
  "recipe.inputFolder": "Carpeta de entrada",
  "recipe.chooseInputFolder": "Elegir carpeta de entrada",
  "recipe.property": "Propiedad",
  "recipe.section.changesTitle": "Cambios fonéticos",
  "recipe.section.changesHint":
    "Los archivos se ejecutan de arriba abajo. Cada paso puede omitir reglas individuales.",
  "recipe.addSoundChangesButton": "Añadir cambios fonéticos…",
  "recipe.addSoundChangesTitle": "Añadir cambios fonéticos",
  "recipe.section.outputTitle": "Salida",
  "recipe.section.outputHint":
    "Escribe copias de las notas coincidentes en una carpeta distinta. Cada ejecución reemplaza las notas de salida con el mismo nombre de archivo.",
  "recipe.outputFolder": "Carpeta de salida",
  "recipe.chooseOutputFolder": "Elegir carpeta de salida",
  "recipe.runButton": "Ejecutar receta",
  "recipe.recovery.title": "No se pudo leer esta receta",
  "recipe.recovery.desc":
    "Los archivos de receta usan JSON, no YAML. Corrige el código fuente abajo o bórralo para empezar de nuevo. No se guarda nada hasta que apliques un código fuente legible.",
  "recipe.recovery.sourceAria": "Código fuente de la receta",
  "recipe.recovery.applySource": "Aplicar código fuente",
  "recipe.vaultRoot": "Raíz de la bóveda (/)",
  "recipe.chooseFolder": "Elegir carpeta…",
  "recipe.folderAriaValue": "{label}: {path}",
  "recipe.searchFoldersOrNew": "Buscar carpetas o escribir una ruta nueva…",
  "recipe.searchFolders": "Buscar carpetas…",
  "recipe.searchLscFiles": "Buscar archivos .lsc…",
  "recipe.choosePropertyOption": "Elegir título o propiedad…",
  "recipe.noteTitleOption": "Título de la nota (nombre de archivo)",
  "recipe.hint.titleTarget": "Cambia el nombre de archivo de cada copia, no su contenido.",
  "recipe.hint.findingProperties": "Buscando propiedades de texto…",
  "recipe.hint.propertyUnavailable": "“{property}” no está disponible en esta carpeta.",
  "recipe.hint.noPropertiesFound":
    "No se encontraron propiedades de texto con contenido en las notas de esta carpeta.",
  "recipe.hint.chooseInputForProperties":
    "Elige una carpeta de entrada para ver sus propiedades de texto.",
  "recipe.hint.addLscToRun": "Añade al menos un archivo .lsc para ejecutar la receta.",
  "recipe.moveChangeUp": "Subir {path} (paso {step})",
  "recipe.moveChangeDown": "Bajar {path} (paso {step})",
  "recipe.removeChange": "Quitar {path} (paso {step})",
  "recipe.rulesSkipped": " · {count} omitidas",
  "recipe.readingRules": "Leyendo reglas…",
  "recipe.uncheckRuleHint": "Desmarca una regla para omitirla en este paso.",
  "recipe.noNamedRules": "No se encontraron reglas con nombre en este archivo.",
  "recipe.savedRulesMissing": "Ya no se encuentran las reglas guardadas: {rules}.",
  "recipe.clearMissingRules": "Limpiar reglas faltantes",
  "recipe.blocker.chooseInput": "Elige una carpeta de entrada.",
  "recipe.blocker.findingProperties": "Buscando propiedades…",
  "recipe.blocker.couldNotReadProperties":
    "No se pudieron leer las propiedades de la carpeta de entrada.",
  "recipe.blocker.chooseProperty": "Elige el título de la nota o una propiedad de texto.",
  "recipe.blocker.addChange": "Añade un archivo de cambios fonéticos.",
  "recipe.blocker.chooseOutput": "Elige una carpeta de salida.",
  "recipe.blocker.sameFolders":
    "Elige una carpeta de salida distinta a la carpeta de entrada.",
  "recipe.status.running": "Ejecutando receta…",
  "recipe.status.waiting": "Esperando a la ejecución anterior…",
  "recipe.status.ready": "Lista para ejecutar.",
  "recipe.result.wroteOne": "Se escribió 1 nota.",
  "recipe.result.wroteMany": "Se escribieron {count} notas.",
  "recipe.result.wroteOneWithSkipped": "Se escribió 1 nota · {skipped} omitidas.",
  "recipe.result.wroteManyWithSkipped": "Se escribieron {count} notas · {skipped} omitidas.",
  "recipe.error.noLscFiles": "No se encontraron archivos .lsc en la bóveda.",
  "recipe.error.lscNotFound": "No se pudo encontrar este archivo de cambios fonéticos.",
  "recipe.error.chooseFolders":
    "Elige una carpeta de entrada y una de salida antes de ejecutar la receta.",
  "recipe.error.chooseProperty":
    "Elige el título de la nota o una propiedad de texto del frontmatter antes de ejecutar la receta.",
  "recipe.error.addChange": "Añade un archivo de cambios fonéticos antes de ejecutar la receta.",
  "recipe.error.differentFolders":
    "Las carpetas de entrada y de salida de la receta deben ser distintas.",
  "recipe.error.lscMissing": "No se encontró el archivo de cambios fonéticos (.lsc).",
  "recipe.error.lexurgyResultCount":
    "Lexurgy no devolvió un resultado de texto para cada una de las {count} entradas.",
  "recipe.error.inputFolderMissing": 'La carpeta de entrada "{path}" no existe.',
  "recipe.error.invalidVaultPath": 'Ruta de bóveda no válida "{path}".',
  "recipe.error.outputFolderOccupied":
    'La ruta de la carpeta de salida "{path}" está ocupada por un archivo.',
  "recipe.error.duplicateOutput": 'Más de una nota de entrada crearía "{path}".',
  "recipe.error.outputNotOrdinaryFile":
    'La ruta de salida "{path}" no es un archivo común; la receta no la reemplazará.',
  "recipe.error.outputNotWritableNote":
    'La ruta de salida "{path}" ya existe, pero no es una nota Markdown modificable.',
  "recipe.error.invalidTitleEmpty":
    "Título de nota no válido {title}: está vacío o solo contiene espacios.",
  "recipe.error.invalidTitleDot":
    "Título de nota no válido {title}: empieza con un punto, lo que Obsidian trata como oculto.",
  "recipe.error.invalidTitleIllegalChar":
    "Título de nota no válido {title}: contiene un carácter no permitido en nombres de archivo.",
  "recipe.error.invalidTitleReserved":
    "Título de nota no válido {title}: es un nombre de dispositivo reservado.",
  "recipe.error.invalidTitleTooLong":
    "Título de nota no válido {title}: el nombre de archivo supera los 255 bytes.",
  "recipe.error.yamlLocateFailed": "No se pudo localizar el valor YAML seleccionado.",
  "recipe.error.yamlAnchorReferenced":
    "El valor YAML seleccionado es un ancla usada en otra parte de la nota.",
  "recipe.error.yamlReplaceFailed":
    "No se pudo reemplazar de forma segura el texto YAML seleccionado.",
  "recipe.error.folderIsLink":
    'La carpeta "{path}" es un enlace. Elige su ubicación original en su lugar.',
  "recipe.error.folderOccupied": 'La ruta de carpeta "{path}" está ocupada por un archivo.',
  "recipe.error.folderNestedVault":
    'La carpeta "{path}" pertenece a otra bóveda de Obsidian.',
  "recipe.error.disabledRuleNotFound": 'No se encontró la regla desactivada "{name}".',
  "recipe.error.ambiguousRuleBody":
    'No se puede identificar el cuerpo de la regla "{name}" en la línea {line}.',
  "recipe.error.invalidJson": "JSON de receta no válido: {error}",
  "recipe.error.expectedObject": "Receta no válida: se esperaba un objeto JSON.",
  "recipe.error.invalidTarget": 'Receta no válida: si se indica, target debe ser "title".',
  "recipe.error.invalidFolders":
    'Receta no válida: inputFolder y outputFolder deben ser rutas ("/" para la raíz de la bóveda) o null.',
  "recipe.error.invalidProperty": "Receta no válida: property debe ser texto.",
  "recipe.error.invalidChanges": "Receta no válida: changes debe ser un array.",
  "recipe.error.invalidChangeItem":
    "Receta no válida: el cambio {index} necesita una ruta de archivo y un array disabledRules de nombres de reglas.",

  // Starter vault / demo
  "demo.noticeDesktop":
    "Se creó la bóveda inicial de Langscape. Abre Demo.recipe y pulsa Ejecutar receta.",
  "demo.noticeMobile":
    "Se creó la bóveda inicial de Langscape. Prueba las notas de demostración de fuentes y árboles sintácticos.",
  "demo.tree.heading": "Árboles sintácticos",
  "demo.tree.intro": "Un árbol ocupa su propia línea de Markdown:",
  "demo.tree.desktopTip":
    "Las fuentes se renderizan dentro de las etiquetas de los nodos. Pasa el cursor por un nodo para ver los controles de añadir y eliminar, haz clic en una etiqueta para renombrarla, arrastra un nodo para mover su subárbol y usa el interruptor superior derecho para alinear el árbol.",
  "demo.tree.mobileTip":
    "Las fuentes se renderizan dentro de las etiquetas de los nodos. Cambia a la Vista de lectura para ver el árbol renderizado.",
  "demo.font.heading": "Sistemas de escritura personalizados",
  "demo.font.intro1":
    "Langscape carga cualquier archivo `.ttf`, `.otf`, `.woff` o `.woff2` de la bóveda y le asigna una familia CSS.",
  "demo.font.intro2": "Usa esta sintaxis en línea en Vista previa en vivo o Vista de lectura:",
  "demo.font.rendersAs":
    "`{Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}` se muestra como {Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}.",
  "demo.font.frontmatterIntro": "Para definir una fuente en toda una nota, usa el frontmatter:",
  "demo.font.commandTip":
    "Prueba el comando **Langscape: {command}** para elegir una fuente de forma visual.",
  "demo.readme.heading": "Demostración de Langscape",
  "demo.readme.intro":
    "Esta carpeta fue creada por el comando **Langscape: {command}**.",
  "demo.readme.recipeItem":
    "- `Recipes/Demo.recipe` — aplica cambios de Lexurgy a la propiedad `word`.",
  "demo.readme.protoItem":
    "- `Words/Proto` — una nota por protopalabra, con frontmatter `word:`.",
  "demo.readme.changesItem": "- `Changes/Demo.lsc` — cambios fonéticos de Lexurgy.",
  "demo.readme.fontFileItem":
    "- `Fonts/NotoSansGothic-Regular.ttf` — una fuente OFL usada en la demostración de fuentes.",
  "demo.readme.fontDemoItem":
    "- `Notes/Font demo.md` — ejemplos en línea de `{nickname: text}`.",
  "demo.readme.treeDemoItem":
    "- `Notes/Tree demo.md` — un árbol sintáctico con una fuente dentro de la etiqueta de un nodo.",
  "demo.readme.runTip":
    "Abre la receta y pulsa **{runButton}**. Las copias aparecerán en `Words/Modern`; las notas proto permanecen intactas.",
  "demo.readme.installTip":
    "Instala la CLI oficial de Lexurgy por separado y añádela a PATH o configúrala en los ajustes de Langscape.",
  "demo.proto.apaDesc": "Una protoforma reconstruida utilizada por la receta de demostración.",
};
