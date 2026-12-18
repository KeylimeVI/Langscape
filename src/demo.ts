import { App, Notice, Platform, TFile, normalizePath } from "obsidian";
import { ensureVaultFolder } from "./utils/vault";
import { NOTO_GOTHIC_BASE64, NOTO_GOTHIC_LICENSE_BASE64 } from "./assets/noto-gothic";
import { EXAMPLE_LSC } from "./soundchange/template";
import { convertRecipeToLash } from "./recipes/convert";
import { t } from "./i18n";

export async function createStarterVault(
  app: App,
  root = "Langscape Demo"
): Promise<void> {
  const folder = normalizePath(root);
  const desktop = Platform.isDesktopApp;
  await ensureVaultFolder(app, folder);
  await ensureVaultFolder(app, `${folder}/Fonts`);

  await writeIfMissing(
    app,
    `${folder}/Fonts/NotoSansGothic-Regular.ttf`,
    base64ToArrayBuffer(NOTO_GOTHIC_BASE64),
    true
  );
  await writeIfMissing(
    app,
    `${folder}/Fonts/OFL-NotoSansGothic.txt`,
    base64ToText(NOTO_GOTHIC_LICENSE_BASE64)
  );
  await writeIfMissing(
    app,
    `${folder}/Notes/Tree demo.md`,
    [
      `# ${t("demo.tree.heading")}`,
      "",
      t("demo.tree.intro"),
      "",
      "{tree: VP(NP({Noto-Sans-Gothic: 𐌰𐍆𐌰}), V(see), NP(Det(the), Adj(blue), N(sky)))}",
      "",
      desktop ? t("demo.tree.desktopTip") : t("demo.tree.mobileTip"),
      "",
    ].join("\n")
  );

  await writeIfMissing(
    app,
    `${folder}/Notes/Font demo.md`,
    [
      `# ${t("demo.font.heading")}`,
      "",
      t("demo.font.intro1"),
      t("demo.font.intro2"),
      "",
      t("demo.font.rendersAs"),
      "",
      t("demo.font.frontmatterIntro"),
      "",
      "```yaml",
      "---",
      "langscape-font: Noto Sans Gothic",
      "---",
      "```",
      "",
      t("demo.font.commandTip", { command: t("commands.insertFontSpan") }),
      "",
    ].join("\n")
  );

  const lashPath = `${folder}/Scripts/Demo.lash`;
  if (desktop) {
    await writeIfMissing(app, `${folder}/Changes/Demo.lsc`, EXAMPLE_LSC);

    await writeIfMissing(
      app,
      `${folder}/Words/Proto/apa.md`,
      [
        "---",
        "word: apa",
        "gloss: father",
        "---",
        "# apa",
        "",
        t("demo.proto.apaDesc"),
        "",
      ].join("\n")
    );
    await writeIfMissing(
      app,
      `${folder}/Words/Proto/eke.md`,
      ["---", "word: eke", "gloss: edge", "---", "# eke", ""].join("\n")
    );
    await writeIfMissing(
      app,
      `${folder}/Words/Proto/pataka.md`,
      ["---", "word: pataka", "gloss: plateau", "---", "# pataka", ""].join("\n")
    );

    const demoLash = convertRecipeToLash({
      inputFolder: `${folder}/Words/Proto`,
      property: "word",
      changes: [{ path: `${folder}/Changes/Demo.lsc`, disabledRules: [] }],
      outputFolder: `${folder}/Words/Modern`,
    }).source;
    await writeIfMissing(app, lashPath, demoLash);

    await ensureVaultFolder(app, `${folder}/Words/Modern`);
  }

  await writeIfMissing(
    app,
    `${folder}/README.md`,
    [
      `# ${t("demo.readme.heading")}`,
      "",
      t("demo.readme.intro", { command: t("commands.createStarterVault") }),
      "",
      ...(desktop
        ? [
            t("demo.readme.lashItem"),
            t("demo.readme.protoItem"),
            t("demo.readme.changesItem"),
          ]
        : []),
      t("demo.readme.fontFileItem"),
      t("demo.readme.fontDemoItem"),
      t("demo.readme.treeDemoItem"),
      "",
      ...(desktop
        ? [
            t("demo.readme.lashRunTip", {
              previewButton: t("lash.preview"),
              applyButton: t("lash.apply"),
            }),
            "",
            t("demo.readme.installTip"),
          ]
        : [t("settings.lexurgy.desktopOnly")]),
      "",
    ].join("\n")
  );

  const entry = app.vault.getAbstractFileByPath(desktop ? lashPath : `${folder}/README.md`);
  if (entry instanceof TFile) await app.workspace.getLeaf("tab").openFile(entry);
  new Notice(desktop ? t("demo.noticeDesktop") : t("demo.noticeMobile"));
}

async function writeIfMissing(
  app: App,
  path: string,
  content: string | ArrayBuffer,
  binary = false
): Promise<void> {
  const normalized = normalizePath(path);
  const existing = app.vault.getAbstractFileByPath(normalized);
  if (existing) return;
  await ensureVaultFolder(app, normalized.split("/").slice(0, -1).join("/"));
  if (content instanceof ArrayBuffer) {
    if (binary) {
      await app.vault.createBinary(normalized, content);
    }
  } else {
    await app.vault.create(normalized, content);
  }
}

function base64ToText(base64: string): string {
  return new TextDecoder().decode(base64ToBytes(base64));
}

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const bytes = base64ToBytes(base64);
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
}

function base64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}
