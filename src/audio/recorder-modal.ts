import { App, Modal, Notice, setIcon, type TFile } from "obsidian";
import { t } from "../i18n";
import { describeError } from "../utils/errors";
import {
  buildRecordingFilename,
  extensionForAudioMime,
  formatDuration,
  pickRecorderFormat,
  readBlobAsArrayBuffer,
  saveAudioAttachment,
} from "./media";

export type RecorderState = "idle" | "starting" | "recording" | "recorded" | "saving";

export interface AudioRecorderModalOptions {
  sourcePath: string;
  audioFolder?: string;
  onInserted: (file: TFile) => void;
  getUserMedia?: (constraints: MediaStreamConstraints) => Promise<MediaStream>;
  createMediaRecorder?: (stream: MediaStream, options?: MediaRecorderOptions) => MediaRecorder;
  isTypeSupported?: (mimeType: string) => boolean;
  now?: () => Date;
}

function describeMicError(error: unknown): string {
  const name = error instanceof Error ? error.name : "";
  if (name === "NotAllowedError" || name === "PermissionDeniedError" || name === "SecurityError") {
    return t("audio.recorder.permissionDenied");
  }
  if (name === "NotFoundError" || name === "DevicesNotFoundError") {
    return t("audio.recorder.noMicrophone");
  }
  if (name === "NotReadableError" || name === "TrackStartError") {
    return t("audio.recorder.microphoneBusy");
  }
  return t("audio.recorder.errorGeneric", { error: describeError(error) });
}

export class AudioRecorderModal extends Modal {
  private state: RecorderState = "idle";
  private closed = false;
  private requestToken = 0;

  private stream: MediaStream | null = null;
  private recorder: MediaRecorder | null = null;
  private chunks: BlobPart[] = [];
  private recordedBlob: Blob | null = null;
  private recordedExtension = "webm";
  private previewUrl: string | null = null;
  private startedAt = 0;
  private elapsedMs = 0;
  private timerId: number | null = null;
  private errorMessage: string | null = null;

  private stageEl: HTMLElement | null = null;
  private timerEl: HTMLElement | null = null;
  private keydownHandler: ((event: KeyboardEvent) => void) | null = null;

  constructor(
    app: App,
    private readonly options: AudioRecorderModalOptions
  ) {
    super(app);
  }

  onOpen(): void {
    const { contentEl } = this;
    this.modalEl?.addClass("langscape-audio-recorder-modal-shell");
    contentEl.empty();
    contentEl.addClass("langscape-audio-recorder-modal");
    contentEl.createEl("h2", { text: t("audio.recorder.title") });
    this.stageEl = contentEl.createDiv({ cls: "langscape-audio-recorder-stage" });

    this.keydownHandler = (event: KeyboardEvent) => this.handleKeyDown(event);
    contentEl.ownerDocument.addEventListener("keydown", this.keydownHandler);

    this.render();
  }

  onClose(): void {
    this.closed = true;
    this.requestToken++;
    if (this.keydownHandler) {
      this.contentEl.ownerDocument.removeEventListener("keydown", this.keydownHandler);
      this.keydownHandler = null;
    }
    this.abortActiveRecorder();
    this.stopStream();
    this.clearTimer();
    this.revokePreviewUrl();
    this.recordedBlob = null;
    this.chunks = [];
    this.stageEl = null;
    this.timerEl = null;
    this.contentEl.empty();
  }

  private hostWindow(): Window {
    return this.contentEl.ownerDocument.defaultView ?? window;
  }

  private handleKeyDown(event: KeyboardEvent): void {
    if (this.closed || event.metaKey || event.ctrlKey || event.altKey) return;
    const target = event.target as HTMLElement | null;
    if (target?.tagName === "AUDIO") return;

    if (event.code === "Space" || event.key === " ") {
      if (this.state === "idle") {
        event.preventDefault();
        void this.startRecording();
      } else if (this.state === "recording") {
        event.preventDefault();
        this.stopRecording();
      }
      return;
    }

    if (event.key === "Enter") {
      if (this.state === "recording") {
        event.preventDefault();
        this.stopRecording();
      } else if (this.state === "recorded" && target?.tagName !== "BUTTON") {
        event.preventDefault();
        void this.insertRecording();
      }
    }
  }

