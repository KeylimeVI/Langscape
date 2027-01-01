import { App, Modal, Notice, setIcon, type TFile } from "obsidian";
import { t } from "../i18n";
import { describeError } from "../utils/errors";
import {
  AUDIO_FILE_ACCEPT,
  extensionForAudioMime,
  listVaultAudioFiles,
  readBlobAsArrayBuffer,
  sanitizeAudioFilename,
  saveAudioAttachment,
} from "./media";

export interface AudioFilePickerOptions {
  sourcePath: string;
  audioFolder?: string;
  onSelect: (file: TFile) => void;
  listAudioFiles?: () => Promise<TFile[]>;
}

function parentFolderLabel(file: TFile): string {
  const slash = file.path.lastIndexOf("/");
  return slash > 0 ? file.path.slice(0, slash) : "";
}

function audioFileName(file: TFile): string {
  return file.name || file.path.split("/").pop() || file.path;
}

export class AudioFilePickerModal extends Modal {
  private closed = false;
  private loading = true;
  private importing = false;
  private files: TFile[] = [];
  private query = "";
  private activeIndex = 0;

  private searchInput: HTMLInputElement | null = null;
  private fileInput: HTMLInputElement | null = null;
  private deviceBtn: HTMLButtonElement | null = null;
  private listEl: HTMLElement | null = null;

  private previewAudio: HTMLAudioElement | null = null;
  private playingPath: string | null = null;

  constructor(
    app: App,
    private readonly options: AudioFilePickerOptions
  ) {
    super(app);
  }

  onOpen(): void {
    const { contentEl } = this;
    this.modalEl?.addClass("langscape-audio-picker-modal-shell");
    contentEl.empty();
    contentEl.addClass("langscape-audio-picker-modal");
    contentEl.createEl("h2", { text: t("audio.picker.title") });

    const toolbar = contentEl.createDiv({ cls: "langscape-audio-picker-toolbar" });
    this.searchInput = toolbar.createEl("input", {
      cls: "langscape-audio-picker-search",
      attr: {
        type: "search",
        placeholder: t("audio.picker.searchPlaceholder"),
        "aria-label": t("audio.picker.searchPlaceholder"),
      },
    });
    this.searchInput.addEventListener("input", () => {
      this.query = this.searchInput?.value.trim().toLowerCase() ?? "";
      this.activeIndex = 0;
      this.renderList();
    });
    this.searchInput.addEventListener("keydown", (event) => this.handleSearchKeyDown(event));

    this.deviceBtn = toolbar.createEl("button", {
      cls: "langscape-audio-device-btn",
      attr: { type: "button" },
    });
    const iconSpan = this.deviceBtn.createSpan({ cls: "langscape-audio-device-icon" });
    setIcon(iconSpan, "folder-open");
    this.deviceBtn.createSpan({ text: t("audio.picker.fromDevice") });
    this.deviceBtn.addEventListener("click", () => this.openDevicePicker());

    this.fileInput = contentEl.createEl("input", {
      cls: "langscape-audio-hidden-input",
      attr: {
        type: "file",
        accept: AUDIO_FILE_ACCEPT,
        tabindex: "-1",
        "aria-hidden": "true",
      },
    });
    this.fileInput.addEventListener("change", () => {
      const picked = this.fileInput?.files?.[0];
      if (this.fileInput) this.fileInput.value = "";
      if (picked) void this.importDeviceFile(picked);
    });

    this.listEl = contentEl.createDiv({ cls: "langscape-audio-picker-list" });
    this.renderList();
    void this.loadVaultFiles();

    const win = contentEl.ownerDocument.defaultView ?? window;
    win.setTimeout(() => {
      if (!this.closed) this.searchInput?.focus();
    }, 0);
  }

  onClose(): void {
    this.closed = true;
    this.stopPreview();
    this.searchInput = null;
    this.fileInput = null;
    this.deviceBtn = null;
    this.listEl = null;
    this.contentEl.empty();
  }

  private async loadVaultFiles(): Promise<void> {
    try {
      const loader =
        this.options.listAudioFiles ?? (() => listVaultAudioFiles(this.app.vault));
      const files = await loader();
      if (this.closed) return;
      this.files = files;
    } catch {
      if (this.closed) return;
      this.files = [];
    } finally {
      if (!this.closed) {
        this.loading = false;
        this.renderList();
      }
    }
  }

  private filteredFiles(): TFile[] {
    if (!this.query) return this.files;
    return this.files.filter(
      (file) =>
        audioFileName(file).toLowerCase().includes(this.query) ||
        file.path.toLowerCase().includes(this.query)
    );
  }

