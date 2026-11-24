// Read-only: on-chain HF (SDK devInspect) for addresses listed in a JSON file.
import { getHealthFactor } from '@naviprotocol/lending';
import * as fs from 'node:fs';
const dir=new URL('.',import.meta.url).pathname; const f=process.argv[2]||'navi-check.json';
const a:string[]=JSON.parse(fs.readFileSync(dir+f,'utf8')); const out:Record<string,number|string>={};
let i=0; async function w(){ while(i<a.length){ const x=a[i++]; try{ out[x]=await getHealthFactor(x);}catch(e:any){out[x]='err:'+String(e?.message||e).slice(0,80);} } }
await Promise.all(Array.from({length:8},w));
fs.writeFileSync(dir+f.replace('.json','-hf.json'),JSON.stringify(out,null,1)); console.log(JSON.stringify(out,null,1));
