export const PET_STATES = [
  "booting", "idle", "blink", "sit", "walk", "run", "jump", "fall", "sleep", "wake", "curious",
  "follow_cursor", "eat", "happy", "annoyed", "angry", "scared", "surprised", "dragged", "portal_enter",
  "portal_exit", "metal_control", "heixiu_split", "codex_observe", "codex_thinking", "error_observe",
  "celebrate", "hidden",
] as const;
export type PetStateName = (typeof PET_STATES)[number];

export interface XiaoheiStats { trust: number; affinity: number; curiosity: number; energy: number; satiety: number; spiritPower: number }
export interface PetPosition { displayId?: string; x: number; y: number }
export interface UserSettings {
  autoWalk: boolean; followCursor: boolean; crossDisplayPortal: boolean; heixiuEnabled: boolean; metalEffects: boolean;
  randomBubbles: boolean; lowInterruption: boolean; quietMode: boolean; fullscreenQuiet: boolean; nightRest: boolean;
  alwaysOnTop: boolean; launchAtLogin: boolean; closeToTray: boolean; translateBubbles: boolean; shadows: boolean;
  lowPerformance: boolean; scale: number; frameRate: 30 | 60; bubbleOpacity: number; soundEnabled: boolean; volume: number;
  remindersEnabled: boolean; reminderMinutes: number; eventServerEnabled: boolean; eventPort: number; maxClones: 1 | 2 | 3;
}
export interface SafeEventSummary { type: CodexEventType; timestamp: string; label?: string }
export interface PersistedData {
  schemaVersion: number; stats: XiaoheiStats; petPosition: PetPosition; settings: UserSettings;
  cooldowns: Record<string, string>; lastActiveAt: string; recentEvents: SafeEventSummary[];
}

export const CODEX_EVENT_TYPES = [
  "task_started", "task_completed", "codex_thinking", "tool_started", "tool_completed", "file_created", "file_saved",
  "file_deleted", "test_started", "test_passed", "test_failed", "build_started", "build_succeeded", "build_failed",
  "git_commit_started", "git_commit_succeeded", "git_commit_failed", "error_detected", "error_resolved",
] as const;
export type CodexEventType = (typeof CODEX_EVENT_TYPES)[number];
export interface CodexEvent { type: CodexEventType; projectId?: string; label?: string; timestamp?: string; metadata?: Record<string, string | number | boolean> }
export interface PetSnapshot { state: PetStateName; stats: XiaoheiStats; settings: UserSettings; recentEvents: SafeEventSummary[]; todayMinutes: number; lastInteraction?: string; serviceHealthy: boolean; version: string; dataPath: string }

export interface AnimationManifest {
  id: string; source: "placeholder" | "frames" | "spritesheet" | "spine"; path?: string; frameRate: number; loop: boolean;
  durationMs?: number; anchor: { x: number; y: number }; hitAreas?: Array<{ id: "head" | "body" | "tail"; polygon: Array<[number, number]> }>;
}

export type PetAction = "feed" | "play" | "sleep" | "wake" | "portal" | "metal" | "heixiu" | "click" | "tail-click" | "drag-start" | "drag-end";
export interface XiaoheiApi {
  getSnapshot(): Promise<PetSnapshot>; perform(action: PetAction): Promise<{ ok: boolean; reason?: string }>;
  updateSettings(patch: Partial<UserSettings>): Promise<UserSettings>; openPanel(): Promise<void>; setPetPosition(x: number, y: number): Promise<void>;
  setInteractive(interactive: boolean): void; showContextMenu(): Promise<void>; hideFor(minutes: number | null): Promise<void>;
  regenerateToken(): Promise<string>; revealToken(): Promise<string>; clearEvents(): Promise<void>; resetPosition(): Promise<void>;
  resetState(): Promise<void>; testEvent(type: CodexEventType): Promise<void>; getDiagnostics(): Promise<string>;
  onSnapshot(listener: (snapshot: PetSnapshot) => void): () => void;
}
