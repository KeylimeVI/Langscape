// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import type { App, Editor, TFile as ObsidianTFile } from "obsidian";
import { TFile, TFolder } from "../mocks/obsidian";
import {
  buildRecordingFilename,
  extensionForAudioMime,
  formatAudioEmbed,
  formatDuration,
  insertAudioEmbed,
  isAudioFile,
  listVaultAudioFiles,
  normalizeAudioFolder,
  pickRecorderFormat,
  sanitizeAudioFilename,
  saveAudioAttachment,
} from "../../src/audio/media";
import { DEFAULT_SETTINGS } from "../../src/settings";
import { LangscapeSettingTab } from "../../src/settings-ui";
import { AudioRecorderModal } from "../../src/audio/recorder-modal";
import { AudioFilePickerModal } from "../../src/audio/select-modal";

class FakeMediaRecorder {
  state: "inactive" | "recording" = "inactive";
  mimeType: string;
  ondataavailable: ((event: BlobEvent) => void) | null = null;
  onstop: (() => void) | null = null;
  onerror: ((event: Event) => void) | null = null;
  start = vi.fn(() => {
    this.state = "recording";
  });
  stop = vi.fn(() => {
    if (this.state === "inactive") return;
    this.state = "inactive";
    if (this.emitBytes.byteLength > 0) {
      const chunk = new Blob([this.emitBytes], { type: this.mimeType });
      this.ondataavailable?.({ data: chunk } as BlobEvent);
    }
    this.onstop?.();
  });

  constructor(
    public readonly stream: MediaStream,
    options?: MediaRecorderOptions,
    private readonly emitBytes: Uint8Array<ArrayBuffer> = new Uint8Array([1, 2, 3, 4])
  ) {
    this.mimeType = options?.mimeType ?? "audio/webm;codecs=opus";
  }
}

function createFakeStream(): {
  stream: MediaStream;
  stopTrack: ReturnType<typeof vi.fn>;
} {
  const stopTrack = vi.fn();
  const track = {
    stop: stopTrack,
    addEventListener: vi.fn(),
  } as unknown as MediaStreamTrack;
  const stream = {
    getTracks: () => [track],
    getAudioTracks: () => [track],
  } as unknown as MediaStream;
  return { stream, stopTrack };
}

function createMockApp(options?: {
  attachmentDir?: string;
  markdownLinkStyle?: "wiki" | "markdown";
  createBinaryError?: Error;
}) {
  const created = new Map<string, ArrayBuffer>();
  const createdFolders: string[] = [];
  const files = new Map<string, TFile | TFolder>();

  const app = {
    vault: {
      getAbstractFileByPath: (path: string) => files.get(path) ?? null,
      createFolder: vi.fn(async (path: string) => {
        createdFolders.push(path);
        const folder = new TFolder(path);
        files.set(path, folder);
        return folder;
      }),
      createBinary: vi.fn(async (path: string, data: ArrayBuffer) => {
        if (options?.createBinaryError) throw options.createBinaryError;
        const file = new TFile(path);
        files.set(path, file);
        created.set(path, data);
        return file;
      }),
      getResourcePath: (file: TFile) => `app://local/${file.path}`,
      adapter: { exists: async () => false },
    },
    fileManager: {
      getAvailablePathForAttachment: vi.fn(async (filename: string) =>
        options?.attachmentDir ? `${options.attachmentDir}/${filename}` : filename
      ),
      generateMarkdownLink: vi.fn((file: TFile) =>
        options?.markdownLinkStyle === "markdown"
          ? `[${file.name}](${encodeURI(file.path)})`
          : `[[${file.name}]]`
      ),
    },
  };
  return { app: app as unknown as App, created, createdFolders, files };
}

