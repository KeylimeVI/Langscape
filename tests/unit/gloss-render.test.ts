// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import type { App } from "obsidian";
import type { FontRecord } from "../../src/fonts/css";
import { isLingGlossActive, LING_GLOSS_PLUGIN_ID } from "../../src/gloss/coexistence";
import { findGlossFences } from "../../src/gloss/fences";
import { createGlossPostProcessor, renderGlossIntoElement } from "../../src/gloss/render";

const gothicFont: FontRecord = {
  id: "gothic",
  family: "Noto Sans Gothic",
  displayName: "Noto Sans Gothic",
  nickname: "gothic",
  direction: "rtl-native",
  className: "langscape-font-gothic",
  source: "vault",
  path: "Fonts/gothic.ttf",
};

const manager = {
  version: 1,
  list: () => [gothicFont],
  find(name: string): FontRecord | undefined {
    const normalized = name.toLowerCase().trim();
    return normalized === "gothic" || normalized === "noto sans gothic" ? gothicFont : undefined;
  },
} as any;

describe("findGlossFences", () => {
  it("finds closed gloss and ngloss fences while ignoring nested or unclosed fences", () => {
    const doc = [
      "Intro",
      "```gloss",
      "\\gla elen síla",
      "\\glb star shines",
      "```",
      "",
      "````markdown",
      "```gloss",
      "\\gla nested ignored",
      "```",
      "````",
      "",
      "~~~ngloss",
      "\\gl elen[star]",
      "~~~",
      "",
      "```gloss",
      "\\gla unclosed",
    ].join("\n");

    const fences = findGlossFences(doc);
    expect(fences).toHaveLength(2);
    expect(fences[0].kind).toBe("gloss");
    expect(fences[0].source).toBe("\\gla elen síla\n\\glb star shines");
    expect(doc.slice(fences[0].from, fences[0].to)).toBe(
      "```gloss\n\\gla elen síla\n\\glb star shines\n```"
    );
    expect(fences[1].kind).toBe("ngloss");
    expect(fences[1].source).toBe("\\gl elen[star]");
  });

  it("handles empty gloss fences without negative ranges", () => {
    const doc = "```gloss\n```";
    const fences = findGlossFences(doc);
    expect(fences).toHaveLength(1);
    expect(fences[0].emptyBody).toBe(true);
    expect(fences[0].source).toBe("");
    expect(fences[0].bodyFrom).toBe(fences[0].bodyTo);
  });
});

describe("ling-gloss coexistence and postprocessor", () => {
  it("detects when ling-gloss is enabled or loaded", () => {
    const none = {} as App;
    expect(isLingGlossActive(none)).toBe(false);

    const enabled = {
      plugins: { enabledPlugins: new Set([LING_GLOSS_PLUGIN_ID]) },
    } as unknown as App;
    expect(isLingGlossActive(enabled)).toBe(true);

    const loaded = {
      plugins: { plugins: { [LING_GLOSS_PLUGIN_ID]: {} } },
    } as unknown as App;
    expect(isLingGlossActive(loaded)).toBe(true);
  });

  it("renders gloss and ngloss code blocks with vault font spans and yields to ling-gloss", () => {
    const container = document.createElement("div");
    container.innerHTML = [
      '<pre><code class="language-gloss">\\gla {gothic: elen síla} lum\n\\glb [star shines] go\n\\ft A star shines.</code></pre>',
      '<pre><code class="language-js">const x = 1;</code></pre>',
    ].join("");

    const activeApp = {
      plugins: { enabledPlugins: new Set([LING_GLOSS_PLUGIN_ID]) },
    } as unknown as App;
    createGlossPostProcessor(activeApp, manager)(container);
    // Yields to ling-gloss: code block stays untouched
    expect(container.querySelector("code.language-gloss")).not.toBeNull();

    const inactiveApp = {
      plugins: { enabledPlugins: new Set<string>() },
    } as unknown as App;
    createGlossPostProcessor(inactiveApp, manager)(container);

    expect(container.querySelector("code.language-gloss")).toBeNull();
    expect(container.querySelector("code.language-js")?.textContent).toBe("const x = 1;");
    const fontSpan = container.querySelector<HTMLElement>(".ling-gloss-level-a .langscape-font");
    expect(fontSpan).not.toBeNull();
    expect(fontSpan?.textContent).toBe("elen síla");
    expect(fontSpan?.dataset.langscapeFont).toBe("Noto Sans Gothic");
    expect(fontSpan?.getAttribute("data-langscape-dir")).toBe("rtl-native");
    expect(container.querySelector(".ling-gloss-translation")?.textContent).toBe("A star shines.");
  });

  it("escapes HTML in gloss text when rendering into DOM", () => {
    const host = document.createElement("div");
    renderGlossIntoElement(host, "\\gla [<img src=x onerror=alert(1)>]", "gloss", manager);
    expect(host.querySelector("img")).toBeNull();
    expect(host.textContent).toContain("<img src=x onerror=alert(1)>");
  });
});
