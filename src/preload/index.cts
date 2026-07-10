import { contextBridge, ipcRenderer } from "electron";
import type { CodexEventType, PetAction, PetSnapshot, UserSettings, XiaoheiApi } from "../shared/types.js";
const api:XiaoheiApi={
  getSnapshot:()=>ipcRenderer.invoke("pet:get-snapshot") as Promise<PetSnapshot>,perform:(action:PetAction)=>ipcRenderer.invoke("pet:perform",action) as Promise<{ok:boolean;reason?:string}>,
  updateSettings:(patch:Partial<UserSettings>)=>ipcRenderer.invoke("pet:update-settings",patch) as Promise<UserSettings>,openPanel:()=>ipcRenderer.invoke("pet:open-panel") as Promise<void>,
  setPetPosition:(x:number,y:number)=>ipcRenderer.invoke("pet:set-position",{x,y}) as Promise<void>,setInteractive:(interactive:boolean)=>ipcRenderer.send("pet:set-interactive",interactive),showContextMenu:()=>ipcRenderer.invoke("pet:context-menu") as Promise<void>,hideFor:(minutes:number|null)=>ipcRenderer.invoke("pet:hide-for",minutes) as Promise<void>,
  regenerateToken:()=>ipcRenderer.invoke("pet:token-regenerate") as Promise<string>,revealToken:()=>ipcRenderer.invoke("pet:token-reveal") as Promise<string>,clearEvents:()=>ipcRenderer.invoke("pet:clear-events") as Promise<void>,resetPosition:()=>ipcRenderer.invoke("pet:reset-position") as Promise<void>,resetState:()=>ipcRenderer.invoke("pet:reset-state") as Promise<void>,testEvent:(type:CodexEventType)=>ipcRenderer.invoke("pet:test-event",type) as Promise<void>,getDiagnostics:()=>ipcRenderer.invoke("pet:diagnostics") as Promise<string>,
  onSnapshot:(listener:(snapshot:PetSnapshot)=>void)=>{const handler=(_event:Electron.IpcRendererEvent,snapshot:PetSnapshot)=>listener(snapshot);ipcRenderer.on("pet:snapshot",handler);return()=>ipcRenderer.removeListener("pet:snapshot",handler);},
};contextBridge.exposeInMainWorld("xiaohei",api);
