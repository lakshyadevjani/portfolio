import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {projects} from '../src/data/projects.js';
import {getProjectDemo,projectDemos} from '../src/data/projectDemos.js';
import {fraudAnalyze,siemDetect,fieldStatus,fieldBaseline,resolveRequest,lookupQuestion,supervisorSeed} from '../src/labs/lab-models.js';
import {classifyLog,correlate} from '../src/labs/threat-rules.js';
import {score,sampleAt} from '../src/labs/calm-model.js';
import {makeSpamClassifier,validSpamText} from '../src/labs/spam-inference.js';
import {generateRsaKeyPair,encryptDirect,decryptDirect,encryptHybrid,decryptHybrid} from '../src/labs/rsa-crypto.js';
const data=name=>JSON.parse(readFileSync(new URL('../src/labs/data/'+name+'.json',import.meta.url),'utf8'));
test('project demos are explicit, unique, and never fall back to SIEM',()=>{
 const local=Object.entries(projectDemos).filter(([,v])=>v.href.startsWith('/demo/'));
 assert.equal(local.length,0);assert.equal(new Set(Object.values(projectDemos).map(v=>v.href)).size,Object.keys(projectDemos).length);
 for(const [id,v] of local){assert.equal(v.href,'/demo/'+id);assert.ok(projects.find(p=>p.id===id));}
 assert.equal(getProjectDemo('vulnscan-dependency-scanner').href,projects.find(p=>p.id==='vulnscan-dependency-scanner').demoLink);
 assert.equal(getProjectDemo('vulnscan-dependency-scanner').external,true);
 assert.equal(projects.find(p=>p.id==='vulnscan-dependency-scanner').link,null);
 assert.equal(getProjectDemo('constructor'),null);
 assert.equal(getProjectDemo('dpdp-compliance-checker').href,projects.find(p=>p.id==='dpdp-compliance-checker').demoLink);
 assert.equal(getProjectDemo('siem-security-monitoring').href,projects.find(p=>p.id==='siem-security-monitoring').demoLink);
 assert.equal(getProjectDemo('siem-security-monitoring').external,true);
 assert.equal(getProjectDemo('threat-detection-dashboard').href,projects.find(p=>p.id==='threat-detection-dashboard').demoLink);
 assert.equal(getProjectDemo('threat-detection-dashboard').external,true);
 assert.equal(getProjectDemo('financial-fraud-detection').href,projects.find(p=>p.id==='financial-fraud-detection').demoLink);
 assert.equal(getProjectDemo('financial-fraud-detection').external,true);
 assert.equal(getProjectDemo('ai-spam-detection').href,projects.find(p=>p.id==='ai-spam-detection').demoLink);
 assert.equal(getProjectDemo('ai-spam-detection').external,true);
 assert.equal(getProjectDemo('jessy-ai-assistant').href,projects.find(p=>p.id==='jessy-ai-assistant').demoLink);
 assert.equal(getProjectDemo('jessy-ai-assistant').external,true);
 assert.equal(getProjectDemo('rsa-encryption-app').href,projects.find(p=>p.id==='rsa-encryption-app').demoLink);
 assert.equal(getProjectDemo('rsa-encryption-app').external,true);
 assert.equal(getProjectDemo('human-in-the-loop-ai-supervisor').href,projects.find(p=>p.id==='human-in-the-loop-ai-supervisor').demoLink);
 assert.equal(getProjectDemo('human-in-the-loop-ai-supervisor').external,true);
 assert.equal(getProjectDemo('calmsense-iot-stress-checker').href,projects.find(p=>p.id==='calmsense-iot-stress-checker').demoLink);
 assert.equal(getProjectDemo('calmsense-iot-stress-checker').external,true);
 assert.equal(getProjectDemo('digital-twin-water-pipeline').href,projects.find(p=>p.id==='digital-twin-water-pipeline').demoLink);
 assert.equal(getProjectDemo('digital-twin-water-pipeline').external,true);
 assert.equal(getProjectDemo('lakshyaos-portfolio').href,'/workspace');
});
test('real Web Crypto classic and hybrid round trips',async()=>{
 const pair=await generateRsaKeyPair(2048);const message='Local-demo test';
 assert.equal(await decryptDirect(pair.privateKey,await encryptDirect(pair.publicKey,message)),message);
 assert.equal(await decryptHybrid(pair.privateKey,await encryptHybrid(pair.publicKey,message.repeat(30))),message.repeat(30));
});
test('fraud browser feature and score parity against PHP/Python fixture',()=>{
 const ref=data('fraud-parity'),rows=fraudAnalyze(data('fraud-events'),data('fraud-model'));
 assert.equal(rows.length,ref.length);
 for(const r of rows){const expected=ref.find(x=>x.id===r.sno);assert.ok(Math.abs(r.score-expected.score)<1e-10);
  r.features.forEach((x,i)=>assert.ok(Math.abs(x-expected.features[i])<1e-10));}
});
test('SIEM fixture yields all three evidence-linked temporal rules',()=>{
 const source=data('siem-events'),alerts=siemDetect(source);
 assert.equal(alerts.length,3);assert.deepEqual(alerts.map(a=>a.rule),['AUTH-001','AUTH-002','NET-001']);assert.equal(siemDetect(source.slice(0,4)).length,0);
 assert.deepEqual(alerts.map(a=>a.attack.id),['T1110.001','T1078','T1046']);
 assert.ok(alerts.every(a=>a.timestamp&&a.attack.url.startsWith('https://attack.mitre.org/techniques/')));
 for(const a of alerts)assert.ok(a.evidence.every(id=>source.some(e=>e.id===id)));
});
test('threat matcher distinguishes benign log and escalates repeated failures',()=>{
 assert.equal(classifyLog('No malware detected during routine scan').ruleId,'unclassified');
 const v=classifyLog('Failed password for fictional user');assert.equal(v.ruleId,'auth-failure');assert.equal(correlate(v,4).severity,'low');assert.equal(correlate(v,5).severity,'high');
});
test('CalmSense uses deterministic source model; field thresholds respond to stress',()=>{
 assert.ok(score(sampleAt(0,'variation')).index>score(sampleAt(0,'baseline')).index);
 assert.equal(fieldStatus(fieldBaseline).score,100);const drought=fieldStatus({...fieldBaseline,moisture:18,temp:36});
 assert.ok(drought.score<100);assert.ok(drought.flags.some(f=>/Drought/.test(f)));assert.ok(drought.flags.some(f=>/Heading/.test(f)));
});
test('supervisor learns only a resolved pending request, duplicate resolution is rejected',()=>{
 const state={kb:supervisorSeed,requests:[{id:'r1',question:'Is the stylist available?',status:'pending'}]};
 assert.equal(lookupQuestion(state.kb,state.requests[0].question),null);
 const next=resolveRequest(state,'r1','Fictional booking confirmed');
 assert.equal(lookupQuestion(next.kb,'Is the stylist available?'),'Fictional booking confirmed');assert.equal(resolveRequest(next,'r1','Changed'),next);
});
test('all five exported spam classifiers match Python votes on every ASCII fixture',()=>{
 const classify=makeSpamClassifier(data('spam-vectorizers'),data('spam-linear'),data('spam-forest'),data('spam-xgb'));
 const cases=data('spam-parity');assert.equal(cases.length,372);
 for(const c of cases){const out=classify(c.text);assert.deepEqual(out.votes,c.votes,c.text);assert.ok(Math.abs(out.score-c.score)<1e-9);}
 assert.equal(validSpamText(''),false);assert.equal(validSpamText('café'),false);
});

