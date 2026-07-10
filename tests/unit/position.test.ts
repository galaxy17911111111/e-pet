import { describe,expect,it } from "vitest";
import { constrainPosition,restorePosition } from "../../src/main/services/positionService";
const primary={id:1,workArea:{x:0,y:0,width:1920,height:1040}};
describe("window positioning",()=>{
  it("keeps forty pixels visible",()=>expect(constrainPosition({x:5000,y:-5000},primary.workArea)).toEqual({x:1880,y:-240}));
  it("restores on the saved display",()=>{const second={id:2,workArea:{x:1920,y:0,width:1280,height:720}};expect(restorePosition({displayId:"2",x:2200,y:100},[primary,second],primary).displayId).toBe("2");});
  it("moves a disconnected display back to primary",()=>{const value=restorePosition({displayId:"9",x:5000,y:100},[primary],primary);expect(value.displayId).toBe("1");expect(value.x).toBeLessThanOrEqual(1880);});
});
