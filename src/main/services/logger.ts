import { appendFile, readdir, rename, stat, unlink } from "node:fs/promises";
import { join } from "node:path";
export type LogCategory = "app"|"window"|"animation"|"state-machine"|"event-server"|"persistence"|"error";
export class LocalLogger {
  constructor(private readonly directory: string, private readonly maxBytes = 512_000, private readonly keep = 4) {}
  async log(category: LogCategory, message: string): Promise<void> {
    const safe = message.replace(/[a-f0-9]{48,}/gi,"[redacted]").replace(/[A-Z]:\\[^\s]+/gi,"[local-path]");
    const file = join(this.directory,"xiaohei.log");
    try { const info = await stat(file).catch(()=>null); if (info && info.size > this.maxBytes) await this.rotate(file); await appendFile(file,`${new Date().toISOString()} [${category}] ${safe}\n`,"utf8"); } catch { /* logging must never crash the companion */ }
  }
  private async rotate(file: string): Promise<void> {
    const files=(await readdir(this.directory)).filter((name)=>name.startsWith("xiaohei-")).sort();
    for (const old of files.slice(0,Math.max(0,files.length-this.keep+1))) await unlink(join(this.directory,old)).catch(()=>undefined);
    await rename(file,join(this.directory,`xiaohei-${Date.now()}.log`));
  }
}