function flushMicrotasks(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("audio media helpers", () => {
  it("detects supported Obsidian audio extensions case-insensitively", () => {
    expect(isAudioFile("Audio/word.mp3")).toBe(true);
    expect(isAudioFile("clip.WEBM")).toBe(true);
    expect(isAudioFile("voice.m4a")).toBe(true);
    expect(isAudioFile("sample.ogg")).toBe(true);
    expect(isAudioFile("take.wav")).toBe(true);
    expect(isAudioFile("lossless.flac")).toBe(true);
    expect(isAudioFile("phone.3gp")).toBe(true);
    expect(isAudioFile(new TFile("Notes/test.webm") as unknown as ObsidianTFile)).toBe(true);

    expect(isAudioFile("Notes/word.md")).toBe(false);
    expect(isAudioFile("Video/demo.mp4")).toBe(false);
    expect(isAudioFile("Fonts/script.ttf")).toBe(false);
  });

  it("picks the first supported recorder format and maps MIME types to extensions", () => {
    expect(pickRecorderFormat((mime) => mime === "audio/webm;codecs=opus")).toEqual({
      mimeType: "audio/webm;codecs=opus",
      extension: "webm",
    });
    expect(pickRecorderFormat((mime) => mime === "audio/mp4")).toEqual({
      mimeType: "audio/mp4",
      extension: "m4a",
    });
    expect(pickRecorderFormat(() => false)).toBeNull();

    expect(extensionForAudioMime("audio/webm;codecs=opus")).toBe("webm");
    expect(extensionForAudioMime("audio/ogg;codecs=opus")).toBe("ogg");
    expect(extensionForAudioMime("audio/mp4")).toBe("m4a");
    expect(extensionForAudioMime("audio/mpeg")).toBe("mp3");
    expect(extensionForAudioMime("audio/wav")).toBe("wav");
    expect(extensionForAudioMime("audio/flac")).toBe("flac");
    expect(extensionForAudioMime("audio/3gpp")).toBe("3gp");
    expect(extensionForAudioMime("")).toBe("webm");
  });

  it("formats recording filenames, sanitized names, and timer durations cleanly", () => {
    const fixedDate = new Date(2026, 11, 18, 2, 5, 9);
    expect(buildRecordingFilename("webm", fixedDate)).toBe("Recording 2026-12-18 02-05-09.webm");
    expect(buildRecordingFilename(".M4A", fixedDate)).toBe("Recording 2026-12-18 02-05-09.m4a");

    expect(sanitizeAudioFilename("C:\\Users\\me\\kalama:1?.mp3", "mp3")).toBe("kalama 1.mp3");
    expect(sanitizeAudioFilename("pronunciation", "ogg")).toBe("pronunciation.ogg");
    expect(sanitizeAudioFilename("   ", "wav")).toMatch(/^Recording \d{4}-\d{2}-\d{2} \d{2}-\d{2}-\d{2}\.wav$/);

    expect(formatDuration(-500)).toBe("00:00");
    expect(formatDuration(0)).toBe("00:00");
    expect(formatDuration(5_900)).toBe("00:05");
    expect(formatDuration(65_000)).toBe("01:05");
    expect(formatDuration(754_000)).toBe("12:34");
  });

  it("saves audio attachments through Obsidian's attachment resolver and inserts embeds", async () => {
    const { app, created, createdFolders } = createMockApp({ attachmentDir: "Attachments" });
    const bytes = new Uint8Array([10, 20, 30]).buffer;
    const file = await saveAudioAttachment(app, bytes, "Recording 2026-12-18 02-05-09.webm", "Words/kalama.md");

    expect(file.path).toBe("Attachments/Recording 2026-12-18 02-05-09.webm");
    expect(createdFolders).toEqual(["Attachments"]);
    expect(created.get(file.path)?.byteLength).toBe(3);

    const replaceSelection = vi.fn();
    const focus = vi.fn();
    const editor = { replaceSelection, focus } as unknown as Editor;

    const embed = insertAudioEmbed(app, editor, file, "Words/kalama.md");
    expect(embed).toBe("![[Recording 2026-12-18 02-05-09.webm]]");
    expect(replaceSelection).toHaveBeenCalledWith("![[Recording 2026-12-18 02-05-09.webm]]");
    expect(focus).toHaveBeenCalledTimes(1);

    // Markdown-link style also embeds cleanly without double exclamation marks
    const md = createMockApp({ markdownLinkStyle: "markdown" });
    expect(formatAudioEmbed(md.app, file, "Words/kalama.md")).toBe(
      "![Recording 2026-12-18 02-05-09.webm](Attachments/Recording%202026-12-18%2002-05-09.webm)"
    );
  });

  it("saves audio into the configured audioFolder and deduplicates colliding filenames", async () => {
    expect(normalizeAudioFolder("Audio")).toBe("Audio");
    expect(normalizeAudioFolder(" /Media/Recordings/ ")).toBe("Media/Recordings");
    expect(normalizeAudioFolder("../Audio/./Clips")).toBe("Audio/Clips");
    expect(normalizeAudioFolder("   ")).toBe("");

    const { app, created, createdFolders } = createMockApp({ attachmentDir: "Attachments" });
    const bytes = new Uint8Array([1, 2, 3]).buffer;

    const first = await saveAudioAttachment(app, bytes, "Recording 2026-12-18 02-05-09.webm", "Words/kalama.md", "Audio");
    const second = await saveAudioAttachment(app, bytes, "Recording 2026-12-18 02-05-09.webm", "Words/kalama.md", "Audio");

    expect(first.path).toBe("Audio/Recording 2026-12-18 02-05-09.webm");
    expect(second.path).toBe("Audio/Recording 2026-12-18 02-05-09 2.webm");
    expect(createdFolders).toEqual(["Audio"]);
    expect(created.has(first.path)).toBe(true);
    expect(created.has(second.path)).toBe(true);
    expect((app.fileManager.getAvailablePathForAttachment as any)).not.toHaveBeenCalled();
  });

  it("exposes and updates the Audio recordings folder in plugin settings", async () => {
    const saveSettings = vi.fn(async () => {});
    const restart = vi.fn(async () => {});
    const plugin = {
      app: {},
      manifest: { version: "1.0.7" },
      settings: { ...DEFAULT_SETTINGS },
      saveSettings,
      lexurgy: { restart },
      fontManager: { list: () => [], attachDocument: () => {}, onChange: () => () => {} },
    };
    const tab = new LangscapeSettingTab(plugin as any);
    expect(tab.getControlValue("audioFolder")).toBe("Audio");

    await tab.setControlValue("audioFolder", " /Media/Voice/ ");
    expect(plugin.settings.audioFolder).toBe("Media/Voice");
    expect(saveSettings).toHaveBeenCalledTimes(1);
    expect(restart).not.toHaveBeenCalled();

    await tab.setControlValue("audioFolder", "   ");
    expect(plugin.settings.audioFolder).toBe("");
  });

  it("lists only audio files in the vault", async () => {
    const root = new TFolder("/");
    const audioDir = new TFolder("Audio");
    audioDir.parent = root;
    const note = new TFile("Word.md");
    note.parent = root;
    const clip = new TFile("Audio/kalama.webm");
    clip.parent = audioDir;
    const mp3 = new TFile("Audio/greeting.mp3");
    mp3.parent = audioDir;
    audioDir.children.push(clip, mp3);
    root.children.push(note, audioDir);

    const vault = {
      configDir: ".obsidian",
      getRoot: () => root,
      adapter: { stat: async () => null },
    };
    const found = await listVaultAudioFiles(vault as any);
    expect(found.map((f) => f.path)).toEqual(["Audio/greeting.mp3", "Audio/kalama.webm"]);
  });
});

describe("AudioRecorderModal", () => {
  it("records from the microphone, previews, saves to vault attachments, and inserts", async () => {
    const { app, created } = createMockApp({ attachmentDir: "Attachments" });
    const { stream, stopTrack } = createFakeStream();
    const getUserMedia = vi.fn(async () => stream);
    let recorderRef: FakeMediaRecorder | null = null;
    const onInserted = vi.fn();

    const createObjectURL = vi.fn(() => "blob:recording-1");
    const revokeObjectURL = vi.fn();
    vi.stubGlobal("URL", { ...URL, createObjectURL, revokeObjectURL });

    const modal = new AudioRecorderModal(app, {
      sourcePath: "Lexicon/kalama.md",
      audioFolder: "Audio",
      onInserted,
      getUserMedia,
      isTypeSupported: (mime) => mime === "audio/webm;codecs=opus",
      createMediaRecorder: (s, opts) => {
        recorderRef = new FakeMediaRecorder(s, opts, new Uint8Array([9, 8, 7, 6]));
        return recorderRef as unknown as MediaRecorder;
      },
      now: () => new Date(2026, 11, 18, 9, 30, 0),
    });

    modal.open();
    expect(modal.contentEl.querySelector(".langscape-audio-timer")?.textContent).toBe("00:00");
    const startBtn = modal.contentEl.querySelector<HTMLButtonElement>(".langscape-audio-record-btn");
    expect(startBtn).not.toBeNull();
    expect(startBtn?.classList.contains("is-recording")).toBe(false);

    // Start recording
    startBtn!.click();
    await flushMicrotasks();

    expect(getUserMedia).toHaveBeenCalledWith({ audio: true });
    expect((recorderRef as FakeMediaRecorder | null)?.start).toHaveBeenCalledTimes(1);
    const stopBtn = modal.contentEl.querySelector<HTMLButtonElement>(".langscape-audio-record-btn");
    expect(stopBtn?.classList.contains("is-recording")).toBe(true);
    expect(modal.contentEl.querySelector(".langscape-audio-live-dot")).not.toBeNull();

    // Stop recording -> enters preview state and stops mic track immediately
    stopBtn!.click();
    expect(stopTrack).toHaveBeenCalledTimes(1);
    const previewAudio = modal.contentEl.querySelector<HTMLAudioElement>("audio.langscape-audio-preview");
    expect(previewAudio?.src).toContain("blob:recording-1");

    // Click Insert -> saves binary file and invokes onInserted
    const insertBtn = modal.contentEl.querySelector<HTMLButtonElement>(".langscape-audio-actions .mod-cta");
    expect(insertBtn?.textContent).toBe("Insert");
    insertBtn!.click();

    await vi.waitFor(() => {
      expect(created.has("Audio/Recording 2026-12-18 09-30-00.webm")).toBe(true);
    });
    expect(created.get("Audio/Recording 2026-12-18 09-30-00.webm")?.byteLength).toBe(4);
    expect(onInserted).toHaveBeenCalledTimes(1);
    expect(onInserted.mock.calls[0][0].path).toBe("Audio/Recording 2026-12-18 09-30-00.webm");
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:recording-1");
  });

  it("supports Record again without saving the discarded take", async () => {
    const { app, created } = createMockApp();
    const { stream } = createFakeStream();
    const revokeObjectURL = vi.fn();
    vi.stubGlobal("URL", {
      ...URL,
      createObjectURL: vi.fn(() => "blob:take-1"),
      revokeObjectURL,
    });

    const modal = new AudioRecorderModal(app, {
      sourcePath: "Note.md",
      onInserted: vi.fn(),
      getUserMedia: async () => stream,
      isTypeSupported: (mime) => mime === "audio/webm",
      createMediaRecorder: (s, opts) => new FakeMediaRecorder(s, opts) as unknown as MediaRecorder,
    });

    modal.open();
    modal.contentEl.querySelector<HTMLButtonElement>(".langscape-audio-record-btn")!.click();
    await flushMicrotasks();
    modal.contentEl.querySelector<HTMLButtonElement>(".langscape-audio-record-btn")!.click();

    const retryBtn = modal.contentEl.querySelector<HTMLButtonElement>(".langscape-audio-actions button:not(.mod-cta)");
    expect(retryBtn?.textContent).toBe("Record again");
    retryBtn!.click();

    expect(revokeObjectURL).toHaveBeenCalledWith("blob:take-1");
    expect(modal.contentEl.querySelector(".langscape-audio-record-btn")).not.toBeNull();
    expect(modal.contentEl.querySelector(".langscape-audio-timer")?.textContent).toBe("00:00");
    expect(created.size).toBe(0);
    modal.close();
  });

  it("shows a friendly error on denied mic permission or empty recording", async () => {
    const { app } = createMockApp();
    const denied = new Error("Permission denied");
    denied.name = "NotAllowedError";

    const modal1 = new AudioRecorderModal(app, {
      sourcePath: "Note.md",
      onInserted: vi.fn(),
      getUserMedia: async () => {
        throw denied;
      },
      createMediaRecorder: (s, opts) => new FakeMediaRecorder(s, opts) as unknown as MediaRecorder,
    });
    modal1.open();
    modal1.contentEl.querySelector<HTMLButtonElement>(".langscape-audio-record-btn")!.click();
    await flushMicrotasks();
    expect(modal1.contentEl.querySelector(".langscape-audio-error")?.textContent).toBe(
      "Microphone access was denied."
    );
    modal1.close();

    // Empty 0-byte recording
    const { stream } = createFakeStream();
    const modal2 = new AudioRecorderModal(app, {
      sourcePath: "Note.md",
      onInserted: vi.fn(),
      getUserMedia: async () => stream,
      isTypeSupported: (mime) => mime === "audio/webm",
      createMediaRecorder: (s, opts) =>
        new FakeMediaRecorder(s, opts, new Uint8Array(0)) as unknown as MediaRecorder,
    });
    modal2.open();
    modal2.contentEl.querySelector<HTMLButtonElement>(".langscape-audio-record-btn")!.click();
    await flushMicrotasks();
    modal2.contentEl.querySelector<HTMLButtonElement>(".langscape-audio-record-btn")!.click();
    expect(modal2.contentEl.querySelector(".langscape-audio-error")?.textContent).toContain(
      "No audio was captured"
    );
    modal2.close();
  });

  it("releases microphone tracks if closed while recording or while getUserMedia is pending", async () => {
    const { app } = createMockApp();
    const onInserted = vi.fn();

    // Case 1: closed mid-recording
    const first = createFakeStream();
    const modal1 = new AudioRecorderModal(app, {
      sourcePath: "Note.md",
      onInserted,
      getUserMedia: async () => first.stream,
      isTypeSupported: (mime) => mime === "audio/webm",
      createMediaRecorder: (s, opts) => new FakeMediaRecorder(s, opts) as unknown as MediaRecorder,
    });
    modal1.open();
    modal1.contentEl.querySelector<HTMLButtonElement>(".langscape-audio-record-btn")!.click();
    await flushMicrotasks();
    modal1.close();
    expect(first.stopTrack).toHaveBeenCalledTimes(1);
    expect(onInserted).not.toHaveBeenCalled();

    // Case 2: closed while getUserMedia is still resolving
    const second = createFakeStream();
    let resolveMic!: (stream: MediaStream) => void;
    const modal2 = new AudioRecorderModal(app, {
      sourcePath: "Note.md",
      onInserted,
      getUserMedia: () => new Promise<MediaStream>((resolve) => { resolveMic = resolve; }),
      createMediaRecorder: (s, opts) => new FakeMediaRecorder(s, opts) as unknown as MediaRecorder,
    });
    modal2.open();
    modal2.contentEl.querySelector<HTMLButtonElement>(".langscape-audio-record-btn")!.click();
    modal2.close();
    resolveMic(second.stream);
    await flushMicrotasks();
    expect(second.stopTrack).toHaveBeenCalledTimes(1);
  });

  it("keeps the recording intact for retry if saving fails", async () => {
    const { app } = createMockApp({ createBinaryError: new Error("Disk full") });
    const { stream } = createFakeStream();
    const onInserted = vi.fn();
    const modal = new AudioRecorderModal(app, {
      sourcePath: "Note.md",
      onInserted,
      getUserMedia: async () => stream,
      isTypeSupported: (mime) => mime === "audio/webm",
      createMediaRecorder: (s, opts) => new FakeMediaRecorder(s, opts) as unknown as MediaRecorder,
    });

    modal.open();
    modal.contentEl.querySelector<HTMLButtonElement>(".langscape-audio-record-btn")!.click();
    await flushMicrotasks();
    modal.contentEl.querySelector<HTMLButtonElement>(".langscape-audio-record-btn")!.click();
    modal.contentEl.querySelector<HTMLButtonElement>(".langscape-audio-actions .mod-cta")!.click();

    await vi.waitFor(() => {
      expect(modal.contentEl.querySelector(".langscape-audio-error")?.textContent).toContain(
        "Disk full"
      );
    });
    expect(onInserted).not.toHaveBeenCalled();
    expect(modal.contentEl.querySelector(".langscape-audio-actions .mod-cta")).not.toBeNull();
    modal.close();
  });

  it("supports Space to start/stop and Enter to insert", async () => {
    const { app, created } = createMockApp();
    const { stream } = createFakeStream();
    const onInserted = vi.fn();
    const modal = new AudioRecorderModal(app, {
      sourcePath: "Note.md",
      onInserted,
      getUserMedia: async () => stream,
      isTypeSupported: (mime) => mime === "audio/webm",
      createMediaRecorder: (s, opts) => new FakeMediaRecorder(s, opts) as unknown as MediaRecorder,
      now: () => new Date(2026, 11, 18, 10, 0, 0),
    });

    modal.open();
    document.dispatchEvent(new KeyboardEvent("keydown", { key: " ", code: "Space", bubbles: true }));
    await flushMicrotasks();
    expect(modal.contentEl.querySelector(".langscape-audio-record-btn.is-recording")).not.toBeNull();

    document.dispatchEvent(new KeyboardEvent("keydown", { key: " ", code: "Space", bubbles: true }));
    expect(modal.contentEl.querySelector(".langscape-audio-actions .mod-cta")).not.toBeNull();

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    await vi.waitFor(() => {
      expect(created.has("Recording 2026-12-18 10-00-00.webm")).toBe(true);
    });
    expect(onInserted).toHaveBeenCalledTimes(1);
  });
});

describe("AudioFilePickerModal", () => {
  it("lists, filters, keyboard-navigates, and selects vault audio files", async () => {
    const { app } = createMockApp();
    const files = [
      new TFile("Audio/kalama.webm"),
      new TFile("Pronunciations/toki.mp3"),
    ] as unknown as ObsidianTFile[];
    const onSelect = vi.fn();

    const modal = new AudioFilePickerModal(app, {
      sourcePath: "Note.md",
      onSelect,
      listAudioFiles: async () => files,
    });
    modal.open();
    await flushMicrotasks();

    const rows = modal.contentEl.querySelectorAll(".langscape-audio-picker-row");
    expect(rows.length).toBe(2);

    const search = modal.contentEl.querySelector<HTMLInputElement>(".langscape-audio-picker-search")!;
    search.value = "toki";
    search.dispatchEvent(new Event("input"));

    const filteredRows = modal.contentEl.querySelectorAll(".langscape-audio-picker-row");
    expect(filteredRows.length).toBe(1);
    expect(filteredRows[0].textContent).toContain("toki.mp3");
    expect(filteredRows[0].textContent).toContain("Pronunciations");

    search.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
    expect(onSelect).toHaveBeenCalledWith(files[1]);
  });

  it("imports an audio file chosen from the device into vault attachments", async () => {
    const { app, created } = createMockApp({ attachmentDir: "Attachments" });
    const onSelect = vi.fn();

    const modal = new AudioFilePickerModal(app, {
      sourcePath: "Words/entry.md",
      onSelect,
      listAudioFiles: async () => [],
    });
    modal.open();
    await flushMicrotasks();

    // Empty vault shows Choose from device CTA
    expect(modal.contentEl.querySelector(".langscape-audio-picker-empty .mod-cta")).not.toBeNull();

    const fileInput = modal.contentEl.querySelector<HTMLInputElement>("input[type='file']")!;
    const picked = new File([new Uint8Array([42, 43, 44])], "vowel.mp3", { type: "audio/mpeg" });
    Object.defineProperty(fileInput, "files", { value: [picked], configurable: true });
    fileInput.dispatchEvent(new Event("change"));

    await vi.waitFor(() => {
      expect(created.has("Attachments/vowel.mp3")).toBe(true);
    });
    expect(created.get("Attachments/vowel.mp3")?.byteLength).toBe(3);
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect.mock.calls[0][0].path).toBe("Attachments/vowel.mp3");
  });

  it("previews vault audio without closing and stops playback on close", async () => {
    const { app } = createMockApp();
    const files = [new TFile("Audio/kalama.webm")] as unknown as ObsidianTFile[];
    const onSelect = vi.fn();

    const playSpy = vi
      .spyOn(HTMLMediaElement.prototype, "play")
      .mockImplementation(() => Promise.resolve());
    const pauseSpy = vi
      .spyOn(HTMLMediaElement.prototype, "pause")
      .mockImplementation(() => {});

    const modal = new AudioFilePickerModal(app, {
      sourcePath: "Note.md",
      onSelect,
      listAudioFiles: async () => files,
    });
    modal.open();
    await flushMicrotasks();

    const previewBtn = modal.contentEl.querySelector<HTMLButtonElement>(".langscape-audio-preview-btn")!;
    previewBtn.click();
    expect(playSpy).toHaveBeenCalledTimes(1);
    expect(onSelect).not.toHaveBeenCalled();

    modal.close();
    expect(pauseSpy).toHaveBeenCalled();
  });
});
