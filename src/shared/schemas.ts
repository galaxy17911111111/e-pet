import { z } from "zod";
import { CODEX_EVENT_TYPES } from "./types.js";

const safeScalar = z.union([z.string().max(200), z.number().finite(), z.boolean()]);
export const codexEventSchema = z.object({
  type: z.enum(CODEX_EVENT_TYPES), projectId: z.string().max(100).optional(), label: z.string().max(120).optional(),
  timestamp: z.string().datetime().optional(), metadata: z.record(safeScalar).refine((value) => Object.keys(value).length <= 20).optional(),
}).strict();
export const settingsPatchSchema = z.object({
  autoWalk: z.boolean(), followCursor: z.boolean(), crossDisplayPortal: z.boolean(), heixiuEnabled: z.boolean(), metalEffects: z.boolean(),
  randomBubbles: z.boolean(), lowInterruption: z.boolean(), quietMode: z.boolean(), fullscreenQuiet: z.boolean(), nightRest: z.boolean(),
  alwaysOnTop: z.boolean(), launchAtLogin: z.boolean(), closeToTray: z.boolean(), translateBubbles: z.boolean(), shadows: z.boolean(),
  lowPerformance: z.boolean(), scale: z.number().min(0.6).max(1.6), frameRate: z.union([z.literal(30), z.literal(60)]),
  bubbleOpacity: z.number().min(0.3).max(1), soundEnabled: z.boolean(), volume: z.number().min(0).max(1), remindersEnabled: z.boolean(),
  reminderMinutes: z.number().int().min(15).max(240), eventServerEnabled: z.boolean(), eventPort: z.number().int().min(1024).max(65535),
  maxClones: z.union([z.literal(1), z.literal(2), z.literal(3)]),
}).partial().strict();
export const positionSchema = z.object({ x: z.number().finite(), y: z.number().finite() }).strict();
