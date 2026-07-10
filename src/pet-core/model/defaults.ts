import type { PersistedData, UserSettings, XiaoheiStats } from "../../shared/types.js";

export const DEFAULT_STATS: XiaoheiStats = { trust: 25, affinity: 20, curiosity: 70, energy: 80, satiety: 65, spiritPower: 50 };
export const DEFAULT_SETTINGS: UserSettings = {
  autoWalk: true, followCursor: true, crossDisplayPortal: true, heixiuEnabled: true, metalEffects: true, randomBubbles: true,
  lowInterruption: false, quietMode: false, fullscreenQuiet: true, nightRest: true, alwaysOnTop: true, launchAtLogin: false,
  closeToTray: true, translateBubbles: false, shadows: true, lowPerformance: false, scale: 1, frameRate: 60,
  bubbleOpacity: 0.92, soundEnabled: false, volume: 0.3, remindersEnabled: true, reminderMinutes: 50,
  eventServerEnabled: true, eventPort: 17321, maxClones: 3,
};
export const createDefaultData = (): PersistedData => ({ schemaVersion: 2, stats: { ...DEFAULT_STATS }, petPosition: { x: 0, y: 0 }, settings: { ...DEFAULT_SETTINGS }, cooldowns: {}, lastActiveAt: new Date().toISOString(), recentEvents: [] });
