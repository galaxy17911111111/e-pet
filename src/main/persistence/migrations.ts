import type { PersistedData } from "../../shared/types.js";
import { createDefaultData } from "../../pet-core/model/defaults.js";
export const CURRENT_SCHEMA_VERSION=2;
export const migrateData=(raw:unknown):PersistedData=>{
  const base=createDefaultData(); if (!raw||typeof raw!=="object") return base;
  const value=raw as Partial<PersistedData>;
  return { ...base, ...value, schemaVersion:CURRENT_SCHEMA_VERSION, stats:{...base.stats,...value.stats}, petPosition:{...base.petPosition,...value.petPosition}, settings:{...base.settings,...value.settings}, cooldowns:value.cooldowns??{}, recentEvents:(value.recentEvents??[]).slice(-20) };
};
