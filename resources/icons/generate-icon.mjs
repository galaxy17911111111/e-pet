import { deflateSync } from "node:zlib";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const size=256;const raw=Buffer.alloc((size*4+1)*size);const inside=(x,y,cx,cy,rx,ry)=>((x-cx)/rx)**2+((y-cy)/ry)**2<=1;
for(let y=0;y<size;y++){const row=y*(size*4+1);for(let x=0;x<size;x++){const i=row+1+x*4;const ear=(y>35&&y<116&&((x>48&&x<112&&y>112-(x-48)*1.25)||(x>144&&x<208&&y>112-(208-x)*1.25)));const cat=inside(x,y,128,145,91,87)||ear;const eye=inside(x,y,94,142,13,18)||inside(x,y,162,142,13,18);if(cat||eye){raw[i]=eye?101:14;raw[i+1]=eye?224:20;raw[i+2]=eye?139:17;raw[i+3]=255;}}}
const crcTable=Array.from({length:256},(_,n)=>{let c=n;for(let k=0;k<8;k++)c=(c&1)?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
const crc=(buffer)=>{let c=0xffffffff;for(const byte of buffer)c=crcTable[(c^byte)&255]^(c>>>8);return(c^0xffffffff)>>>0;};
const chunk=(type,data)=>{const name=Buffer.from(type);const out=Buffer.alloc(data.length+12);out.writeUInt32BE(data.length,0);name.copy(out,4);data.copy(out,8);out.writeUInt32BE(crc(Buffer.concat([name,data])),8+data.length);return out;};
const ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(size,0);ihdr.writeUInt32BE(size,4);ihdr.set([8,6,0,0,0],8);const png=Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk("IHDR",ihdr),chunk("IDAT",deflateSync(raw)),chunk("IEND",Buffer.alloc(0))]);
const header=Buffer.alloc(22);header.writeUInt16LE(0,0);header.writeUInt16LE(1,2);header.writeUInt16LE(1,4);header[6]=0;header[7]=0;header[8]=0;header[9]=0;header.writeUInt16LE(1,10);header.writeUInt16LE(32,12);header.writeUInt32LE(png.length,14);header.writeUInt32LE(22,18);writeFileSync(fileURLToPath(new URL("icon.ico",import.meta.url)),Buffer.concat([header,png]));
