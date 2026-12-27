import { test } from 'node:test';
import assert from 'node:assert/strict';
import { terminalCommand, askJessy, applications, portfolioCounts, challenges, samples } from '../src/os/model.js';
import { projects } from '../src/data/projects.js';
import { skills, certifications } from '../src/data/resume.js';

test('all profile counts derive from existing portfolio data',()=>{
 assert.equal(portfolioCounts.projects,projects.length);
 assert.equal(portfolioCounts.skills,skills.length);
 assert.equal(portfolioCounts.certifications,certifications.filter(c=>c.code==='CISCO').length);
});
test('terminal commands navigate to approved applications only',()=>{
 for(const app of applications) assert.deepEqual(terminalCommand('open '+app.id).action,{type:'open',id:app.id});
 assert.deepEqual(terminalCommand('open siem').action,{type:'open',id:'soc'});
 assert.equal(terminalCommand('open https://example.com').action,undefined);
 assert.equal(terminalCommand('whoami; curl attacker.test').action,undefined);
 assert.equal(terminalCommand('sudo rm -rf /').action,undefined);
 assert.match(terminalCommand('whoami').text,/Lakshya/);
 assert.match(terminalCommand('projects').text,/RSA Encryption/);
 assert.equal(terminalCommand('clear').action.type,'clear');
});
test('JESSY uses portfolio facts and handles missing facts honestly',()=>{
 assert.match(askJessy('explain SIEM').text,/Scapy/);
 assert.match(askJessy('What is his favorite colour?').text,/only answer/);
 assert.equal(askJessy('open security centre').open,'soc');
 assert.equal(askJessy('open https://example.com').open,undefined);
});
test('all demo events use documentation-only network addresses and valid severities',()=>{
 assert.ok(samples.every(s=>/^(192\.0\.2|198\.51\.100|203\.0\.113)\.\d+$/.test(s.source)));
 assert.ok(samples.every(s=>['Low','Medium','High'].includes(s.severity)));
});
test('CTF challenges contain a valid answer and explanation',()=>{
 assert.ok(challenges.every(c=>c.options[c.answer] && c.explanation));
 assert.equal(new Set(challenges.map(c=>c.id)).size,challenges.length);
});
test('new projects are available throughout the portfolio without exposing the private repo',()=>{
  const ids=['vulnscan-dependency-scanner','ai-spam-detection','lakshyaos-portfolio'];
  assert.equal(projects.length,12);
  for(const id of ids) assert.ok(projects.some(p=>p.id===id));
  assert.ok(projects.find(p=>p.id===ids[0]).link===null);
  assert.ok(projects.find(p=>p.id===ids[1]).attribution.url.includes('adamspd'));
  assert.match(terminalCommand('projects').text,/VulnScan/);
  assert.match(terminalCommand('projects').text,/AI-Powered Spam Detection/);
  assert.match(terminalCommand('projects').text,/LakshyaOS/);
  assert.equal(askJessy('What is VulnScan?').project,ids[0]);
  assert.equal(askJessy('Explain the spam project').project,ids[1]);
  assert.equal(askJessy('What is LakshyaOS?').project,ids[2]);
});

test('AI Supervisor is listed and JESSY directs visitors to its exact project',()=>{
  const id='human-in-the-loop-ai-supervisor';
  const project=projects.find(p=>p.id===id);
  assert.ok(project);
  assert.equal(project.category,'AI');
  assert.ok(project.tech.includes('LiveKit'));
  assert.ok(project.tech.includes('Groq API'));
  assert.match(terminalCommand('projects').text,/Human-in-the-Loop AI Supervisor/);
  assert.equal(askJessy('Explain the human-in-the-loop AI supervisor').project,id);
  assert.match(askJessy('Tell me about LiveKit').text,/human supervisor/);
});

test('landing and workspace terminals share the portfolio command model',()=>{
 assert.deepEqual(terminalCommand('workspace').action,{type:'route',path:'/workspace'});
 assert.equal(terminalCommand('about').text,terminalCommand('whoami').text);
 assert.equal(terminalCommand('ls projects/').text,terminalCommand('projects').text);
 assert.match(terminalCommand('help').text,/workspace/);
 assert.match(terminalCommand('neofetch').text,/LakshyaOS 3\.0/);
 assert.equal(terminalCommand('open constructor').action,undefined);
 assert.equal(terminalCommand('open __proto__').action,undefined);
});

