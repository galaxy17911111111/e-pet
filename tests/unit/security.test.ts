import { describe,expect,it } from "vitest";
import { codexEventSchema,settingsPatchSchema } from "../../src/shared/schemas";
describe("validation",()=>{
  it("accepts a safe Codex event",()=>expect(codexEventSchema.parse({type:"test_passed",metadata:{count:4}}).type).toBe("test_passed"));
  it("rejects unknown event and complex metadata",()=>{expect(()=>codexEventSchema.parse({type:"shell_exec"})).toThrow();expect(()=>codexEventSchema.parse({type:"test_passed",metadata:{nested:{x:1}}})).toThrow();});
  it("rejects prototype and unknown setting keys",()=>expect(()=>settingsPatchSchema.parse({notASetting:true})).toThrow());
});