  private render(): void {
    const stage = this.stageEl;
    if (!stage || this.closed) return;
    stage.empty();
    this.timerEl = null;

    const timerRow = stage.createDiv({ cls: "langscape-audio-timer-row" });
    if (this.state === "recording") {
      timerRow.createSpan({ cls: "langscape-audio-live-dot", attr: { "aria-hidden": "true" } });
    }
    this.timerEl = timerRow.createSpan({
      cls: "langscape-audio-timer",
      text: formatDuration(this.elapsedMs),
    });

    if (this.state === "idle" || this.state === "starting" || this.state === "recording") {
      const isRecording = this.state === "recording";
      const isStarting = this.state === "starting";
      const button = stage.createEl("button", {
        cls: isRecording
          ? "langscape-audio-record-btn is-recording"
          : "langscape-audio-record-btn",
        attr: {
          type: "button",
          "aria-label": isRecording
            ? t("audio.recorder.stopAria")
            : t("audio.recorder.startAria"),
        },
      });
      button.disabled = isStarting;
      const iconEl = button.createSpan({ cls: "langscape-audio-record-icon" });
      setIcon(iconEl, isRecording ? "square" : "mic");
      button.addEventListener("click", () => {
        if (this.state === "idle") {
          void this.startRecording();
        } else if (this.state === "recording") {
          this.stopRecording();
        }
      });

      stage.createDiv({
        cls: "langscape-audio-hint langscape-muted",
        text: isStarting
          ? t("audio.recorder.starting")
          : isRecording
            ? t("audio.recorder.recordingHint")
            : t("audio.recorder.readyHint"),
      });

      if (!isStarting) {
        this.hostWindow().setTimeout(() => {
          if (!this.closed && button.isConnected) button.focus();
        }, 0);
      }
    } else {
      const audioEl = stage.createEl("audio", {
        cls: "langscape-audio-preview",
        attr: { controls: "", preload: "metadata" },
      });
      if (this.previewUrl) {
        audioEl.src = this.previewUrl;
      }

      const actions = stage.createDiv({ cls: "langscape-audio-actions" });
      const retryBtn = actions.createEl("button", {
        text: t("audio.recorder.recordAgain"),
        attr: { type: "button" },
      });
      retryBtn.disabled = this.state === "saving";
      retryBtn.addEventListener("click", () => this.resetToIdle());

      const insertBtn = actions.createEl("button", {
        cls: "mod-cta",
        text:
          this.state === "saving"
            ? t("audio.recorder.saving")
            : t("common.insert"),
        attr: { type: "button" },
      });
      insertBtn.disabled = this.state === "saving";
      insertBtn.addEventListener("click", () => {
        void this.insertRecording();
      });

      if (this.state === "recorded") {
        this.hostWindow().setTimeout(() => {
          if (!this.closed && insertBtn.isConnected) insertBtn.focus();
        }, 0);
      }
    }

    if (this.errorMessage) {
      stage.createDiv({
        cls: "langscape-audio-error",
        text: this.errorMessage,
      });
    }
  }

  private async startRecording(): Promise<void> {
    if (this.closed || this.state !== "idle") return;

    const getUserMedia =
      this.options.getUserMedia ??
      (navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === "function"
        ? (constraints: MediaStreamConstraints) => navigator.mediaDevices.getUserMedia(constraints)
        : undefined);
    const createRecorder =
      this.options.createMediaRecorder ??
      (typeof MediaRecorder !== "undefined"
        ? (stream: MediaStream, opts?: MediaRecorderOptions) =>
            opts ? new MediaRecorder(stream, opts) : new MediaRecorder(stream)
        : undefined);

    if (!getUserMedia || !createRecorder) {
      this.errorMessage = t("audio.recorder.unsupported");
      this.render();
      return;
    }

    const token = ++this.requestToken;
    this.errorMessage = null;
    this.elapsedMs = 0;
    this.state = "starting";
    this.render();

    let stream: MediaStream;
    try {
      stream = await getUserMedia({ audio: true });
    } catch (error) {
      if (this.closed || token !== this.requestToken) return;
      this.state = "idle";
      this.errorMessage = describeMicError(error);
      this.render();
      return;
    }

    if (this.closed || token !== this.requestToken) {
      this.stopTracks(stream);
      return;
    }

    const chosenFormat = pickRecorderFormat(this.options.isTypeSupported);
    let recorder: MediaRecorder;
    try {
      recorder = chosenFormat
        ? createRecorder(stream, { mimeType: chosenFormat.mimeType })
        : createRecorder(stream);
    } catch {
      try {
        recorder = createRecorder(stream);
      } catch (error) {
        this.stopTracks(stream);
        this.state = "idle";
        this.errorMessage = describeMicError(error);
        this.render();
        return;
      }
    }

    this.stream = stream;
    this.recorder = recorder;
    this.chunks = [];
    this.recordedBlob = null;
    this.revokePreviewUrl();
    this.recordedExtension =
      chosenFormat?.extension ?? extensionForAudioMime(recorder.mimeType);

    recorder.ondataavailable = (event: BlobEvent) => {
      if (event.data && event.data.size > 0) {
        this.chunks.push(event.data);
      }
    };

    recorder.onerror = (event: Event) => {
      if (this.closed || token !== this.requestToken) return;
      const err = (event as Event & { error?: unknown }).error;
      this.abortActiveRecorder();
      this.stopStream();
      this.clearTimer();
      this.state = "idle";
      this.errorMessage = describeMicError(err ?? new Error("Recording failed"));
      this.render();
    };

    recorder.onstop = () => {
      if (this.closed || token !== this.requestToken) return;
      this.clearTimer();
      this.elapsedMs = Math.max(this.elapsedMs, Date.now() - this.startedAt);
      const mimeType = recorder.mimeType || chosenFormat?.mimeType || "audio/webm";
      this.recordedExtension = extensionForAudioMime(mimeType);
      const blob = new Blob(this.chunks, { type: mimeType });
      this.chunks = [];
      this.recorder = null;
      this.stopStream();

      if (blob.size === 0) {
        this.state = "idle";
        this.elapsedMs = 0;
        this.errorMessage = t("audio.recorder.emptyRecording");
        this.render();
        return;
      }

      this.recordedBlob = blob;
      if (typeof URL.createObjectURL === "function") {
        this.previewUrl = URL.createObjectURL(blob);
      }
      this.state = "recorded";
      this.render();
    };

    for (const track of stream.getAudioTracks?.() ?? []) {
      track.addEventListener?.("ended", () => {
        if (!this.closed && this.state === "recording") {
          this.stopRecording();
        }
      });
    }

    try {
      recorder.start();
    } catch (error) {
      this.abortActiveRecorder();
      this.stopStream();
      this.state = "idle";
      this.errorMessage = describeMicError(error);
      this.render();
      return;
    }

    this.startedAt = Date.now();
    this.elapsedMs = 0;
    this.state = "recording";
    this.render();
    this.timerId = this.hostWindow().setInterval(() => {
      if (this.closed || this.state !== "recording") return;
      this.elapsedMs = Date.now() - this.startedAt;
      if (this.timerEl) {
        this.timerEl.textContent = formatDuration(this.elapsedMs);
      }
    }, 200);
  }

