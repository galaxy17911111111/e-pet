import type { XiaoheiStats } from "../../shared/types.js";

export const clamp = (value: number, min = 0, max = 100): number => Math.min(max, Math.max(min, value));
export const updateStats = (stats: XiaoheiStats, delta: Partial<XiaoheiStats>): XiaoheiStats => {
  const next = { ...stats };
  for (const key of Object.keys(delta) as Array<keyof XiaoheiStats>) next[key] = clamp(next[key] + (delta[key] ?? 0));
  return next;
};
export const applyOfflineDecay = (stats: XiaoheiStats, hours: number): XiaoheiStats => updateStats(stats, {
  energy: -Math.min(12, Math.max(0, hours) * 0.5), satiety: -Math.min(15, Math.max(0, hours) * 0.6), spiritPower: Math.min(20, Math.max(0, hours) * 1.5),
});
export const spendSpirit = (stats: XiaoheiStats, amount: number): XiaoheiStats | null => stats.spiritPower < amount ? null : updateStats(stats, { spiritPower: -amount });
export const recoverSpirit = (stats: XiaoheiStats, elapsedMinutes: number): XiaoheiStats => updateStats(stats, { spiritPower: Math.min(10, elapsedMinutes * 0.12) });
