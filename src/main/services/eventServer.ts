import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import { randomBytes, timingSafeEqual } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { codexEventSchema } from "../../shared/schemas.js";
import type { CodexEvent, PetSnapshot } from "../../shared/types.js";
export class EventServer {
  private server:Server|null=null; private token=""; private requests:number[]=[]; readonly tokenPath:string;
  constructor(dataDirectory:string,private readonly onEvent:(event:CodexEvent)=>void,private readonly snapshot:()=>PetSnapshot){this.tokenPath=join(dataDirectory,"event-token.txt");}
  async start(port:number):Promise<void>{if(this.server)return;this.token=await readFile(this.tokenPath,"utf8").then(v=>v.trim()).catch(async()=>{const v=randomBytes(32).toString("hex");await writeFile(this.tokenPath,v,{encoding:"utf8",mode:0o600});return v;});this.server=createServer((req,res)=>void this.route(req,res));await new Promise<void>((resolve,reject)=>{this.server?.once("error",reject);this.server?.listen(port,"127.0.0.1",resolve);});}
  async stop():Promise<void>{const server=this.server;this.server=null;if(server)await new Promise<void>((resolve)=>server.close(()=>resolve()));}
  async regenerate():Promise<string>{this.token=randomBytes(32).toString("hex");await writeFile(this.tokenPath,this.token,{encoding:"utf8",mode:0o600});return this.token;}
  reveal():string{return this.token;}
  private authorized(value:string|undefined):boolean{if(!value||!this.token)return false;const a=Buffer.from(value),b=Buffer.from(this.token);return a.length===b.length&&timingSafeEqual(a,b);}
  private async route(req:IncomingMessage,res:ServerResponse):Promise<void>{
    res.setHeader("Content-Type","application/json; charset=utf-8");if(req.method==="GET"&&req.url==="/health"){res.end(JSON.stringify({ok:true}));return;}if(req.method==="GET"&&req.url==="/status"){const s=this.snapshot();res.end(JSON.stringify({version:s.version,state:s.state,eventServerEnabled:s.settings.eventServerEnabled}));return;}if(req.method!=="POST"||req.url!=="/events"){res.statusCode=404;res.end('{"error":"not_found"}');return;}if(!this.authorized(req.headers["x-xiaohei-token"] as string|undefined)){res.statusCode=401;res.end('{"error":"unauthorized"}');return;}const now=Date.now();this.requests=this.requests.filter(t=>now-t<60_000);if(this.requests.length>=120){res.statusCode=429;res.end('{"error":"rate_limited"}');return;}this.requests.push(now);let body="";for await(const chunk of req){body+=String(chunk);if(Buffer.byteLength(body)>16_384){res.statusCode=413;res.end('{"error":"too_large"}');req.destroy();return;}}try{const parsed=codexEventSchema.parse(JSON.parse(body)) as CodexEvent;this.onEvent(parsed);res.statusCode=202;res.end('{"accepted":true}');}catch{res.statusCode=400;res.end('{"error":"invalid_event"}');}}
}
