// Browser-only adaptations of the public repositories. No APIs, real records or persistence.
export function fraudAnalyze(rows,model){
 const state=new Map();
 return [...rows].sort((a,b)=>a.time.localeCompare(b.time)||a.sno-b.sno).map(r=>{
  const t=Date.parse(r.time.replace(' ','T')+'Z'),p=state.get(r.payerAcc)||{recent:[],seen:new Set(),count:0,total:0};
  p.recent=p.recent.filter(x=>t-x<=600000);
  const mean=p.count?p.total/p.count:null,features=[Math.log1p(r.amount),Math.log1p(p.recent.length),Number(p.count>0&&!p.seen.has(r.payeeAcc)),p.count?Math.log1p(r.amount)-Math.log1p(mean):0,Number(!p.count)];
  const score=1/(1+Math.exp(-(model.intercept+features.reduce((z,x,i)=>z+model.coefficients[i]*(x-model.mean[i])/model.scale[i],0))));
  const result={...r,features,score,flagged:score>=model.threshold,recent:p.recent.length,priorMean:mean,newRecipient:!!features[2]};
  p.recent.push(t);p.seen.add(r.payeeAcc);p.count++;p.total+=r.amount;state.set(r.payerAcc,p);
  return result;
 });
}
export const siemAttack = Object.freeze({
 'AUTH-001': {id:'T1110.001',name:'Password Guessing',url:'https://attack.mitre.org/techniques/T1110/001/'},
 'AUTH-002': {id:'T1078',name:'Valid Accounts',url:'https://attack.mitre.org/techniques/T1078/'},
 'NET-001': {id:'T1046',name:'Network Service Discovery',url:'https://attack.mitre.org/techniques/T1046/'}
});
export function siemDetect(events){
 const failures=new Map(),connections=new Map(),alerted=new Set(),results=[];
 const sorted=[...events].sort((a,b)=>Date.parse(a.timestamp)-Date.parse(b.timestamp)||a.id.localeCompare(b.id));
 const add=(rule,severity,title,key,event,evidence,recommendation)=>{
  if(alerted.has(rule+key))return;alerted.add(rule+key);
  results.push({id:rule+':'+event.id,rule,severity,title,source:event.src,target:event.target,evidence:evidence.map(e=>e.id),recommendation,timestamp:event.timestamp,attack:siemAttack[rule]});
 };
 for(const e of sorted){
  const now=Date.parse(e.timestamp),key=JSON.stringify([e.src,e.target]);
  if(e.kind==='auth_failed'||e.kind==='auth_success'){
   const q=(failures.get(key)||[]).filter(x=>now-Date.parse(x.timestamp)<=60000);
   if(e.kind==='auth_failed'){q.push(e);if(q.length>=5)add('AUTH-001','High','Repeated authentication failures',key,e,q,'Verify the account owner and source; review MFA and authentication logs.');}
   else if(q.length>=5)add('AUTH-002','High','Successful login after repeated failures',key,e,[...q,e],'Confirm whether the login was authorized; review session and account activity.');
   failures.set(key,q);
  }else if(e.kind==='connection'){
   const q=(connections.get(key)||[]).filter(x=>now-Date.parse(x.timestamp)<=60000);q.push(e);
   if(new Set(q.map(x=>x.port)).size>=8)add('NET-001','Medium','Multiple destination ports contacted',key,e,q,'Confirm approved scanning or troubleshooting; review related network logs.');
   connections.set(key,q);
  }
 }
 return results;
}
export function scoreRange(v,lo,hi,failLo,failHi){
 if(v>=lo&&v<=hi)return 100;
 if(v<=failLo||v>=failHi)return 0;
 return Math.round(1000*(v<lo?(v-failLo)/(lo-failLo):(failHi-v)/(failHi-hi)))/10;
}
export const fieldBaseline={moisture:42,ph:6.5,n:55,p:30,k:180,temp:22,humidity:55,solar:650,stage:'Heading'};
export function fieldStatus(r){
 const scores={moisture:scoreRange(r.moisture,30,50,15,65),npk:Math.round((scoreRange(r.n,40,70,15,90)+scoreRange(r.p,20,40,8,55)+scoreRange(r.k,150,220,90,260))/3*10)/10,temperature:scoreRange(r.temp,15,25,5,38),humidity:scoreRange(r.humidity,40,70,20,90),solar:scoreRange(r.solar,400,900,100,1000)};
 const weights={moisture:.25,npk:.25,temperature:.2,humidity:.15,solar:.15};
 const score=Math.round(Object.entries(scores).reduce((s,[key,value])=>s+value*weights[key],0)*10)/10;
 const flags=[];
 if(r.moisture<25)flags.push('Drought stress: low soil moisture');else if(r.moisture>55)flags.push('Waterlogging risk');
 if(r.ph<5.8)flags.push('Soil too acidic');else if(r.ph>7.3)flags.push('Soil too alkaline');
 if(r.n<30)flags.push('Nitrogen deficiency');if(r.p<15)flags.push('Phosphorus deficiency');if(r.k<120)flags.push('Potassium deficiency');
 if(r.temp>32&&['Booting','Heading','Ripening'].includes(r.stage))flags.push('Heat stress risk during '+r.stage);else if(r.temp>34)flags.push('General heat stress risk');else if(r.temp<10)flags.push('Cold stress risk');
 if(r.humidity>75)flags.push('High humidity — elevated fungal disease risk');if(r.solar<150)flags.push('Low sunlight');
 return {score,scores,flags,classification:score>=80?'Healthy':score>=60?'Moderate stress':score>=40?'Stressed':'Critical'};
}
export const normalizeQuestion=q=>q.toLowerCase().replace(/[^\p{L}\p{N}_\s]/gu,'').trim().replace(/\s+/g,' ');
export function lookupQuestion(kb,question){
 const q=normalizeQuestion(question);if(!q)return null;
 return kb.find(r=>normalizeQuestion(r.question)===q)?.answer??null;
}
export const supervisorSeed=[{question:'What are your hours?',answer:'Fictional salon: Monday–Friday 9 AM–7 PM, Saturday 10 AM–5 PM.'},{question:'What services do you offer?',answer:'Haircuts, coloring, styling, and spa treatments.'},{question:'Do you accept walk-ins?',answer:'Walk-ins depend on stylist availability.'}];
export function resolveRequest(state,id,answer){
 const pending=state.requests.find(r=>r.id===id&&r.status==='pending');
 if(!pending||!answer.trim()||answer.length>500)return state;
 return {requests:state.requests.map(r=>r.id===id?{...r,status:'resolved',answer:answer.trim()}:r),kb:[...state.kb,{question:pending.question,answer:answer.trim()}]};
}
