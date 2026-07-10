import type { CodexEvent } from "../../shared/types.js";
const priority: Record<string, number> = { error_detected: 7, test_failed: 7, build_failed: 7, test_passed: 6, build_succeeded: 6, git_commit_succeeded: 5, task_started: 4, codex_thinking: 3, file_saved: 1 };
export class EventQueue {
  private items: CodexEvent[] = []; private seen = new Map<string, number>();
  constructor(private readonly max = 50, private readonly throttleMs = 500) {}
  push(event: CodexEvent, now = Date.now()): boolean {
    const key = event.type; const previous = this.seen.get(key) ?? 0;
    if (now - previous < this.throttleMs) return false;
    this.seen.set(key, now); this.items.push(event); this.items.sort((a,b)=>(priority[b.type]??2)-(priority[a.type]??2));
    if (this.items.length > this.max) this.items.length = this.max;
    return true;
  }
  shift(): CodexEvent | undefined { return this.items.shift(); }
  get length(): number { return this.items.length; }
}
