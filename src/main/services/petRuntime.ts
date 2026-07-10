import type { BrowserWindow } from "electron";
import type { CodexEvent, PetAction, PetSnapshot, PetStateName, SafeEventSummary, UserSettings } from "../../shared/types.js";
import { STATE_DEFINITIONS, canTransition } from "../../pet-core/machine/states.js";
import { activateHeixiu, activateMetal, activatePortal } from "../../pet-core/abilities/abilities.js";
import { applyOfflineDecay, recoverSpirit, updateStats } from "../../pet-core/model/stats.js";
import { Persistence } from "../persistence/store.js";
import { EventQueue } from "../../pet-core/machine/eventQueue.js";

const eventState:Record<CodexEvent["type"],PetStateName>={ task_started:"curious",task_completed:"happy",codex_thinking:"codex_thinking",tool_started:"codex_observe",tool_completed:"codex_observe",file_created:"curious",file_saved:"blink",file_deleted:"curious",test_started:"codex_observe",test_passed:"happy",test_failed:"surprised",build_started:"codex_observe",build_succeeded:"metal_control",build_failed:"scared",git_commit_started:"portal_enter",git_commit_succeeded:"portal_enter",git_commit_failed:"curious",error_detected:"error_observe",error_resolved:"celebrate" };
export class PetRuntime {
  state:PetStateName="booting"; private enteredAt=Date.now(); private timer?:NodeJS.Timeout; private readonly queue=new EventQueue(); private startedAt=Date.now(); private lastStatTick=Date.now(); private lastReminderAt=Date.now();
  constructor(public readonly persistence:Persistence,private readonly getPetWindow:()=>BrowserWindow|null){
    const data=persistence.read(); const hours=(Date.now()-Date.parse(data.lastActiveAt))/3_600_000; persistence.write("stats",applyOfflineDecay(data.stats,hours));
  }
  start():void { this.transition("idle",true); this.timer=setInterval(()=>this.tick(),1000); this.timer.unref(); }
  stop():void { if(this.timer) clearInterval(this.timer); this.persistence.write("lastActiveAt",new Date().toISOString()); }
  snapshot():PetSnapshot { const data=this.persistence.read(); return {state:this.state,stats:data.stats,settings:data.settings,recentEvents:data.recentEvents,todayMinutes:Math.floor((Date.now()-this.startedAt)/60000),serviceHealthy:data.settings.eventServerEnabled,version:"0.1.0",dataPath:this.persistence.path,lastInteraction:data.lastActiveAt}; }
  transition(next:PetStateName,force=false):boolean { if(!canTransition(this.state,next,force)) return false; this.state=next;this.enteredAt=Date.now();this.broadcast();return true; }
  perform(action:PetAction):{ok:boolean;reason?:string}{
    const data=this.persistence.read(); let stats=data.stats; let state:PetStateName="idle";
    if(action==="feed"){stats=updateStats(stats,{satiety:22,affinity:2});state="eat";}
    else if(action==="play"){stats=updateStats(stats,{energy:-8,affinity:4});state="follow_cursor";}
    else if(action==="sleep") state="sleep"; else if(action==="wake") state="wake";
    else if(action==="portal"){const next=activatePortal(stats);if(!next)return {ok:false,reason:"tired"};stats=next;state="portal_enter";}
    else if(action==="metal"){const next=activateMetal(stats);if(!next)return {ok:false,reason:"tired"};stats=next;state="metal_control";}
    else if(action==="heixiu"){const result=activateHeixiu(stats,3,data.settings.maxClones,data.settings.lowPerformance);if(!result)return {ok:false,reason:"tired"};stats=result.stats;state="heixiu_split";}
    else if(action==="drag-start") state="dragged"; else if(action==="drag-end") state="fall";
    else if(action==="tail-click") state="surprised"; else state=this.state==="sleep"?"wake":"curious";
    this.persistence.write("stats",stats);this.transition(state,true);this.persistence.write("lastActiveAt",new Date().toISOString());return {ok:true};
  }
  updateSettings(patch:Partial<UserSettings>):UserSettings {const current=this.persistence.read().settings;const next={...current,...patch};this.persistence.write("settings",next);this.getPetWindow()?.setAlwaysOnTop(next.alwaysOnTop,"floating");this.broadcast();return next;}
  handleEvent(event:CodexEvent):void { if(!this.queue.push(event))return; const data=this.persistence.read();const summary:SafeEventSummary={type:event.type,timestamp:event.timestamp??new Date().toISOString(),...(event.label?{label:event.label}:{})};this.persistence.write("recentEvents",[...data.recentEvents,summary].slice(-20));this.processQueue(); }
  private processQueue():void {const event=this.queue.shift();if(!event)return;let stats=this.persistence.read().stats;if(event.type==="test_passed")stats=updateStats(stats,{affinity:2,trust:1});if(event.type==="build_succeeded"||event.type==="error_resolved")stats=updateStats(stats,{affinity:1});if(event.type==="task_started"||event.type==="file_created")stats=updateStats(stats,{curiosity:3});this.persistence.write("stats",stats);this.transition(eventState[event.type],true);}
  private tick():void {const now=Date.now();const def=STATE_DEFINITIONS[this.state];const elapsed=now-this.enteredAt;const data=this.persistence.read();
    if(elapsed>=def.maxMs&&this.state!=="hidden"&&this.state!=="dragged")this.transition(this.state==="idle"?this.chooseIdleState(data.settings.autoWalk,data.stats.energy):def.next,true);
    if(now-this.lastStatTick>=60_000){this.lastStatTick=now;this.persistence.write("stats",recoverSpirit(this.persistence.read().stats,1));}
    if(data.settings.remindersEnabled&&!data.settings.quietMode&&now-this.lastReminderAt>=data.settings.reminderMinutes*60_000){this.lastReminderAt=now;if(this.state==="idle"||this.state==="sit")this.transition("curious",true);}
  }
  private chooseIdleState(autoWalk:boolean,energy:number):PetStateName {const hour=new Date().getHours();const roll=Math.random();if((hour>=23||hour<7)&&roll<0.45)return"sleep";if(energy<25&&roll<0.4)return"sleep";if(autoWalk&&energy>30&&roll<0.45)return"walk";if(roll<0.7)return"blink";if(roll<0.88)return"sit";return"curious";}
  broadcast():void {this.getPetWindow()?.webContents.send("pet:snapshot",this.snapshot());}
}