  private stopRecording(): void {
    if (this.state !== "recording" || !this.recorder) return;
    this.clearTimer();
    this.elapsedMs = Math.max(this.elapsedMs, Date.now() - this.startedAt);
    try {
      if (this.recorder.state !== "inactive") {
        this.recorder.stop();
      }
    } catch (error) {
      this.abortActiveRecorder();
      this.stopStream();
      this.state = "idle";
      this.errorMessage = describeMicError(error);
      this.render();
    }
  }

  private resetToIdle(): void {
    if (this.state === "saving") return;
    this.revokePreviewUrl();
    this.recordedBlob = null;
    this.chunks = [];
    this.elapsedMs = 0;
    this.errorMessage = null;
    this.state = "idle";
    this.render();
  }

  private async insertRecording(): Promise<void> {
    if (this.closed || this.state !== "recorded" || !this.recordedBlob) return;
    const blob = this.recordedBlob;
    this.state = "saving";
    this.errorMessage = null;
    this.render();

    try {
      const buffer = await readBlobAsArrayBuffer(blob);
      const filename = buildRecordingFilename(
        this.recordedExtension,
        this.options.now ? this.options.now() : new Date()
      );
      const file = await saveAudioAttachment(
        this.app,
        buffer,
        filename,
        this.options.sourcePath,
        this.options.audioFolder
      );
      if (this.closed) return;
      this.close();
      this.options.onInserted(file);
    } catch (error) {
      if (this.closed) return;
      const message = t("audio.saveFailed", { error: describeError(error) });
      this.state = "recorded";
      this.errorMessage = message;
      new Notice(message);
      this.render();
    }
  }

  private abortActiveRecorder(): void {
    const recorder = this.recorder;
    this.recorder = null;
    if (!recorder) return;
    recorder.ondataavailable = null;
    recorder.onstop = null;
    recorder.onerror = null;
    try {
      if (recorder.state !== "inactive") {
        recorder.stop();
      }
    } catch {
      // Ignore shutdown errors when closing.
    }
  }

  private stopStream(): void {
    const stream = this.stream;
    this.stream = null;
    if (stream) this.stopTracks(stream);
  }

  private stopTracks(stream: MediaStream): void {
    for (const track of stream.getTracks?.() ?? []) {
      try {
        track.stop();
      } catch {
        // Ignore already-stopped tracks.
      }
    }
  }

  private clearTimer(): void {
    if (this.timerId !== null) {
      this.hostWindow().clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  private revokePreviewUrl(): void {
    if (this.previewUrl) {
      if (typeof URL.revokeObjectURL === "function") {
        URL.revokeObjectURL(this.previewUrl);
      }
      this.previewUrl = null;
    }
  }
}
