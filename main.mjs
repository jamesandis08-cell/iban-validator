#!/usr/bin/env node
import{readFileSync,writeFileSync,mkdirSync,readdirSync}from'node:fs';
import{join}from'node:path';
const VAL=new Int16Array(256).fill(-1);
const MULT=new Uint8Array(256);
const UP=new Uint8Array(256);
for(let i=0;i<256;i++)UP[i]=i;
for(let i=0x30;i<=0x39;i++){VAL[i]=i-0x30;MULT[i]=10;}
for(let i=0x41;i<=0x5a;i++){VAL[i]=i-0x37;MULT[i]=100;}
for(let i=0x61;i<=0x7a;i++){VAL[i]=i-0x57;MULT[i]=100;UP[i]=i-0x20;}
function solve(buf){
  if(buf.length===0)return Buffer.alloc(0);
  let lfCount=0,pos=0;
  while((pos=buf.indexOf(10,pos))!==-1){lfCount++;pos++;}
  let lines=lfCount;
  if(buf[buf.length-1]!==10)lines++;
  const out=Buffer.allocUnsafe(lines*11);
  let op=0;
  let n=0,bad=false,acc=0,fmult=1,fval=0,cc1=88,cc2=88,c1ok=false,c2ok=false;
  const fin=()=>{
    if(!(c1ok&&c2ok)){cc1=88;cc2=88;}
    let valid=!bad&&n>=15&&n<=34&&((acc%97)*fmult+fval)%97===1;
    out[op++]=cc1;out[op++]=cc2;out[op++]=32;
    if(valid){out[op++]=86;out[op++]=65;out[op++]=76;out[op++]=73;out[op++]=68;}
    else{out[op++]=73;out[op++]=78;out[op++]=86;out[op++]=65;out[op++]=76;out[op++]=73;out[op++]=68;}
    out[op++]=10;
    n=0;bad=false;acc=0;fmult=1;fval=0;cc1=88;cc2=88;c1ok=false;c2ok=false;
  };
  for(let i=0;i<buf.length;i++){
    const c=buf[i];
    if(c===10){fin();continue;}
    if(c===32)continue;
    const v=VAL[c];
    const isLetter=v>=10;
    if(n===0){cc1=UP[c];c1ok=isLetter&&v>=0;}
    else if(n===1){cc2=UP[c];c2ok=isLetter&&v>=0;}
    if(n<2){if(!isLetter)bad=true;}
    else if(n<4){if(isLetter)bad=true;}
    else{if(v<0)bad=true;}
    if(v<0)bad=true;
    if(v>=0){
      if(n<4){fmult*=MULT[c];fval=fval*MULT[c]+v;}
      else{if(acc>1e9)acc%=97;acc=acc*MULT[c]+v;}
    }
    n++;
  }
  if(buf[buf.length-1]!==10){fin();}
  return out.subarray(0,op);
}
let files=[];
try{files=readdirSync('/input').filter(f=>f.endsWith('.in'))}catch{}
if(files.length){
  mkdirSync('/output',{recursive:true});
  for(const f of files){
    const data=readFileSync(join('/input',f));
    const out=solve(data);
    writeFileSync(join('/output',f.slice(0,-3)+'.out'),out);
  }
}else{
  const data=readFileSync(0);
  const out=solve(data);
  if(out.length)process.stdout.write(out);
}