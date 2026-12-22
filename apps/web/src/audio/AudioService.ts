import { cues, type AudioCue } from "./cues";
import { readAudio, type AudioSettings } from "./audio-settings";

export type AudioScene =
  | "menu"
  | "universe"
  | "lobby"
  | "draft"
  | "match"
  | "conquest"
  | "victory"
  | "defeat";
export type LoopAssets = Partial<
  Record<
    AudioScene,
    {
      music?: (signal: AbortSignal) => Promise<ArrayBuffer>;
      atmosphere?: (signal: AbortSignal) => Promise<ArrayBuffer>;
    }
  >
>;
type Track = { source: AudioBufferSourceNode; envelope: GainNode };
type Background = "music" | "atmosphere";
const fadeSeconds = 0.28;

export class AudioService {
  private context?: AudioContext;
  private buses?: Record<"master" | "music" | "effects" | "ui", GainNode>;
  private settings = readAudio();
  private cueStarted = new Map<AudioCue, number>();
  private notes = new Set<OscillatorNode>();
  private tracks: Partial<Record<Background, Track>> = {};
  private scene: AudioScene = "menu";
  private loading?: AbortController;
  private resume?: Promise<void>;
  // A UI click must never silence a game event that arrives in the same frame.
  private nextCue = { ui: 0, effects: 0 };
  private generation = 0;

  constructor(private readonly assets: LoopAssets = {}) {}

  get audible() {
    return (
      this.settings.enabled && !this.settings.muted && this.settings.master > 0
    );
  }

  configure(settings: AudioSettings) {
    this.settings = settings;
    if (!this.audible) {
      this.stopNotes();
      this.stopTracks();
    }
    if (!settings.music) this.stopTracks();
    const context = this.context;
    if (!context || !this.buses) return;
    for (const channel of ["master", "ui", "effects", "music"] as const) {
      const value = this.audible ? settings[channel] / 100 : 0;
      this.buses[channel].gain.setTargetAtTime(
        value,
        context.currentTime,
        0.025,
      );
    }
    if (this.audible && context.state === "running") this.startTracks();
  }

  async unlock() {
    if (!this.audible || document.hidden || typeof AudioContext !== "function")
      return false;
    try {
      if (!this.context) {
        const context = new AudioContext();
        const master = context.createGain();
        const createBus = () => {
          const bus = context.createGain();
          bus.connect(master);
          return bus;
        };
        master.connect(context.destination);
        this.context = context;
        this.buses = {
          master,
          ui: createBus(),
          effects: createBus(),
          music: createBus(),
        };
        for (const channel of ["master", "ui", "effects", "music"] as const)
          this.buses[channel].gain.value = this.settings[channel] / 100;
      }
      const context = this.context;
      if (context.state !== "running") {
        this.resume ??= context.resume().finally(() => {
          this.resume = undefined;
        });
        await this.resume;
      }
      const ready =
        this.context === context && context.state === "running" && this.audible;
      if (ready) this.startTracks();
      return ready;
    } catch {
      return false;
    }
  }

  // Capture the current foreground session when scheduling deferred feedback.
  cueForCurrentView(cue: AudioCue) {
    const generation = this.generation;
    const enabled = this.audible && !document.hidden;
    return () => {
      if (enabled && generation === this.generation) void this.play(cue);
    };
  }

