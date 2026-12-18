import type { TranslationCatalog } from "../types";

export const fi: TranslationCatalog = {
  // Common
  "common.cancel": "Peruuta",
  "common.ok": "OK",
  "common.continue": "Jatka",
  "common.save": "Tallenna",
  "common.delete": "Poista",
  "common.remove": "Poista",
  "common.insert": "Lisää",
  "common.search": "Hae",
  "common.settings": "Asetukset",
  "common.advanced": "Lisäasetukset",
  "common.retry": "Yritä uudelleen",
  "common.back": "Takaisin",
  "common.checking": "Tarkistetaan…",
  "common.notFound": "ei löytynyt",

  // Commands
  "commands.insertFontSpan": "Lisää mukautetun fontin tekstiä",
  "commands.insertSyntaxTree": "Lisää syntaksipuu",
  "commands.mergeTableCells": "Yhdistä taulukon solut",
  "commands.splitTableCell": "Jaa yhdistetty taulukon solu",
  "commands.rescanFonts": "Hae holvin fontit uudelleen",
  "commands.createStarterVault": "Luo aloitusholvi",
  "commands.openSettings": "Avaa asetukset",
  "commands.createSoundChangeFile": "Luo äännemuutostiedosto",
  "commands.createRecipe": "Luo resepti",

  // Context menus
  "menus.syntaxTree": "Syntaksipuu",
  "menus.newLexurgyFile": "Uusi Lexurgy-tiedosto",
  "menus.newRecipe": "Uusi resepti",
  "menus.mergeCells": "Yhdistä solut",
  "menus.splitCells": "Jaa solut",

  // Notices & desktop defaults
  "notices.openMarkdownForFont":
    "Avaa Markdown-muistiinpano lisätäksesi mukautetun fontin tekstiä.",
  "notices.noFontsLoaded":
    "Fontteja ei ole ladattu. Pudota fonttitiedosto mihin tahansa kohtaan holvissa.",
  "notices.openMarkdownForTree":
    "Avaa Markdown-muistiinpano lisätäksesi syntaksipuun.",
  "notices.loadedFontsOne": "Langscape latasi 1 fontin.",
  "notices.loadedFontsMany": "Langscape latasi {count} fonttia.",
  "notices.createStarterVaultFailed": "Aloitusholvia ei voitu luoda: {error}",
  "notices.createFileFailed": "Tiedostoa .{extension} ei voitu luoda: {error}",
  "desktop.defaultSoundChangeFileName": "Äännemuutokset",
  "desktop.defaultRecipeFileName": "Resepti",

  // Settings
  "settings.fonts.heading": "Fontit",
  "settings.fonts.vaultFontsName": "Holvin fontit",
  "settings.fonts.vaultFontsDesc":
    "Fontit löytyvät kaikkialta holvista. Aseta lyhyt lempinimi käyttääksesi muotoa {nickname: text} muistiinpanoissa.",
  "settings.fonts.rescan": "Hae uudelleen",
  "settings.fonts.discoveredName": "Löydetyt fontit",
  "settings.fonts.loadedOne": "Ladattu 1 fontti.",
  "settings.fonts.loadedMany": "Ladattu {count} fonttia.",
  "settings.fonts.empty":
    "Fontteja ei löytynyt. Pudota .ttf/.otf/.woff/.woff2-tiedosto mihin tahansa kohtaan holvissa ja paina Hae uudelleen.",
  "settings.fonts.sourceVault": "holvi",
  "settings.fonts.sourceWeb": "verkko",
  "settings.fonts.loadError": "Fonttia ei voitu ladata: {error}",
  "settings.fonts.setNicknameAria": "Aseta fontin lempinimi",
  "settings.fonts.moreOptionsAria": "Lisää asetuksia kohteelle {name}",
  "settings.fonts.disableHeaderBold": "Poista lihavointi otsikoista",
  "settings.fonts.deleteFontAria": "Poista fontti",
  "settings.fonts.removeFontAria": "Poista fontti asetuksista",
  "settings.fonts.nicknameModalTitle": "Fontin lempinimi",
  "settings.fonts.nicknameModalDesc":
    "Lyhyt koodi muodolle {nickname: text}. Käytä kirjaimia, numeroita, alaviivoja tai yhdysmerkkejä; jätä tyhjäksi käyttääksesi fontin nimeä.",
  "settings.fonts.nicknameInvalid":
    "Lempinimissä saa käyttää vain kirjaimia, numeroita, alaviivoja ja yhdysmerkkejä.",
  "settings.fonts.nicknameInUse": "Tämä fontin lempinimi on jo käytössä.",
  "settings.fonts.deleteConfirmTitle": "Poistetaanko ”{name}”?",
  "settings.fonts.removeConfirmTitle": "Poistetaanko ”{name}” asetuksista?",
  "settings.fonts.deleteConfirmBody": "Tämä siirtää tiedoston ”{path}” roskakoriin.",
  "settings.fonts.removeConfirmBody":
    "Tämä poistaa fonttimerkinnän Langscapen asetuksista.",
  "settings.fonts.deletedNotice": "”{name}” poistettu.",
  "settings.fonts.removedNotice": "”{name}” poistettu asetuksista.",
  "settings.fonts.deleteFailedNotice": "Fonttia ei voitu poistaa: {error}",
  "settings.lexurgy.heading": "Lexurgy",
  "settings.lexurgy.statusName": "Lexurgyn tila",
  "settings.lexurgy.openReleases": "Avaa viralliset Lexurgy-julkaisut",
  "settings.lexurgy.testButton": "Testaa",
  "settings.lexurgy.testSuccess": "Lexurgy toimii ({version}).",
  "settings.lexurgy.testFailed": "Lexurgy-testi epäonnistui: {error}",
  "settings.lexurgy.javaPathName": "Java-polku",
  "settings.lexurgy.javaPathDesc": "Tyhjä käyttää muuttujaa JAVA_HOME tai java-komentoa polusta PATH.",
  "settings.lexurgy.lexurgyPathName": "Lexurgy-polku",
  "settings.lexurgy.lexurgyPathDesc": "Asennuskansio, bin-skripti tai .jar.",
  "settings.lexurgy.thirdPartyName": "Kolmannen osapuolen ilmoitus",
  "settings.lexurgy.thirdPartyDesc":
    "Lexurgy on erillinen GPL-3.0-ohjelma, eikä se sisälly Langscapeen.",
  "settings.lexurgy.desktopOnly":
    "Lexurgy ja äännemuutosreseptit ovat käytettävissä vain työpöytäversiossa.",
  "settings.lexurgy.getJava": "Hanki Java",

  // Fonts
  "fonts.picker.title": "Lisää mukautetun fontin tekstiä",
  "fonts.picker.desc":
    "Valitse fontti holvistasi. Lisätty merkintä toimii Live-esikatselussa, Lukunäkymässä ja viedyssä HTML-tiedostossa.",
  "fonts.picker.filterPlaceholder": "Suodata fontteja…",
  "fonts.picker.noMatches": "Yksikään fontti ei vastaa hakua.",
  "fonts.picker.empty":
    "Fontteja ei ole vielä löytynyt. Pudota .ttf/.otf/.woff/.woff2-tiedosto mihin tahansa kohtaan holvissa.",
  "fonts.picker.vaultFont": "holvifontti",
  "fonts.picker.webFont": "verkkofontti",
  "fonts.render.editPlaceholderTitle": "Muokkaa fontin {name} tekstiä",
  "fonts.render.typeToPreview": "Kirjoita esikatsellaksesi…",
  "fonts.manager.fileNotFound": "Mukautettua fonttitiedostoa ei löytynyt: {path}",
  "fonts.manager.couldNotRead": "Polkua {path} ei voitu lukea: {error}",
  "fonts.manager.sourceUnreadable": "Fonttilähdettä ei voitu lukea.",
  "fonts.manager.unknownError": "Tuntematon fonttivirhe",

  // Path picker
  "pathPicker.noMatches": "Ei osumia",
  "pathPicker.create": "Luo ”{path}”",

  // Syntax trees
  "tree.addChildNode": "Lisää lapsisolmu",
  "tree.addSubtext": "Lisää alateksti",
  "tree.editSubtext": "Muokkaa alatekstiä",
  "tree.addNodeSubtextAria": "Lisää solmun alateksti",
  "tree.editNodeSubtextAria": "Muokkaa solmun alatekstiä",
  "tree.subtextPlaceholder": "piirre",
  "tree.deleteNode": "Poista solmu",
  "tree.deleteTree": "Poista puu",
  "tree.alignLeft": "Tasaa puu vasemmalle",
  "tree.alignCenter": "Keskitä puu",
  "tree.confirmDeleteTitle": "Poistetaanko alipuu?",
  "tree.thisNode": "tämä solmu",
  "tree.confirmDeleteBodyOne": "Poistetaanko ”{label}” ja sen 1 jälkeläinen?",
  "tree.confirmDeleteBodyMany": "Poistetaanko ”{label}” ja sen {count} jälkeläistä?",
  "tree.drag.hint": "Pudota tunnisteen tai sivumerkin päälle",
  "tree.drag.child": "Lisää viimeiseksi lapsisolmuksi",
  "tree.drag.before": "Lisää ennen",
  "tree.drag.after": "Lisää jälkeen",

  // Tables
  "table.error.cursorNotInTable": "Aseta kohdistin ensin Markdown-taulukkoon.",
  "table.error.selectionOutsideTable":
    "Valinnan on pysyttävä yhden Markdown-taulukon sisällä.",
  "table.error.selectAtLeastTwo": "Valitse vähintään kaksi solua yhdistettäväksi.",
  "table.error.notMerged": "Tätä solua ei ole yhdistetty.",
  "table.error.noCellLeft": "Vasemmalla puolella ei ole solua.",
  "table.error.noCellRight": "Oikealla puolella ei ole solua.",
  "table.error.noCellUp": "Yläpuolella ei ole solua.",
  "table.error.noCellDown": "Alapuolella ei ole solua.",

  // Sound changes & test bench
  "soundchange.viewTitle": "Äännemuutokset",
  "soundchange.notChecked": "Ei tarkistettu",
  "soundchange.resizerAria": "Muuta testipenkin kokoa",
  "soundchange.resizerTitle":
    "Muuta testipenkin kokoa vetämällä · palauta kaksoisnapsauttamalla",
  "soundchange.compiles": "Kääntyy",
  "soundchange.validLexurgy": "Kelvollinen Lexurgy-tiedosto",
  "soundchange.errorStatus": "Virhe",
  "soundchange.errorStatusLine": "Virhe · rivi {line}",
  "soundchange.invalidFile": "Virheellinen Lexurgy-tiedosto",
  "soundchange.lineLabel": "Rivi {line}",
  "soundchange.lineError": "Rivi {line}: {message}",
  "soundchange.clickToJumpError": "Siirry virheeseen napsauttamalla",
  "soundchange.testBench": "Testipenkki",
  "soundchange.runAria": "Sovella äännemuutokset testisanoihin",
  "soundchange.run": "Suorita",
  "soundchange.running": "Suoritetaan…",
  "soundchange.docsAria": "Avaa Lexurgy-dokumentaatio",
  "soundchange.docs": "Ohjeet",
  "soundchange.openDocsFailed": "Lexurgy-ohjeet-välilehteä ei voitu avata.",
  "soundchange.words": "Sanat",
  "soundchange.fromRule": "Säännöstä alkaen",
  "soundchange.allRules": "Kaikki säännöt",
  "soundchange.stopBefore": "Pysäytä ennen",
  "soundchange.endOfFile": "Tiedoston loppu",
  "soundchange.traceAppliedRules": "Jäljitä sovelletut säännöt",
  "soundchange.checkingLexurgy": "Tarkistetaan Lexurgya…",
  "soundchange.lexurgyReady": "Lexurgy valmis",
  "soundchange.lexurgyReadyVersion": "Lexurgy valmis · {version}",
  "soundchange.lexurgyNotFound": "Lexurgya ei löytynyt",
  "soundchange.lexurgyUnavailable": "Lexurgy ei käytettävissä",
  "soundchange.enterWordError": "Kirjoita vähintään yksi testattava sana.",
  "soundchange.tooManyWordsError":
    "Liian monta sanaa ({count}); testipenkin enimmäismäärä on {max}.",
  "soundchange.emptyFileError": "Äännemuutostiedosto on tyhjä.",
  "soundchange.lexurgyRequired": "Lexurgy vaaditaan",
  "soundchange.whatIsLexurgy": "Mikä on Lexurgy?",
  "soundchange.tableInput": "Syöte",
  "soundchange.tableOutput": "Tulos",
  "soundchange.tableTrace": "Jäljitys",
  "soundchange.showTraceForAria": "Näytä jäljitys sanalle {word}",
  "soundchange.noTraceCollected":
    "Tälle suoritukselle ei kerätty jäljitystä. Suorita uudelleen ”Jäljitä sovelletut säännöt” -asetus käytössä.",
  "soundchange.noRulesChanged": "Yksikään sääntö ei muuttanut valittuja sanoja.",
  "soundchange.scrollTraceLeft": "Vieritä jäljitystä vasemmalle",
  "soundchange.scrollTraceRight": "Vieritä jäljitystä oikealle",
  "soundchange.traceTableAria":
    "Jäljitystaulukko; näet lisää sanoja vierittämällä sivusuunnassa",
  "soundchange.traceTableTitle": "Näet lisää sanoja vierittämällä sivusuunnassa",
  "soundchange.tableIteration": "Kierros",

  // Lexurgy docs & environment
  "lexurgy.setupHint":
    "Lataa ja pura virallinen Lexurgy-CLI itse ja aseta sitten Lexurgy-polku Langscapen asetuksissa tai lisää lexurgy muuttujaan PATH.",
  "lexurgy.docs.title": "Lexurgy-ohjeet",
  "lexurgy.docs.contents": "Sisältö",
  "lexurgy.docs.jumpToSection": "Siirry osioon",
  "lexurgy.docs.viewOnline": "Näytä verkossa",
  "lexurgy.docs.loading": "Ladataan Lexurgy-dokumentaatiota…",
  "lexurgy.docs.loadFailed":
    "Lexurgy-dokumentaatiota ei voitu ladata. Tarkista verkkoyhteytesi, yritä uudelleen tai käytä toimintoa Näytä verkossa.",
  "lexurgy.docs.inputWords": "Syötesanat",
  "lexurgy.docs.examplesUnavailable":
    "Esimerkit eivät ole käytettävissä tässä välilehdessä. ",
  "lexurgy.docs.viewInteractiveOnline": "Näytä interaktiiviset esimerkit verkossa",
  "lexurgy.docs.noArticle": "Virallinen käyttöopas ei palauttanut artikkelia.",
  "lexurgy.error.desktopOnly": "Lexurgy on käytettävissä vain työpöytäversiossa.",
  "lexurgy.error.javaNotFound":
    "Javaa ei löytynyt. Lexurgy suosittelee Java 17 -versiota tai uudempaa. Asenna JRE ja aseta sen polku Langscapen asetuksissa (tai lisää java muuttujaan PATH).",
  "lexurgy.error.configuredPathUnusable":
    "Määritetty Lexurgy-polku ei ollut käyttökelpoinen: {path}",
  "lexurgy.error.notFound":
    "Lexurgya ei löytynyt. Lataa ja pura virallinen CLI erikseen tai osoita Langscape olemassa olevaan asennukseen asetuksissa.",
  "lexurgy.error.notInstalled": "Lexurgya ei ole asennettu.",
  "lexurgy.error.notInstalledHint":
    "Lexurgya ei ole asennettu. Lataa se erikseen ja määritä sitten sen polku Langscapen asetuksissa.",
  "lexurgy.error.serverStopped": "Lexurgy-palvelin pysäytettiin.",
  "lexurgy.error.startTimeout":
    "Lexurgy ei käynnistynyt {seconds} sekunnissa. Tarkista Java- ja Lexurgy-polut Langscapen asetuksissa.",
  "lexurgy.error.responseTimeout":
    "Lexurgyn vastaaminen kesti yli {seconds} sekuntia. Prosessi käynnistettiin uudelleen.",
  "lexurgy.error.unexpectedApplyResponse":
    "Lexurgy palautti odottamattoman vastauksen soveltamispyyntöön.",
  "lexurgy.error.writeFailed": "Lexurgyyn ei voitu kirjoittaa: {error}",
  "lexurgy.error.exitedUnexpectedly":
    "Lexurgy-prosessi päättyi odottamatta ({reason}). Tarkista, että Java ja Lexurgy on asennettu oikein.",
  "lexurgy.error.unknownReason": "tuntematon",
  "lexurgy.error.commandNotFound":
    "Komentoa ”{command}” ei löytynyt. Asenna Lexurgy tai määritä Java-/Lexurgy-polut asetuksissa.",
  "lexurgy.error.couldNotStart": "Lexurgya ({command}) ei voitu käynnistää: {error}",
  "lexurgy.error.unknownProtocolError": "Tuntematon Lexurgy-virhe",
  "lexurgy.install.onPath": "Lexurgy polussa PATH ({path})",
  "lexurgy.install.existing": "Olemassa oleva Lexurgy",
  "lexurgy.install.existingVersion": "Olemassa oleva Lexurgy {version}",
  "lexurgy.install.jar": "Lexurgy-jar ({path})",
  "lexurgy.install.executable": "Lexurgyn suoritettava tiedosto ({path})",

  // Recipes
  "recipe.title": "Äännemuutosresepti",
  "recipe.subtitle":
    "Sovella järjestetty äännemuutossarja sanamuistiinpanojesi ominaisuuteen.",
  "recipe.settingsAria": "Reseptin asetukset",
  "recipe.section.inputTitle": "Syöte",
  "recipe.section.inputHint":
    "Valitse kansio ja muunna sitten muistiinpanojen otsikot tai tekstiominaisuus.",
  "recipe.inputFolder": "Syötekansio",
  "recipe.chooseInputFolder": "Valitse syötekansio",
  "recipe.property": "Ominaisuus",
  "recipe.section.changesTitle": "Äännemuutokset",
  "recipe.section.changesHint":
    "Tiedostot ajetaan ylhäältä alas. Jokaisessa vaiheessa voi ohittaa yksittäisiä sääntöjä.",
  "recipe.addSoundChangesButton": "Lisää äännemuutoksia…",
  "recipe.addSoundChangesTitle": "Lisää äännemuutoksia",
  "recipe.section.outputTitle": "Tuloste",
  "recipe.section.outputHint":
    "Kirjoittaa kopiot vastaavista muistiinpanoista erilliseen kansioon. Jokainen suoritus korvaa samannimiset tulostemuistiinpanot.",
  "recipe.outputFolder": "Tulostekansio",
  "recipe.chooseOutputFolder": "Valitse tulostekansio",
  "recipe.runButton": "Suorita resepti",
  "recipe.recovery.title": "Tätä reseptiä ei voitu lukea",
  "recipe.recovery.desc":
    "Reseptitiedostot käyttävät JSON-muotoa, eivät YAML-muotoa. Korjaa lähdekoodi alla tai tyhjennä se aloittaaksesi alusta. Mitään ei tallenneta ennen kuin otat kelvollisen lähdekoodin käyttöön.",
  "recipe.recovery.sourceAria": "Reseptin lähdekoodi",
  "recipe.recovery.applySource": "Ota lähdekoodi käyttöön",
  "recipe.vaultRoot": "Holvin juuri (/)",
  "recipe.chooseFolder": "Valitse kansio…",
  "recipe.folderAriaValue": "{label}: {path}",
  "recipe.searchFoldersOrNew": "Hae kansioita tai kirjoita uusi polku…",
  "recipe.searchFolders": "Hae kansioita…",
  "recipe.searchLscFiles": "Hae .lsc-tiedostoja…",
  "recipe.choosePropertyOption": "Valitse otsikko tai ominaisuus…",
  "recipe.noteTitleOption": "Muistiinpanon otsikko (tiedostonimi)",
  "recipe.hint.titleTarget":
    "Muuttaa jokaisen kopion tiedostonimeä, ei sen sisältöä.",
  "recipe.hint.findingProperties": "Etsitään tekstiominaisuuksia…",
  "recipe.hint.propertyUnavailable": "”{property}” ei ole käytettävissä tässä kansiossa.",
  "recipe.hint.noPropertiesFound":
    "Tämän kansion muistiinpanoista ei löytynyt ei-tyhjiä tekstiominaisuuksia.",
  "recipe.hint.chooseInputForProperties":
    "Valitse syötekansio nähdäksesi sen tekstiominaisuudet.",
  "recipe.hint.addLscToRun":
    "Lisää vähintään yksi .lsc-tiedosto reseptin suorittamiseksi.",
  "recipe.moveChangeUp": "Siirrä {path} (vaihe {step}) ylös",
  "recipe.moveChangeDown": "Siirrä {path} (vaihe {step}) alas",
  "recipe.removeChange": "Poista {path} (vaihe {step})",
  "recipe.rulesSkipped": " · {count} ohitettu",
  "recipe.readingRules": "Luetaan sääntöjä…",
  "recipe.uncheckRuleHint":
    "Poista valinta säännön kohdalta ohittaaksesi sen tässä vaiheessa.",
  "recipe.noNamedRules": "Tästä tiedostosta ei löytynyt nimettyjä sääntöjä.",
  "recipe.savedRulesMissing": "Tallennettuja sääntöjä ei enää löytynyt: {rules}.",
  "recipe.clearMissingRules": "Tyhjennä puuttuvat säännöt",
  "recipe.blocker.chooseInput": "Valitse syötekansio.",
  "recipe.blocker.findingProperties": "Etsitään ominaisuuksia…",
  "recipe.blocker.couldNotReadProperties":
    "Ominaisuuksia ei voitu lukea syötekansiosta.",
  "recipe.blocker.chooseProperty":
    "Valitse muistiinpanon otsikko tai tekstiominaisuus.",
  "recipe.blocker.addChange": "Lisää äännemuutostiedosto.",
  "recipe.blocker.chooseOutput": "Valitse tulostekansio.",
  "recipe.blocker.sameFolders":
    "Valitse tulostekansio, joka eroaa syötekansiosta.",
  "recipe.status.running": "Suoritetaan reseptiä…",
  "recipe.status.waiting": "Odotetaan edellistä suoritusta…",
  "recipe.status.ready": "Valmis suoritettavaksi.",
  "recipe.result.wroteOne": "Kirjoitettiin 1 muistiinpano.",
  "recipe.result.wroteMany": "Kirjoitettiin {count} muistiinpanoa.",
  "recipe.result.wroteOneWithSkipped": "Kirjoitettiin 1 muistiinpano · {skipped} ohitettu.",
  "recipe.result.wroteManyWithSkipped":
    "Kirjoitettiin {count} muistiinpanoa · {skipped} ohitettu.",
  "recipe.error.noLscFiles": "Holvista ei löytynyt .lsc-tiedostoja.",
  "recipe.error.lscNotFound": "Tätä äännemuutostiedostoa ei löytynyt.",
  "recipe.error.chooseFolders":
    "Valitse syöte- ja tulostekansio ennen reseptin suorittamista.",
  "recipe.error.chooseProperty":
    "Valitse muistiinpanon otsikko tai frontmatter-tekstiominaisuus ennen reseptin suorittamista.",
  "recipe.error.addChange":
    "Lisää äännemuutostiedosto ennen reseptin suorittamista.",
  "recipe.error.differentFolders":
    "Reseptin syöte- ja tulostekansion on oltava eri kansioita.",
  "recipe.error.lscMissing": "Äännemuutostiedostoa (.lsc) ei löytynyt.",
  "recipe.error.lexurgyResultCount":
    "Lexurgy ei palauttanut yhtä tekstitulosta kullekin {count} syötteestä.",
  "recipe.error.inputFolderMissing": "Syötekansiota ”{path}” ei ole olemassa.",
  "recipe.error.invalidVaultPath": "Virheellinen holvipolku ”{path}”.",
  "recipe.error.outputFolderOccupied":
    "Tulostekansion polku ”{path}” on jo tiedoston käytössä.",
  "recipe.error.duplicateOutput":
    "Useampi kuin yksi syötemuistiinpano loisi polun ”{path}”.",
  "recipe.error.outputNotOrdinaryFile":
    "Tulostepolku ”{path}” ei ole tavallinen tiedosto; resepti ei korvaa sitä.",
  "recipe.error.outputNotWritableNote":
    "Tulostepolku ”{path}” on jo olemassa, mutta se ei ole muokattava Markdown-muistiinpano.",
  "recipe.error.invalidTitleEmpty":
    "Virheellinen muistiinpanon otsikko {title}: se on tyhjä tai sisältää vain välilyöntejä.",
  "recipe.error.invalidTitleDot":
    "Virheellinen muistiinpanon otsikko {title}: se alkaa pisteellä, jonka Obsidian tulkitsee piilotetuksi.",
  "recipe.error.invalidTitleIllegalChar":
    "Virheellinen muistiinpanon otsikko {title}: se sisältää merkin, jota ei sallita tiedostonimissä.",
  "recipe.error.invalidTitleReserved":
    "Virheellinen muistiinpanon otsikko {title}: se on varattu laitenimi.",
  "recipe.error.invalidTitleTooLong":
    "Virheellinen muistiinpanon otsikko {title}: tiedostonimi ylittää 255 tavua.",
  "recipe.error.yamlLocateFailed": "Valittua YAML-arvoa ei voitu paikantaa.",
  "recipe.error.yamlAnchorReferenced":
    "Valittu YAML-arvo on ankkuri, jota käytetään muualla muistiinpanossa.",
  "recipe.error.yamlReplaceFailed":
    "Valittua YAML-tekstiä ei voitu korvata turvallisesti.",
  "recipe.error.folderIsLink":
    "Kansio ”{path}” on linkki. Valitse sen alkuperäinen sijainti.",
  "recipe.error.folderOccupied": "Kansiopolku ”{path}” on tiedoston käytössä.",
  "recipe.error.folderNestedVault":
    "Kansio ”{path}” kuuluu toiseen Obsidian-holviin.",
  "recipe.error.disabledRuleNotFound":
    "Käytöstä poistettua sääntöä ”{name}” ei löytynyt.",
  "recipe.error.ambiguousRuleBody":
    "Säännön ”{name}” runkoa rivillä {line} ei voida tunnistaa.",
  "recipe.error.invalidJson": "Virheellinen reseptin JSON: {error}",
  "recipe.error.expectedObject": "Virheellinen resepti: odotettiin JSON-objektia.",
  "recipe.error.invalidTarget":
    'Virheellinen resepti: target-arvon on oltava "title", jos se on asetettu.',
  "recipe.error.invalidFolders":
    'Virheellinen resepti: inputFolder- ja outputFolder-arvojen on oltava polkuja ("/" holvin juurelle) tai null.',
  "recipe.error.invalidProperty": "Virheellinen resepti: property-arvon on oltava tekstiä.",
  "recipe.error.invalidChanges": "Virheellinen resepti: changes-arvon on oltava taulukko.",
  "recipe.error.invalidChangeItem":
    "Virheellinen resepti: muutos {index} vaatii tiedostopolun ja sääntöjen nimistä koostuvan disabledRules-taulukon.",

  // Starter vault / demo
  "demo.noticeDesktop":
    "Langscape-aloitusholvi luotu. Avaa Demo.recipe ja paina Suorita resepti.",
  "demo.noticeMobile":
    "Langscape-aloitusholvi luotu. Kokeile fontti- ja syntaksipuuesimerkkejä.",
  "demo.tree.heading": "Syntaksipuut",
  "demo.tree.intro": "Puu sijaitsee omalla Markdown-rivillään:",
  "demo.tree.desktopTip":
    "Fontit näkyvät solmujen tunnisteissa. Vie osoitin solmun päälle nähdäksesi lisäys- ja poistopainikkeet, nimeä tunniste uudelleen napsauttamalla sitä, siirrä alipuuta vetämällä solmua ja tasaa puu oikean yläkulman valitsimella.",
  "demo.tree.mobileTip":
    "Fontit näkyvät solmujen tunnisteissa. Vaihda Lukunäkymään nähdäksesi piirretyn puun.",
  "demo.font.heading": "Mukautetut kirjoitusjärjestelmät",
  "demo.font.intro1":
    "Langscape lataa minkä tahansa `.ttf`-, `.otf`-, `.woff`- tai `.woff2`-tiedoston holvista ja antaa sille CSS-fonttiperheen.",
  "demo.font.intro2":
    "Käytä alla olevaa rivinsisäistä syntaksia Live-esikatselussa tai Lukunäkymässä:",
  "demo.font.rendersAs":
    "`{Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}` näkyy muodossa {Noto-Sans-Gothic: 𐌰𐍆𐌰 𐌴𐌺𐌴}.",
  "demo.font.frontmatterIntro":
    "Aseta fontti koko muistiinpanolle käyttämällä frontmatteria:",
  "demo.font.commandTip":
    "Kokeile komentoa **Langscape: {command}** valitaksesi fontin visuaalisesti.",
  "demo.readme.heading": "Langscape-demo",
  "demo.readme.intro":
    "Tämä kansio luotiin komennolla **Langscape: {command}**.",
  "demo.readme.recipeItem":
    "- `Recipes/Demo.recipe` — soveltaa Lexurgy-muutokset `word`-ominaisuuteen.",
  "demo.readme.protoItem":
    "- `Words/Proto` — yksi muistiinpano kutakin kantasanaa kohden, jossa on `word:`-frontmatter.",
  "demo.readme.changesItem": "- `Changes/Demo.lsc` — Lexurgy-äännemuutokset.",
  "demo.readme.fontFileItem":
    "- `Fonts/NotoSansGothic-Regular.ttf` — fonttidemossa käytetty OFL-fontti.",
  "demo.readme.fontDemoItem":
    "- `Notes/Font demo.md` — rivinsisäisiä `{nickname: text}`-esimerkkejä.",
  "demo.readme.treeDemoItem":
    "- `Notes/Tree demo.md` — syntaksipuu, jonka solmun tunnisteessa on mukautettu fontti.",
  "demo.readme.runTip":
    "Avaa resepti ja paina **{runButton}**. Kopiot ilmestyvät kansioon `Words/Modern`; kantasanamuistiinpanot pysyvät koskemattomina.",
  "demo.readme.installTip":
    "Asenna virallinen Lexurgy-CLI erikseen ja lisää se sitten muuttujaan PATH tai määritä se Langscapen asetuksissa.",
  "demo.proto.apaDesc": "Demoreseptin käyttämä rekonstruoitu kantamuoto.",
};
