import { app, BrowserWindow, clipboard, dialog, ipcMain, Menu, screen, shell } from "electron";
import { codexEventSchema, positionSchema, settingsPatchSchema } from "../../shared/schemas.js";
import type { CodexEventType, PetAction } from "../../shared/types.js";
import type { PetRuntime } from "../services/petRuntime.js";
import type { EventServer } from "../services/eventServer.js";
import { constrainPosition } from "../services/positionService.js";

const actions=new Set<PetAction>(["feed","play","sleep","wake","portal","metal","heixiu","click","tail-click","drag-start","drag-end"]);
export interface IpcContext {runtime:PetRuntime;eventServer:EventServer;getPet:()=>BrowserWindow|null;openPanel:()=>void;hidePet:(minutes:number|null)=>void}
export const registerIpc=(ctx:IpcContext):void=>{
  ipcMain.handle("pet:get-snapshot",()=>ctx.runtime.snapshot());
  ipcMain.handle("pet:perform",(_e,action:unknown)=>typeof action==="string"&&actions.has(action as PetAction)?ctx.runtime.perform(action as PetAction):{ok:false,reason:"invalid"});
  ipcMain.handle("pet:update-settings",async(_e,raw:unknown)=>{const previous=ctx.runtime.snapshot().settings;const patch=settingsPatchSchema.parse(raw) as unknown as Partial<import("../../shared/types.js").UserSettings>;const next=ctx.runtime.updateSettings(patch);if(patch.launchAtLogin!==undefined)app.setLoginItemSettings({openAtLogin:patch.launchAtLogin});if(!next.eventServerEnabled)await ctx.eventServer.stop();else if(!previous.eventServerEnabled||previous.eventPort!==next.eventPort){await ctx.eventServer.stop();await ctx.eventServer.start(next.eventPort);}return next;});
  ipcMain.handle("pet:open-panel",()=>ctx.openPanel());
  ipcMain.handle("pet:set-position",(_e,value:unknown)=>{const pos=positionSchema.parse(value);const window=ctx.getPet();if(window){const display=screen.getDisplayNearestPoint(pos);const safe=constrainPosition(pos,display.workArea);window.setPosition(safe.x,safe.y);}});
  ipcMain.on("pet:set-interactive",(_e,value:unknown)=>ctx.getPet()?.setIgnoreMouseEvents(value!==true,{forward:true}));
  ipcMain.handle("pet:context-menu",()=>showMenu(ctx));ipcMain.handle("pet:hide-for",(_e,value:unknown)=>{if(value!==null&&typeof value!=="number")throw new Error("Invalid duration");ctx.hidePet(value as number|null);});
  ipcMain.handle("pet:token-regenerate",()=>ctx.eventServer.regenerate());ipcMain.handle("pet:token-reveal",()=>ctx.eventServer.reveal());
  ipcMain.handle("pet:clear-events",()=>{ctx.runtime.persistence.write("recentEvents",[]);ctx.runtime.broadcast();});
  ipcMain.handle("pet:reset-position",()=>{const p=screen.getPrimaryDisplay();ctx.getPet()?.setPosition(p.workArea.x+p.workArea.width-320,p.workArea.y+p.workArea.height-300);});
  ipcMain.handle("pet:reset-state",async()=>{const answer=await dialog.showMessageBox({type:"warning",buttons:["取消","重置"],defaultId:0,cancelId:0,message:"确认重置小黑的状态与设置？"});if(answer.response===1){ctx.runtime.persistence.reset();ctx.runtime.transition("idle",true);}});
  ipcMain.handle("pet:test-event",(_e,type:unknown)=>{const event=codexEventSchema.parse({type}) as {type:CodexEventType};ctx.runtime.handleEvent(event);});
  ipcMain.handle("pet:diagnostics",()=>{const s=ctx.runtime.snapshot();const text=`Xiaohei ${app.getVersion()}\nElectron ${process.versions.electron}\nOS ${process.platform} ${process.getSystemVersion()}\nDisplays ${screen.getAllDisplays().length}\nScale ${screen.getPrimaryDisplay().scaleFactor}\nState ${s.state}\nLow performance ${s.settings.lowPerformance}`;clipboard.writeText(text);return text;});
};
const showMenu=(ctx:IpcContext):void=>{const settings=ctx.runtime.snapshot().settings;const menu=Menu.buildFromTemplate([
  {label:"喂小黑",click:()=>ctx.runtime.perform("feed")},{label:"陪小黑玩",click:()=>ctx.runtime.perform("play")},{label:"让小黑休息",click:()=>ctx.runtime.perform("sleep")},
  {label:"呼叫嘿咻",click:()=>ctx.runtime.perform("heixiu")},{label:"使用传送",click:()=>ctx.runtime.perform("portal")},{type:"separator"},{label:"打开控制面板",click:ctx.openPanel},
  {label:"翻译小黑的意思",type:"checkbox",checked:settings.translateBubbles,click:(item)=>ctx.runtime.updateSettings({translateBubbles:item.checked})},{label:"安静模式",type:"checkbox",checked:settings.quietMode,click:(item)=>ctx.runtime.updateSettings({quietMode:item.checked})},
  {label:"暂时隐藏",submenu:[{label:"15 分钟",click:()=>ctx.hidePet(15)},{label:"1 小时",click:()=>ctx.hidePet(60)},{label:"直到重新打开",click:()=>ctx.hidePet(null)}]},
  {type:"separator"},{label:"开机启动",type:"checkbox",checked:app.getLoginItemSettings().openAtLogin,click:(item)=>app.setLoginItemSettings({openAtLogin:item.checked})},{label:"始终置顶",type:"checkbox",checked:settings.alwaysOnTop,click:(item)=>ctx.runtime.updateSettings({alwaysOnTop:item.checked})},{label:"打开日志目录",click:()=>void shell.openPath(app.getPath("logs"))},{label:"退出",click:()=>app.quit()},
]);const window=ctx.getPet();if(window)menu.popup({window});else menu.popup();};
