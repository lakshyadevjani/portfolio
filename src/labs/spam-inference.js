// Frozen numeric parameters exported by scripts/export_spam_browser.py from the
// MIT-licensed Spam-Detection-Review-Lab (original project: Adams PIERRE DAVID).
// Printable ASCII input only: deliberate parity boundary for JS/Python tokenizer.
export const MODEL_NAMES=['Complement Naive Bayes','Random Forest','Linear SVM','Logistic Regression','XGBoost'];
export function validSpamText(text){return typeof text==='string'&&text.trim().length>0&&text.length<=8000&&/^[\x09\x0a\x0d\x20-\x7e]+$/.test(text);}
function normalize(text){return text.normalize('NFKC').toLowerCase().replace(/\bhttps?:\/\/[^\s<>"']{1,2048}/gi,' urltoken ').replace(/\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b/gi,' emailtoken ').replace(/\d+/g,' numtoken ').trim().split(/\s+/).join(' ');}
function ngrams(text,kind){
 if(kind==='word'){const words=text.match(/\b\w{2,}\b/g)||[];return [...words,...words.slice(1).map((w,i)=>words[i]+' '+w)];}
 const result=[];
 for(const word of text.split(/\s+/).filter(Boolean)){
  const w=' '+word+' ';
  for(let n=3;n<=5;n++){let offset=0;result.push(w.slice(0,n));while(offset+n<w.length){offset++;result.push(w.slice(offset,offset+n));}if(offset===0)break;}
 }
 return result;
}
export function makeSpamClassifier(vectorizers,linear,forest,xgb){
 const dictionaries=vectorizers.map(v=>new Map(v.terms.map((t,i)=>[t,i])));
 const dot=(w,x)=>x.reduce((sum,v,i)=>sum+w[i]*v,0);
 function vector(text){
  let normalized=normalize(text),out=[];
  vectorizers.forEach((v,k)=>{
   const counts=new Float64Array(v.terms.length);
   for(const token of ngrams(normalized,v.kind)){const i=dictionaries[k].get(token);if(i!==undefined)counts[i]++;}
   let sum=0;for(let i=0;i<counts.length;i++){if(counts[i])counts[i]=(1+Math.log(counts[i]))*v.idf[i];sum+=counts[i]*counts[i];}
   if(sum){const norm=Math.sqrt(sum);for(let i=0;i<counts.length;i++)counts[i]/=norm;}
   out.push(...counts);
  });
  return out;
 }
 function forestVote(x){
  let prob=0;
  for(const tree of forest){let i=0;while(tree[i][0]>=0){const [f,t,left,right]=tree[i];i=Math.fround(x[f])<=t?left:right;}prob+=tree[i][4];}
  return Number(prob/forest.length>0.5);
 }
 function treeValue(node,x){while(Array.isArray(node)){const [idx,threshold,missingYes,yes,no]=node;const value=Math.fround(x[idx]);node=(value===0?missingYes:value<Math.fround(threshold))?yes:no;}return node;}
 return text=>{
  if(!validSpamText(text))throw Error('Use 1–8,000 ASCII characters (English text).');
  const x=vector(text);
  const votes=[Number(dot(linear.nb,x)>0),forestVote(x),Number(dot(linear.svm.w,x)+linear.svm.b>0),Number(dot(linear.lr.w,x)+linear.lr.b>0),Number(xgb.base+xgb.trees.reduce((s,t)=>s+treeValue(t,x),0)>0)];
  const score=Math.min(1,Math.max(0,votes.reduce((s,v,i)=>s+v*linear.weights[i],0)));
  return {votes,weights:linear.weights,score,isSpam:score>linear.threshold};
 };
}
export function textCues(text){
 const t=text.toLowerCase(),urls=t.match(/\bhttps?:\/\/[^\s<>"']{1,2048}/gi)||[],cues=[];
 if(urls.length)cues.push('Link present — inspect independently; never opened.');
 if(/\b(urgent|urgently|immediately|act now|within an hour|final notice|before expiry|expires in minutes|suspend(?:ed)?|cancelled)\b/.test(t))cues.push('Time-pressure language.');
 if(/\b(verify|confirm|enter|share|send|reply with|provide|submit|request)\b.{0,80}\b(password|pin|otp|one.time code|verification code|recovery code|credentials|login details|card details|billing details)\b/.test(t))cues.push('Possible credential request.');
 if(/\b(transfer (?:money|funds|cash)|pay (?:a|an|through)|upfront fee|processing fee|gift cards|advance release fee|new account|new payment address)\b/.test(t))cues.push('Payment-related language.');
 if(/\b(confidential request|do not contact|keep (?:the request|this) confidential|bypass the normal approval|account alert|selected for|unusual activity)\b/.test(t))cues.push('Social-engineering context.');
 if(urls.some(u=>{try{const parsed=new URL(u);return parsed.username||/^\d+(?:\.\d+){3}$/.test(parsed.hostname);}catch{return false;}}))cues.push('Unusual URL structure.');
 return cues;
}
