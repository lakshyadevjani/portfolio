// Browser port of the repository's deterministic normalized-event rules.
const technique=(id,name,path=id.replace('.','/'))=>({id,name,url:'https://attack.mitre.org/techniques/'+path+'/'});
export const siemAttack=Object.freeze({
 'AUTH-001':technique('T1110.001','Password Guessing'),'AUTH-002':technique('T1078','Valid Accounts'),
 'NET-001':technique('T1046','Network Service Discovery'),'AUTH-003':technique('T1110.003','Password Spraying'),
 'AUTH-004':technique('T1110','Brute Force'),'NET-002':technique('T1046','Network Service Discovery')
});
const order=(a,b)=>Date.parse(a.timestamp)-Date.parse(b.timestamp)||(a.id<b.id?-1:a.id>b.id?1:0);
export function siemDetect(events){
 const maps=Array.from({length:5},()=>new Map()),[failures,connections,bySource,byAccount,byService]=maps,alerted=new Map(),results=[];
 const queue=(map,key,now,event)=>{const q=(map.get(key)||[]).filter(x=>now-Date.parse(x.timestamp)<=60000);if(event)q.push(event);map.set(key,q);return q;};
 const unique=(q,key)=>new Set(q.map(e=>e[key])).size;
 const add=(rule,severity,title,key,event,evidence,recommendation)=>{
  const fingerprint=JSON.stringify([rule,key]),now=Date.parse(event.timestamp);
  if(alerted.has(fingerprint)&&now-alerted.get(fingerprint)<=60000)return;alerted.set(fingerprint,now);
  results.push({id:rule+':'+event.id,rule,severity,title,source:event.src,target:event.target,evidence:evidence.map(e=>e.id),recommendation,timestamp:event.timestamp,attack:siemAttack[rule]});
 };
 for(const e of [...events].sort(order)){
  const now=Date.parse(e.timestamp),key=JSON.stringify([e.src,e.target]);
  if(e.kind==='auth_failed'||e.kind==='auth_success'){
   const q=queue(failures,key,now,e.kind==='auth_failed'?e:null);
   if(e.kind==='auth_failed'){
    if(q.length>=5)add('AUTH-001','High','Repeated authentication failures',key,e,q,'Verify the account owner and source, review MFA and authentication logs.');
    const source=queue(bySource,e.src,now,e),account=queue(byAccount,e.target,now,e);
    if(unique(source,'target')>=5)add('AUTH-003','High','Authentication failures across multiple accounts',e.src,e,source,'Check shared authentication infrastructure and approved bulk account activity.');
    if(unique(account,'src')>=4)add('AUTH-004','High','Authentication failures from multiple sources',e.target,e,account,'Review identity provider records and whether the sources are legitimate shared services.');
   }else if(q.length>=5)add('AUTH-002','High','Successful login after repeated failures',key,e,[...q,e],'Confirm whether the login was authorized; review session and account activity.');
  }else if(e.kind==='connection'){
   const q=queue(connections,key,now,e),serviceKey=JSON.stringify([e.src,e.port]),service=queue(byService,serviceKey,now,e);
   if(unique(q,'port')>=8)add('NET-001','Medium','Multiple destination ports contacted',key,e,q,'Confirm approved scanning or troubleshooting; review related network logs.');
   if(unique(service,'target')>=5)add('NET-002','Medium','Same service contacted across multiple destinations',serviceKey,e,service,'Confirm authorized health checks, inventory activity or other expected connections.');
  }
 }
 return results;
}
const messages={auth_failed:'Authentication failed',auth_success:'Successful authentication',connection:'Connection metadata'};
const fields=['id','timestamp','kind','src','target','port'];
const bytes=v=>new TextEncoder().encode(v).length;
function ip(v){
 if(typeof v!=='string'||v.includes('\n')||! /^(?:192\.0\.2|198\.51\.100|203\.0\.113)\.(?:0|[1-9][0-9]{0,2})$/.test(v)||Number(v.split('.').at(-1))>255)throw Error('Use documentation-only IPv4 addresses.');
 return v;
}
export function normalizeBatch(raw){
 if(!Array.isArray(raw)||raw.length<1||raw.length>100)throw Error('Submit 1–100 normalized events per batch.');
 if(bytes(JSON.stringify(raw))>16384)throw Error('Batch exceeds 16 KiB.');
 return raw.map((v,i)=>{try{
  if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).some(k=>![...fields,'message'].includes(k)))throw Error('Only normalized event fields are accepted.');
  if(typeof v.id!=='string'||! /^[A-Za-z0-9_-]{1,40}$/.test(v.id)||v.id.includes('\n'))throw Error('Invalid event ID.');
  if(typeof v.timestamp!=='string'||! /^20\d{2}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(Z|\+00:00)$/.test(v.timestamp)||v.timestamp.includes('\n'))throw Error('Use UTC timestamp with seconds, year 2000–2099.');
  const canonical=v.timestamp.replace('+00:00','Z'),time=Date.parse(canonical);
  if(!Number.isFinite(time)||new Date(time).toISOString().replace('.000Z','Z')!==canonical)throw Error('Invalid calendar timestamp.');
  if(typeof v.kind!=='string'||!Object.hasOwn(messages,v.kind))throw Error('Unsupported event kind.');
  const out={id:v.id,timestamp:canonical.replace('Z','+00:00'),kind:v.kind,src:ip(v.src),target:v.target};
  if(v.kind==='connection'){
   out.target=ip(v.target);if(!Number.isInteger(v.port)||v.port<1||v.port>65535)throw Error('Connection port must be an integer from 1 to 65535.');out.port=v.port;
  }else if(typeof v.target!=='string'||! /^[A-Za-z0-9_.@-]{1,64}$/.test(v.target)||!v.target.endsWith('@demo')||Object.hasOwn(v,'port'))throw Error('Use a fictional account alias ending in @demo and omit port.');
  if(Object.hasOwn(v,'message')&&v.message!==messages[v.kind])throw Error('Omit message; no raw log text is stored.');
  out.message=messages[v.kind];return out;
 }catch(e){throw Error('Event '+(i+1)+': '+e.message);}});
}
export function parseBatch(input){
 if(bytes(input)>16384)throw Error('Input exceeds 16 KiB.');
 const value=input.trim();if(!value)throw Error('Enter a JSON array or JSONL.');
 let raw;try{raw=value.startsWith('[')?JSON.parse(value):value.split(/\r?\n/).filter(x=>x.trim()).map(x=>JSON.parse(x));}catch{throw Error('Invalid JSON or JSONL.');}
 return normalizeBatch(raw);
}
export function mergeEvents(existing,batch,limit=2000){
 const seen=new Map(existing.map(e=>[e.id,e])),fresh=[];let duplicates=0,latest=[...existing].sort(order).at(-1);
 for(const e of [...batch].sort(order)){
  const prior=seen.get(e.id);if(prior){if(fields.some(k=>k==='timestamp'?Date.parse(prior[k])!==Date.parse(e[k]):prior[k]!==e[k]))throw Error('Conflicting event ID: '+e.id);duplicates++;continue;}
  if(latest&&order(e,latest)<=0)throw Error('Late event: '+e.id+'. Append after the latest stored timestamp/ID.');
  fresh.push(e);seen.set(e.id,e);latest=e;
 }
 if(existing.length+fresh.length>limit)throw Error('Log capacity reached. Reset the demo to continue.');
 return {events:[...existing,...fresh].sort(order),fresh,duplicates};
}
function metrics(rows){
 const n=key=>rows.filter(r=>r.outcome===key).length,tp=n('TP'),fp=n('FP'),tn=n('TN'),fn=n('FN'),ratio=(a,b)=>b?a/b:null;
 return {tp,fp,tn,fn,count:rows.length,accuracy:ratio(tp+tn,rows.length),precision:ratio(tp,tp+fp),recall:ratio(tp,tp+fn),f1:ratio(2*tp,2*tp+fp+fn),false_positive_rate:ratio(fp,fp+tn)};
}
export function evaluateCases(cases){
 const results=cases.map(c=>{const rules=[...new Set(siemDetect(normalizeBatch(c.events)).map(a=>a.rule))].sort(),alerted=!!rules.length,label=c.expected_suspicious,focus_matched=rules.includes(c.focus_rule),outcome=hit=>hit?(label?'TP':'FP'):(label?'FN':'TN');return {id:c.id,focus_rule:c.focus_rule,description:c.description,expected_suspicious:label,alerted,rules,focus_matched,focus_outcome:outcome(focus_matched),outcome:outcome(alerted),event_count:c.events.length};});
 return {schema:'siem-synthetic-evaluation-v1',unit:'independent scenario: any candidate alert',warning:'Curated synthetic exercise; not an estimate of production accuracy.',metrics:metrics(results),event_count:results.reduce((n,r)=>n+r.event_count,0),by_focus_rule:Object.fromEntries(Object.keys(siemAttack).map(r=>[r,metrics(results.filter(c=>c.focus_rule===r).map(c=>({...c,outcome:c.focus_outcome})))])),results};
}
