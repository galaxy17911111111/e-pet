import type { PetStateName } from "../../shared/types.js";
export const DIALOGUE: Partial<Record<PetStateName, readonly string[]>> = { curious:["喵？","这个是什么？"], happy:["喵！","成功了。"], annoyed:["别点了。"], sleep:["困。"], error_observe:["再试一次。","这里不对。"], celebrate:["好了？","成功了。"], portal_enter:["喵。"], heixiu_split:["小黑也会。"] };
export class DialogueSelector {
  private used = new Map<string, number>();
  select(state: PetStateName, now = Date.now(), cooldownMs = 300_000): string | undefined {
    const choices = DIALOGUE[state] ?? []; const available = choices.filter((line)=>(this.used.get(line)??0)+cooldownMs<=now);
    const line = available[0]; if (line) this.used.set(line,now); return line;
  }
}
