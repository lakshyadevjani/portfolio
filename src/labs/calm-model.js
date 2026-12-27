// Adapted from CalmSense-IoT-Lab public/simulation.js; unchanged calculations.

 const metrics={
  hr:{label:'Heart rate',unit:'bpm',min:20,max:250,weight:30,color:'#52c8bb'},
  gsr:{label:'Skin conductance',unit:'µS',min:0,max:100,weight:35,color:'#ad96e5'},
  spo2:{label:'Oxygen saturation',unit:'%',min:0,max:100,weight:20,color:'#65a7f0'},
  temp:{label:'Temperature',unit:'°C',min:25,max:50,weight:15,color:'#e8a767'}
 };
 const scenarios={baseline:'Baseline',variation:'Signal variation',recovery:'Return to baseline'};
 const clamp=(n,lo=0,hi=100)=>Math.min(hi,Math.max(lo,n));
 const round=(n,d=1)=>Number(n.toFixed(d));
 function validReading(r){
  return r!==null&&typeof r==='object'&&!Array.isArray(r)&&Object.entries(metrics).every(([k,m])=>typeof r[k]==='number'&&Number.isFinite(r[k])&&r[k]>=m.min&&r[k]<=m.max)&&typeof r.deviceConnected==='boolean'&&(!Object.hasOwn(r,'scenario')||Object.hasOwn(scenarios,r.scenario)||r.scenario==='legacy');
 }
 // Original heuristic: preserve exactly the four weighted components from the existing code.
 function score(r){
  const raw={hr:clamp((r.hr-60)/60*100),gsr:clamp(r.gsr/15*100),spo2:clamp((100-r.spo2)/12*100),temp:clamp((r.temp-36)/2*100)};
  const contributions=Object.fromEntries(Object.keys(metrics).map(k=>[k,raw[k]*metrics[k].weight/100]));
  const index=Math.round(Object.values(contributions).reduce((a,b)=>a+b,0));
  return {index,contributions,band:index<35?'Lower score':index<65?'Middle score':'Upper score'};
 }
 function normalized(r,timestamp=null){
  if(!validReading(r))throw new TypeError('Invalid reading');
  return {hr:r.hr,gsr:r.gsr,spo2:r.spo2,temp:r.temp,stressIndex:score(r).index,timestamp,deviceConnected:r.deviceConnected,source:'simulation',scenario:r.scenario||'legacy'};
 }
 // Index-based deterministic variation (no real measurement, device or random seed needed).
 function sampleAt(sequence,scenario='baseline'){
  if(!Number.isSafeInteger(sequence)||sequence<0||!Object.hasOwn(scenarios,scenario))throw new TypeError('Invalid scenario/sequence');
  const t=sequence%32, jitter=Math.sin(t*1.31), jitter2=Math.cos(t*.73);
  const intensity=scenario==='variation'?.7+.3*Math.sin(t*.34):scenario==='recovery'?Math.max(0,1-t/20)*.78:0;
  return {hr:round(76+47*intensity+3*jitter,0),gsr:round(4.8+8.7*intensity+.6*jitter2),spo2:round(98-5*intensity+.5*jitter,0),temp:round(36.6+1.05*intensity+.15*jitter2),deviceConnected:true,scenario};
 }
 function fixture(){
  const readings=Array.from({length:18},(_,i)=>normalized(sampleAt(i,i<9?'baseline':'variation'),new Date(Date.UTC(2026,11,27,4,0,i*5)).toISOString()));
  return {current:readings.at(-1),history:readings,deviceConnected:true};
 }
 function observations(r){
  const s=score(r);
  return [
   {label:'Model score band',description:s.band+' ('+s.index+'/100). This is a software-model output, not a health classification.'},
   {label:'Largest score contribution',description:Object.entries(s.contributions).sort((a,b)=>b[1]-a[1]).map(([k,v])=>metrics[k].label+' '+v.toFixed(1)+' points')[0]+'.'},
   {label:'Data provenance',description:'Generated sensor-like values. No physical sensor or clinical validation.'}
  ];
 }

export {metrics,scenarios,validReading,score,normalized,sampleAt,fixture,observations};
