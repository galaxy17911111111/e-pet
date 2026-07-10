import type { XiaoheiStats } from "../../shared/types.js";
import { spendSpirit } from "../model/stats.js";
export const activatePortal = (stats: XiaoheiStats): XiaoheiStats | null => spendSpirit(stats, 15);
export const activateMetal = (stats: XiaoheiStats): XiaoheiStats | null => spendSpirit(stats, 12);
export const activateHeixiu = (stats: XiaoheiStats, requested: number, configuredMax: 1|2|3, lowPerformance: boolean): { stats: XiaoheiStats; clones: number } | null => {
  const next = spendSpirit(stats, 25); if (!next || lowPerformance) return null;
  return { stats: next, clones: Math.max(1, Math.min(requested, configuredMax, 3)) };
};
