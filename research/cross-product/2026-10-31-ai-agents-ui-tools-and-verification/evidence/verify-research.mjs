import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import {fileURLToPath,pathToFileURL} from 'node:url';

const session=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const workspace=path.resolve(session,'../../..');
const read=name=>JSON.parse(fs.readFileSync(path.join(session,'evidence',name),'utf8'));
const digest=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');

export function verifyUiEvidence(){
  const checks=[];
  const check=(name,pass)=>checks.push({name,pass:Boolean(pass)});
  const sources=read('primary-source-index.json').sources;
  check('eighteen primary pages retrieved',sources.length===18&&sources.every(s=>s.status==='retrieved'));
  for(const source of sources)check('source bytes retained: '+source.id,digest(fs.readFileSync(source.file))===source.sha256);
  const local=read('local-gstack-source.json');
  check('local source matched pinned commit at acquisition',local.sourceDiff.length===0&&local.version==='1.84.1');
  for(const source of local.files)check('local source unchanged: '+source.repoPath,digest(fs.readFileSync(source.path))===source.sha256);
  const events=read('ui-lab-transcript.json');
  const event=name=>events.find(e=>e.step===name);
  const observation=name=>JSON.parse(event(name).output.trim());
  check('all recorded browser commands completed',events.every(e=>e.exit_code===0));
  const real=observation('verify-record');
  check('real save returned correct record values',real.rows.length===1&&real.rows[0].state==='In review'&&real.rows[0].title==='Verified task 2026-10-31');
  const ghost=observation('clean-ghost-ui-and-api');
  check('false UI success reproduced',ghost.visibleMessage==='Saved successfully'&&ghost.visibleGhost===true);
  check('ghost absent from fresh backend read',ghost.records.length===1&&ghost.records.every(r=>!r.title.includes('Ghost')));
  check('ghost absent after reload',observation('ghost-reload-verification').ghostPresent===false);
  const db=read('database-readback.json');
  check('independent database readback',db.readOnly===true&&db.rows.length===1&&db.ghostPersisted===false);
  const postCount=name=>(event(name).output.match(/POST http:\/\/127\.0\.0\.1:18764\/api\/tasks/g)||[]).length;
  check('pretend save added no POST',postCount('before-ghost-network')===postCount('after-ghost-network'));
  check('real write recorded 201',event('after-ghost-network').output.includes('POST http://127.0.0.1:18764/api/tasks → 201'));
  check('invalid submission produced alert',event('validation-diff').output.includes('Title needs at least 3 characters'));
  check('clean fake-save console had no errors',event('clean-ghost-console').output.includes('(no console errors)'));
  const mobile=observation('mobile-layout');
  check('mobile width checked without overflow',mobile.viewport===375&&mobile.documentWidth===375&&mobile.overflow===false);
  for(const name of ['01-annotated-baseline.png','02-misleading-success.png','03-mobile-persisted.png']){
    const bytes=fs.readFileSync(path.join(session,'screenshots',name));
    check('real PNG evidence: '+name,bytes.length>1000&&bytes.subarray(1,4).toString()==='PNG');
  }
  const docs=fs.readdirSync(session).filter(n=>n.endsWith('.md'));
  check('ten report documents exist',docs.length===10);
  for(const name of docs){
    const text=fs.readFileSync(path.join(session,name),'utf8');
    for(const match of text.matchAll(/\]\(([^)]+)\)/g)){
      const link=match[1];if(/^(https?:|#)/.test(link))continue;
      check('local link '+name+' '+link,fs.existsSync(path.resolve(session,link.split('#')[0].replace(/:\d+$/,''))));
    }
  }
  check('locked sentence present',fs.readFileSync(path.join(session,'README.md'),'utf8').includes('Locked sentence:'));
  check('draft procedure requires owner approval',fs.readFileSync(path.join(session,'06-reusable-ui-research-prompt.md'),'utf8').includes('owner approval'));
  const context={window:{}};
  vm.runInNewContext(fs.readFileSync(path.join(workspace,'research-data.js'),'utf8'),context,{timeout:10000});
  const prefix=path.relative(workspace,session)+'/';
  const bundled=context.window.__MANIFEST__.filter(e=>e.p.startsWith(prefix));
  check('all ten documents in offline bundle',bundled.length===10);
  for(const entry of bundled)check('offline content equality '+entry.p,context.window.__DOCS__[entry.p]===fs.readFileSync(path.join(workspace,entry.p),'utf8'));
  return {status:checks.every(c=>c.pass)?'ok':'error',checks};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
  const result=verifyUiEvidence();
  fs.writeFileSync(path.join(session,'evidence','verification.json'),JSON.stringify(result,null,2)+'\n');
  console.log(JSON.stringify({status:result.status,checks:result.checks.length,failed:result.checks.filter(c=>!c.pass).map(c=>c.name)}));
  process.exitCode=result.status==='ok'?0:1;
}