  async play(cue: AudioCue) {
    const generation = this.generation;
    const { channel, tones } = cues[cue];
    if (!this.settings[channel] || !(await this.unlock())) return false;
    const context = this.context;
    const bus = this.buses?.[channel];
    if (
      !context ||
      !bus ||
      document.hidden ||
      !this.audible ||
      generation !== this.generation ||
      !this.settings[channel]
    )
      return false;
    // Fast local acknowledgements still follow the selection tone.
    const start =
      cue === "answerLocked" && this.cueStarted.has("answerSelected")
        ? Math.max(context.currentTime, this.nextCue.effects)
        : context.currentTime;
    if (
      start < this.nextCue[channel] ||
      start - (this.cueStarted.get(cue) ?? -1) < 0.1 ||
      this.notes.size + tones.length > 12
    )
      return false;
    this.cueStarted.set(cue, start);
    this.nextCue[channel] = start + 0.055;
    try {
      for (const [frequency, at, length] of tones) {
        const oscillator = context.createOscillator();
        const envelope = context.createGain();
        const onset = start + at;
        const ui = channel === "ui";
        oscillator.type = ui && frequency < 500 ? "triangle" : "sine";
        // A small pitch drop gives the onset a tactile click. Keep the
        // game notes steady so answers and time warnings remain distinct.
        if (ui) {
          oscillator.frequency.setValueAtTime(frequency * 1.14, onset);
          oscillator.frequency.exponentialRampToValueAtTime(
            frequency,
            onset + 0.009,
          );
        } else oscillator.frequency.value = frequency;
        envelope.gain.setValueAtTime(0.001, onset);
        envelope.gain.exponentialRampToValueAtTime(
          ui ? 0.095 : 0.14,
          onset + (ui ? 0.004 : 0.012),
        );
        envelope.gain.exponentialRampToValueAtTime(0.001, onset + length);
        oscillator.connect(envelope).connect(bus);
        this.notes.add(oscillator);
        oscillator.onended = () => {
          this.notes.delete(oscillator);
          oscillator.disconnect();
          envelope.disconnect();
        };
        oscillator.start(onset);
        oscillator.stop(onset + length);
      }
      return true;
    } catch {
      return false;
    }
  }

  setScene(scene: AudioScene) {
    if (scene === this.scene) return;
    this.scene = scene;
    this.stopTracks();
    this.startTracks();
  }

  setVisible(visible: boolean) {
    if (visible) {
      if (this.context && this.audible) void this.unlock();
      return;
    }
    this.stopNotes();
    this.stopTracks();
    void this.context?.suspend().catch(() => {});
  }

  release() {
    this.stopNotes();
    this.stopTracks();
    for (const note of this.notes) note.disconnect();
    this.notes.clear();
    const context = this.context;
    this.context = undefined;
    this.buses = undefined;
    this.resume = undefined;
    void context?.close().catch(() => {});
  }

  private stopNotes() {
    this.generation++;
    // Suspended contexts can retain their clock position. Cancelled notes
    // must not suppress the first legitimate cue after focus or unmute.
    this.nextCue = { ui: 0, effects: 0 };
    this.cueStarted.clear();
    for (const oscillator of this.notes) {
      try {
        oscillator.stop();
      } catch {
        /* The note may have just ended. */
      }
    }
  }

  private stopTracks() {
    this.loading?.abort();
    this.loading = undefined;
    const now = this.context?.currentTime ?? 0;
    for (const { source, envelope } of Object.values(this.tracks)) {
      envelope.gain.cancelScheduledValues(now);
      envelope.gain.setTargetAtTime(0, now, 0.06);
      source.stop(now + fadeSeconds);
    }
    this.tracks = {};
  }

  private startTracks() {
    const assets = this.assets[this.scene];
    const context = this.context;
    const bus = this.buses?.music;
    if (
      !assets ||
      !context ||
      !bus ||
      !this.audible ||
      !this.settings.music ||
      context.state !== "running" ||
      document.hidden ||
      this.loading ||
      Object.keys(this.tracks).length
    )
      return;
    const controller = new AbortController();
    this.loading = controller;
    void Promise.allSettled(
      (["music", "atmosphere"] as const).map(async (channel) => {
        const load = assets[channel];
        if (!load) return;
        const data = await load(controller.signal);
        if (controller.signal.aborted) return;
        const buffer = await context.decodeAudioData(data);
        if (controller.signal.aborted || this.context !== context) return;
        const source = context.createBufferSource();
        const envelope = context.createGain();
        source.loop = true;
        source.buffer = buffer;
        envelope.gain.value = 0;
        source.connect(envelope).connect(bus);
        source.onended = () => {
          source.disconnect();
          envelope.disconnect();
        };
        this.tracks[channel] = { source, envelope };
        envelope.gain.linearRampToValueAtTime(
          channel === "music" ? 0.5 : 0.25,
          context.currentTime + fadeSeconds,
        );
        source.start();
      }),
    ).finally(() => {
      if (this.loading === controller) this.loading = undefined;
    });
  }
}

export const audio = new AudioService();