test('SIEM six-rule engine and 60-case evaluation match Python event evidence and metrics',async()=>{
 const {normalizeBatch,mergeEvents,evaluateCases}=await import('../src/labs/siem-engine.js');
 const cases=[...data('siem-evaluation-cases'),...data('siem-challenge-cases')],reference=data('siem-evaluation-parity');
 const signature=({rule,severity,timestamp,source,target,evidence,attack})=>({rule,severity,timestamp,source,target,evidence,attack});
 assert.deepEqual(evaluateCases(cases),reference.report);
 assert.equal(reference.report.metrics.count,60);assert.equal(reference.report.metrics.fn,11);assert.equal(reference.report.by_focus_rule["AUTH-002"].fn,2);
 for(const c of cases)assert.deepEqual(siemDetect(normalizeBatch(c.events)).map(signature),reference.cases[c.id],c.id);
 const seed=data('siem-events'),extra=normalizeBatch(data('siem-additional-events')),merged=mergeEvents(seed,extra);
 assert.equal(merged.events.length,33);
 assert.deepEqual(siemDetect(merged.events).map(signature),reference.extended);
 assert.equal(mergeEvents(merged.events,extra).duplicates,14);
 assert.throws(()=>mergeEvents(merged.events,[{...extra[0],target:'conflict@demo'}]),/Conflicting/);
 assert.throws(()=>mergeEvents(merged.events,[{...extra[0],id:'late'}]),/Late/);
});
test('SIEM JSON/JSONL ingestion rejects private IPs and arbitrary raw message fields',async()=>{
 const {parseBatch}=await import('../src/labs/siem-engine.js'),extra=data('siem-additional-events');
 assert.deepEqual(parseBatch(JSON.stringify(extra)),parseBatch(extra.map(e=>JSON.stringify(e)).join('\n')));
 for(const change of [{src:'10.0.0.1'},{src:'192.0.2.1\n'},{timestamp:'2026-02-30T09:00:00Z'},{message:'raw sensitive content'},{kind:['auth_failed']},{port:true}])assert.throws(()=>parseBatch(JSON.stringify([{...extra[0],...change}])));
});