test('DPDP is featured and assistant project lookups remain correct after reordering',()=>{
  const project=projects[0];
  assert.equal(project.id,'dpdp-compliance-checker');
  assert.equal(project.link,'https://github.com/lakshyadevjani/dpdp-compliance-checker');
  assert.equal(project.demoLink,'https://dpdp-compliance-checker.onrender.com/');
  assert.match(project.sourceNote,/capstone/i);
  assert.match(terminalCommand('projects').text,/DPDP Act 2023/);
  assert.equal(askJessy('Explain DPDP').project,project.id);
  assert.match(askJessy('Explain SIEM').text,/Scapy/);
  assert.match(askJessy('Explain RSA').text,/RSA-OAEP/);
  assert.match(askJessy('Explain Jessy').text,/n8n/);
});

test('fraud project links to the clean public lab and makes synthetic evaluation explicit',()=>{
 const project=projects.find(p=>p.id==='financial-fraud-detection');
 assert.equal(project.link,'https://github.com/lakshyadevjani/Financial-Fraud-Detection-Lab');
 assert.match(project.sourceNote,/legacy history is retained privately/);
 assert.match(project.desc,/6,759 held-out synthetic/);
 assert.equal(askJessy('Explain financial fraud detection').project,project.id);
});


test('threat investigation lab links to reviewed public source and describes synthetic evidence',()=>{
 const project=projects.find(p=>p.id==='threat-detection-dashboard');
 assert.equal(project.link,'https://github.com/lakshyadevjani/Threat-Detection-Lab');
 assert.match(project.desc,/16 reproducible fictional events/);
 assert.match(project.sourceNote,/not proof of attack/);
 assert.equal(askJessy('Explain threat detection').project,project.id);
});

test('JESSY lab links to clean public source and makes external integration limits explicit',()=>{
 const project=projects.find(p=>p.id==='jessy-ai-assistant');
 assert.equal(project.link,'https://github.com/lakshyadevjani/JESSY-Assistant-Lab');
 assert.match(project.desc,/fixed fictional vitals, scripted replies and simulated care review decisions/);
 assert.match(project.desc,/temporary SQLite sessions/);
 assert.match(project.sourceNote,/Only preset inputs are accepted/);
 assert.match(project.sourceNote,/SQLite is not encrypted/);
 assert.equal(askJessy('Explain JESSY').project,project.id);
 assert.match(askJessy('Explain JESSY').text,/separate configuration and testing/);
});

test('CalmSense links to clean public source and identifies simulation provenance',()=>{
 const project=projects.find(p=>p.id==='calmsense-iot-stress-checker');
 assert.equal(project.link,'https://github.com/lakshyadevjani/CalmSense-IoT-Lab');
 assert.match(project.desc,/original weighted stress index/);
 assert.match(project.sourceNote,/no physical sensors or clinical diagnosis/);
 assert.equal(askJessy('Explain CalmSense').project,project.id);
});

test('RSA lab preserves classic format, links to original public repo and describes its actual boundaries',()=>{
 const project=projects.find(p=>p.id==='rsa-encryption-app');
 assert.equal(project.link,'https://github.com/lakshyadevjani/rsa-encryption-project');
 assert.match(project.desc,/classic RSA-OAEP/);
 assert.match(project.desc,/AES-256-GCM/);
 assert.match(project.sourceNote,/localhost-only/);
 assert.equal(askJessy('Explain RSA encryption').project,project.id);
 assert.match(askJessy('Explain RSA encryption').text,/unencrypted/);
});

test('spam lab points at the public clean copy and reports synthetic evaluation honestly',()=>{
 const project=projects.find(p=>p.id==='ai-spam-detection');
 assert.equal(project.link,'https://github.com/lakshyadevjani/Spam-Detection-Review-Lab');
 assert.equal(project.image,'/images/projects/spam-review.png');
 assert.match(project.sourceNote,/Synthetic evaluation/);
 assert.match(project.sourceNote,/seven missed spam/);
 assert.match(project.attribution.url,/adamspd/);
 assert.equal(askJessy('Explain message review').project,project.id);
 assert.match(askJessy('Explain spam detection').text,/not a probability/);
});
