import { afterAll,beforeAll,describe,expect,it } from "vitest";
import { createServer } from "node:http";
import { mkdtemp,rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { EventServer } from "../../src/main/services/eventServer";
import { DEFAULT_SETTINGS,DEFAULT_STATS } from "../../src/pet-core/model/defaults";
import type { CodexEvent,PetSnapshot } from "../../src/shared/types";

const freePort=async():Promise<number>=>new Promise((resolve,reject)=>{const server=createServer();server.on("error",reject);server.listen(0,"127.0.0.1",()=>{const address=server.address();if(!address||typeof address==="string")return reject(new Error("No port"));server.close(()=>resolve(address.port));});});
describe("local event server",()=>{let directory="";let port=0;let service:EventServer;const events:CodexEvent[]=[];
  beforeAll(async()=>{directory=await mkdtemp(join(tmpdir(),"xiaohei-test-"));port=await freePort();const snapshot:PetSnapshot={state:"idle",stats:DEFAULT_STATS,settings:DEFAULT_SETTINGS,recentEvents:[],todayMinutes:0,serviceHealthy:true,version:"test",dataPath:directory};service=new EventServer(directory,(event)=>events.push(event),()=>snapshot);await service.start(port);});
  afterAll(async()=>{await service.stop();await rm(directory,{recursive:true,force:true});});
  it("starts with a healthy endpoint",async()=>expect(await fetch(`http://127.0.0.1:${port}/health`).then(r=>r.json())).toEqual({ok:true}));
  it("rejects requests with no or wrong token",async()=>{const body=JSON.stringify({type:"test_passed"});expect((await fetch(`http://127.0.0.1:${port}/events`,{method:"POST",headers:{"content-type":"application/json"},body})).status).toBe(401);expect((await fetch(`http://127.0.0.1:${port}/events`,{method:"POST",headers:{"content-type":"application/json","x-xiaohei-token":"wrong"},body})).status).toBe(401);});
  it("accepts a valid event and triggers feedback input",async()=>{const response=await fetch(`http://127.0.0.1:${port}/events`,{method:"POST",headers:{"content-type":"application/json","x-xiaohei-token":service.reveal()},body:JSON.stringify({type:"test_passed",label:"unit"})});expect(response.status).toBe(202);expect(events.at(-1)?.type).toBe("test_passed");});
  it("releases the port on stop",async()=>{await service.stop();await expect(new Promise<void>((resolve,reject)=>{const probe=createServer();probe.once("error",reject);probe.listen(port,"127.0.0.1",()=>probe.close(()=>resolve()));})).resolves.toBeUndefined();});
});
