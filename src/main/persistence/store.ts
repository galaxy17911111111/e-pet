import Store from "electron-store";
import type { PersistedData } from "../../shared/types.js";
import { createDefaultData } from "../../pet-core/model/defaults.js";
import { migrateData } from "./migrations.js";
export class Persistence {
  private readonly store: Store<PersistedData>;
  constructor() {
    this.store=new Store<PersistedData>({name:"xiaohei-data",defaults:createDefaultData(),clearInvalidConfig:false});
    try { const migrated=migrateData(this.store.store); this.store.store=migrated; } catch { this.store.clear(); this.store.store=createDefaultData(); }
  }
  read():PersistedData { return migrateData(this.store.store); }
  write<K extends keyof PersistedData>(key:K,value:PersistedData[K]):void { this.store.set(key,value); }
  reset():void { this.store.clear(); this.store.store=createDefaultData(); }
  get path():string { return this.store.path; }
}