  private handleSearchKeyDown(event: KeyboardEvent): void {
    const matches = this.filteredFiles();
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (matches.length === 0) return;
      this.activeIndex =
        (this.activeIndex + (event.key === "ArrowDown" ? 1 : -1) + matches.length) %
        matches.length;
      this.renderList();
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      const chosen = matches[this.activeIndex];
      if (chosen) this.chooseFile(chosen);
    }
  }

  private renderList(): void {
    const list = this.listEl;
    if (!list || this.closed) return;
    list.empty();

    if (this.loading) {
      list.createDiv({ cls: "langscape-empty", text: t("audio.picker.loading") });
      return;
    }

    const matches = this.filteredFiles();
    if (matches.length === 0) {
      const empty = list.createDiv({ cls: "langscape-audio-picker-empty" });
      empty.createDiv({
        cls: "langscape-empty",
        text:
          this.files.length === 0
            ? t("audio.picker.emptyVault")
            : t("audio.picker.noMatches"),
      });
      if (this.files.length === 0) {
        const cta = empty.createEl("button", {
          cls: "mod-cta",
          text: t("audio.picker.chooseFromDevice"),
          attr: { type: "button" },
        });
        cta.disabled = this.importing;
        cta.addEventListener("click", () => this.openDevicePicker());
      }
      return;
    }

    if (this.activeIndex >= matches.length) {
      this.activeIndex = Math.max(0, matches.length - 1);
    }

    matches.forEach((file, index) => {
      const displayName = audioFileName(file);
      const row = list.createDiv({
        cls:
          index === this.activeIndex
            ? "langscape-audio-picker-row is-active"
            : "langscape-audio-picker-row",
      });
      if (index === this.activeIndex && typeof row.scrollIntoView === "function") {
        row.scrollIntoView({ block: "nearest" });
      }

      const isPlaying = this.playingPath === file.path;
      const previewBtn = row.createEl("button", {
        cls: isPlaying
          ? "langscape-audio-preview-btn is-playing"
          : "langscape-audio-preview-btn",
        attr: {
          type: "button",
          "aria-label": isPlaying
            ? t("audio.picker.pausePreview", { name: displayName })
            : t("audio.picker.playPreview", { name: displayName }),
        },
      });
      setIcon(previewBtn, isPlaying ? "pause" : "play");
      previewBtn.addEventListener("click", (event) => {
        event.stopPropagation();
        this.togglePreview(file);
      });

      const meta = row.createDiv({ cls: "langscape-audio-picker-meta" });
      meta.createDiv({ cls: "langscape-audio-picker-name", text: displayName });
      const folder = parentFolderLabel(file);
      if (folder) {
        meta.createDiv({ cls: "langscape-audio-picker-folder", text: folder });
      }

      row.addEventListener("mouseenter", () => {
        if (this.activeIndex === index) return;
        this.activeIndex = index;
        list.querySelectorAll(".langscape-audio-picker-row.is-active").forEach((el) => {
          el.removeClass("is-active");
        });
        row.addClass("is-active");
      });
      row.addEventListener("click", () => this.chooseFile(file));
    });
  }

  private openDevicePicker(): void {
    if (this.importing || !this.fileInput) return;
    this.fileInput.value = "";
    this.fileInput.click();
  }

  private async importDeviceFile(file: File): Promise<void> {
    if (this.closed || this.importing) return;
    this.importing = true;
    if (this.deviceBtn) this.deviceBtn.disabled = true;

    try {
      const buffer = await readBlobAsArrayBuffer(file);
      const filename = sanitizeAudioFilename(file.name, extensionForAudioMime(file.type));
      const saved = await saveAudioAttachment(
        this.app,
        buffer,
        filename,
        this.options.sourcePath,
        this.options.audioFolder
      );
      if (this.closed) return;
      this.chooseFile(saved);
    } catch (error) {
      if (this.closed) return;
      this.importing = false;
      if (this.deviceBtn) this.deviceBtn.disabled = false;
      new Notice(t("audio.saveFailed", { error: describeError(error) }));
    }
  }

  private togglePreview(file: TFile): void {
    if (this.playingPath === file.path) {
      this.stopPreview();
      this.renderList();
      return;
    }

    if (typeof this.app.vault?.getResourcePath !== "function") return;

    this.stopPreview();
    const audio = createEl("audio");
    if (audio.ownerDocument !== this.contentEl.ownerDocument) {
      this.contentEl.ownerDocument.adoptNode(audio);
    }
    audio.src = this.app.vault.getResourcePath(file);
    audio.addEventListener("ended", () => {
      if (this.playingPath === file.path) {
        this.stopPreview();
        this.renderList();
      }
    });
    audio.addEventListener("error", () => {
      if (this.playingPath === file.path) {
        this.stopPreview();
        this.renderList();
      }
    });
    this.previewAudio = audio;
    this.playingPath = file.path;
    this.renderList();
    void audio.play().catch(() => {
      if (this.playingPath === file.path) {
        this.stopPreview();
        this.renderList();
      }
    });
  }

  private stopPreview(): void {
    if (this.previewAudio) {
      try {
        this.previewAudio.pause();
        this.previewAudio.src = "";
      } catch {
        // Ignore cleanup errors.
      }
      this.previewAudio = null;
    }
    this.playingPath = null;
  }

  private chooseFile(file: TFile): void {
    if (this.closed) return;
    this.stopPreview();
    this.close();
    this.options.onSelect(file);
  }
}
