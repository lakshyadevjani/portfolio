// Shared healthcare demo model. All seed readings and identifiers are invented.
// Input bounds are software-format constraints only, not clinical reference ranges.
export const METRICS = Object.freeze([
  {key:'glucose',label:'Blood glucose',unit:'mg/dL',min:0,max:1000,step:1},
  {key:'systolic',label:'Systolic pressure',unit:'mmHg',min:0,max:300,step:1},
  {key:'diastolic',label:'Diastolic pressure',unit:'mmHg',min:0,max:300,step:1},
  {key:'oxygen',label:'Oxygen saturation',unit:'%',min:0,max:100,step:1},
  {key:'temperature',label:'Body temperature',unit:'°C',min:0,max:70,step:0.1},
  {key:'weight',label:'Weight',unit:'kg',min:0,max:400,step:0.1}
]);
export const MOODS=['Neutral','Happy','Sad','Anxious','Angry'];
export const PRESETS=Object.freeze({
  morning:Object.freeze({glucose:106,systolic:119,diastolic:78,oxygen:98,temperature:36.6,weight:65.2,mood:'Neutral',pain:1}),
  afternoon:Object.freeze({glucose:118,systolic:124,diastolic:80,oxygen:97,temperature:36.8,weight:65.3,mood:'Happy',pain:2}),
  evening:Object.freeze({glucose:110,systolic:121,diastolic:79,oxygen:98,temperature:36.7,weight:65.1,mood:'Anxious',pain:3})
});
export const QUESTIONS=Object.freeze([
  {question:'How do I record a wellness check-in?',reply:'Open Record sample vitals, select a fictional reading, and save it. It will appear in the history table and trend chart.'},
  {question:'Can I review previous measurements?',reply:'Yes. The history chart displays recorded sample values by metric, and Export CSV downloads the fictional readings. This demonstrates record keeping, not clinical assessment.'},
  {question:'How does the Calm Protocol work?',reply:'The Calm Protocol is an optional session timer. Start or finish it manually. The workflow does not infer stress, diagnose conditions or contact anyone.'},
  {question:'Can JESSY notify a caregiver?',reply:'The demo can prepare a fixed, fictional notification payload. A human must review and approve or deny it. No person, phone number or external service is contacted.'}
]);
export const ACTIONS=Object.freeze({
  'caregiver-check-in':{label:'Caregiver check-in test',message:'Fictional caregiver check-in request; simulation only.'},
  'wellness-follow-up':{label:'Wellness follow-up test',message:'Fictional wellness follow-up request; simulation only.'},
  'calm-session':{label:'Calm session log test',message:'Fictional calm session workflow; simulation only.'}
});
export function seedRecords(){
  return [
    {id:'V-001',day:'Day 1',...PRESETS.morning,glucose:102,temperature:36.5},
    {id:'V-002',day:'Day 2',...PRESETS.afternoon,glucose:116,weight:65.4},
    {id:'V-003',day:'Day 3',...PRESETS.evening,glucose:108,mood:'Neutral'},
    {id:'V-004',day:'Day 4',...PRESETS.morning,glucose:105,oxygen:99}
  ];
}
export function validateReading(form){
  const reading={};
  for(const {key,min,max,step} of METRICS){
    const raw=form[key]; const value=Number(raw);
    if(raw===null||raw===undefined||String(raw).trim()===''||!Number.isFinite(value)||value<min||value>max||Math.abs(value/step-Math.round(value/step))>1e-7) return null;
    reading[key]=value;
  }
  if(reading.diastolic>reading.systolic||!MOODS.includes(form.mood)||String(form.pain).trim()===''||!Number.isInteger(Number(form.pain))||Number(form.pain)<0||Number(form.pain)>10) return null;
  return {...reading,mood:form.mood,pain:Number(form.pain)};
}
export function appendReading(records,form){
  const reading=validateReading(form);
  if(!reading||records.length>=40) return records;
  const n=records.length+1;
  return [...records,{id:'V-'+String(n).padStart(3,'0'),day:'Day '+n,...reading}];
}
export function prepareAction(kind,id){
  if(!Object.hasOwn(ACTIONS,kind)||!/^DEMO-[0-9]{4}$/.test(id)) return null;
  return {id,kind,status:'pending',destination:'Simulated n8n webhook',payload:{requestId:id,message:ACTIONS[kind].message,test:true}};
}
export function decideAction(items,id,decision){
  if(!['simulated','denied'].includes(decision)) return items;
  return items.map(x=>x.id===id&&x.status==='pending'?{...x,status:decision}:x);
}
export function demoCsv(records){
  const keys=['id','day',...METRICS.map(x=>x.key),'mood','pain'];
  return [keys.join(','),...records.map(r=>keys.map(k=>String(r[k])).join(','))].join('\r\n');
}
