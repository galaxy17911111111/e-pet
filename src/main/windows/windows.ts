import { BrowserWindow, screen } from "electron";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Persistence } from "../persistence/store.js";
import { restorePosition } from "../services/positionService.js";
const dirname=fileURLToPath(new URL(".",import.meta.url));
const preload=join(dirname,"../../preload/index.cjs");
const devUrl=process.env.VITE_DEV_SERVER_URL;
const load=(window:BrowserWindow,page:"pet"|"panel")=>devUrl?window.loadURL(`${devUrl}/${page}.html`):window.loadFile(join(dirname,`../../renderer/${page}.html`));
const safePreferences={preload,contextIsolation:true,nodeIntegration:false,sandbox:true,webSecurity:true,devTools:!process.env.NODE_ENV||process.env.NODE_ENV!=="production"};
export const createPetWindow=(persistence:Persistence):BrowserWindow=>{
  const saved=persistence.read().petPosition;const position=restorePosition(saved,screen.getAllDisplays(),screen.getPrimaryDisplay());
  const window=new BrowserWindow({x:position.x,y:position.y,width:280,height:280,transparent:true,frame:false,resizable:false,skipTaskbar:true,hasShadow:false,show:false,focusable:false,alwaysOnTop:persistence.read().settings.alwaysOnTop,backgroundColor:"#00000000",webPreferences:safePreferences});
  window.setAlwaysOnTop(persistence.read().settings.alwaysOnTop,"floating");window.setIgnoreMouseEvents(true,{forward:true});void load(window,"pet");window.once("ready-to-show",()=>window.showInactive());
  window.webContents.setWindowOpenHandler(()=>({action:"deny"}));window.webContents.on("will-navigate",(event,url)=>{if(!url.startsWith("file:")&&!url.startsWith("http://127.0.0.1:5173"))event.preventDefault();});
  window.on("moved",()=>{const [x=0,y=0]=window.getPosition();const display=screen.getDisplayMatching(window.getBounds());persistence.write("petPosition",{x,y,displayId:String(display.id)});});return window;
};
export const createPanelWindow=():BrowserWindow=>{const window=new BrowserWindow({width:900,height:680,minWidth:720,minHeight:520,show:false,title:"罗小黑桌面伙伴",backgroundColor:"#101613",webPreferences:safePreferences});void load(window,"panel");window.once("ready-to-show",()=>window.show());window.webContents.setWindowOpenHandler(()=>({action:"deny"}));return window;};
