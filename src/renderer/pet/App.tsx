import { useEffect, useState } from "react";
import type { PetAction, PetSnapshot } from "../../shared/types";
import { DIALOGUE } from "../../pet-core/dialogue/dialogue";
import { PetStage } from "./PetStage";
import "./pet.css";
export function App(){const [snapshot,setSnapshot]=useState<PetSnapshot|null>(null);const [bubble,setBubble]=useState<string>();useEffect(()=>{void window.xiaohei.getSnapshot().then(setSnapshot);return window.xiaohei.onSnapshot(setSnapshot);},[]);if(!snapshot)return null;const action=(value:PetAction)=>{void window.xiaohei.perform(value);const line=DIALOGUE[value==="tail-click"?"surprised":"curious"]?.[0];if(line){setBubble(snapshot.settings.translateBubbles?`${line}（小黑在观察）`:line);window.setTimeout(()=>setBubble(undefined),2800);}};return <main className="pet-root">{bubble&&<div className="bubble" style={{opacity:snapshot.settings.bubbleOpacity}}>{bubble}</div>}<PetStage snapshot={snapshot} onHit={action}/></main>}
