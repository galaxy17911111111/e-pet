import { Container, Graphics } from "pixi.js";
import type { PetStateName } from "../../shared/types";
export class PlaceholderXiaohei extends Container {
  private body=new Graphics();private head=new Graphics();private eyes=new Graphics();private tail=new Graphics();private legs=new Graphics();private fxLayer=new Container();private clones=new Container();
  constructor(){super();this.addChild(this.tail,this.legs,this.body,this.head,this.eyes,this.fxLayer,this.clones);this.drawBase();}
  private drawBase(){this.tail.clear().moveTo(187,154).bezierCurveTo(250,105,270,154,225,190).stroke({color:0x101714,width:15,cap:"round"});this.legs.clear().roundRect(92,196,25,42,12).fill(0x101714).roundRect(161,196,25,42,12).fill(0x101714);this.body.clear().ellipse(139,170,70,62).fill(0x101714);this.head.clear().poly([78,116,88,55,121,88,160,85,195,54,204,121]).fill(0x101714).circle(141,130,65).fill(0x101714);this.drawEyes(1);}
  private drawEyes(open:number){this.eyes.clear();if(open<0.15){this.eyes.moveTo(112,125).lineTo(130,126).stroke({color:0x62e18b,width:3});this.eyes.moveTo(153,126).lineTo(171,125).stroke({color:0x62e18b,width:3});}else{this.eyes.ellipse(120,125,10,14*open).fill(0x6bea91).ellipse(162,125,10,14*open).fill(0x6bea91).ellipse(121,127,3,8*open).fill(0x07110a).ellipse(161,127,3,8*open).fill(0x07110a);}}
  update(state:PetStateName,time:number,lowPerformance:boolean,maxClones:number){const t=time/1000;this.fxLayer.removeChildren().forEach(c=>c.destroy());this.clones.removeChildren().forEach(c=>c.destroy());this.drawBase();this.y=Math.sin(t*2)*2;this.rotation=0;this.scale.set(1);this.tail.rotation=Math.sin(t*3)*0.18;
    if(state==="blink")this.drawEyes(0.05);if(state==="sleep"){this.drawEyes(0.05);this.scale.y=0.78;this.y=38;}
    if(state==="walk"||state==="run"||state==="follow_cursor"){this.x=Math.sin(t*(state==="run"?7:4))*12;this.legs.y=Math.sin(t*9)*4;}
    if(state==="jump"||state==="happy"||state==="celebrate")this.y=-Math.abs(Math.sin(t*5))*24;
    if(state==="dragged"){this.rotation=Math.sin(t*5)*0.1;this.tail.rotation=-0.5+Math.sin(t*8)*0.12;this.legs.rotation=Math.sin(t*6)*0.08;}
    if(state==="scared"||state==="surprised"||state==="angry"){this.scale.set(1.08);this.tail.scale.y=1.25;}
    if(state==="portal_enter"||state==="portal_exit"){const portal=new Graphics().circle(140,220,55+Math.sin(t*5)*5).stroke({color:0x493c72,width:10,alpha:0.8});this.fxLayer.addChildAt(portal,0);const phase=state==="portal_enter"?Math.max(.1,Math.abs(Math.sin(t*2))):1;this.scale.set(phase);}
    if(state==="metal_control"){for(let i=0;i<(lowPerformance?3:8);i++){const a=t*2+i*Math.PI/4;const part=new Graphics().roundRect(-6,-3,12,6,3).fill(0xbcc9c2);part.position.set(140+Math.cos(a)*88,145+Math.sin(a)*65);part.rotation=a;this.fxLayer.addChild(part);}}
    if(state==="codex_thinking"){const light=new Graphics().circle(0,0,5).fill(0x78e9a0);light.position.set(140+Math.cos(t*3)*75,100+Math.sin(t*3)*35);this.fxLayer.addChild(light);}
    if(state==="heixiu_split"){for(let i=0;i<Math.min(maxClones,3);i++){const clone=new Graphics().circle(0,0,20).fill(0x111714).poly([-15,-12,-10,-35,0,-18,12,-35,17,-12]).fill(0x111714).circle(-7,-2,3).fill(0x62e18b).circle(7,-2,3).fill(0x62e18b);clone.position.set(75+i*65,225+Math.sin(t*4+i)*8);clone.scale.set(.7);this.clones.addChild(clone);}}
  }
}
