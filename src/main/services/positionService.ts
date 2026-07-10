import type { Display } from "electron";
import type { PetPosition } from "../../shared/types.js";
export interface Rect { x:number;y:number;width:number;height:number }
export const constrainPosition = (position: PetPosition, workArea: Rect, width=280, height=280, visible=40): PetPosition => ({
  ...position, x: Math.round(Math.min(workArea.x+workArea.width-visible,Math.max(workArea.x-width+visible,position.x))),
  y: Math.round(Math.min(workArea.y+workArea.height-visible,Math.max(workArea.y-height+visible,position.y))),
});
export const restorePosition = (saved: PetPosition, displays: Array<Pick<Display,"id"|"workArea">>, primary: Pick<Display,"id"|"workArea">, width=280, height=280): PetPosition => {
  const selected=displays.find((display)=>String(display.id)===saved.displayId) ?? displays.find((display)=>saved.x>=display.workArea.x && saved.x<display.workArea.x+display.workArea.width && saved.y>=display.workArea.y && saved.y<display.workArea.y+display.workArea.height) ?? primary;
  const initial=saved.x===0&&saved.y===0 ? { x:selected.workArea.x+selected.workArea.width-width-40, y:selected.workArea.y+selected.workArea.height-height-20, displayId:String(selected.id) } : { ...saved, displayId:String(selected.id) };
  return constrainPosition(initial,selected.workArea,width,height);
};
