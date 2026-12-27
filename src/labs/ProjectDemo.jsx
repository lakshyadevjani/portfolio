import {useEffect,useState} from 'react';
import {Link,useParams} from 'react-router-dom';
import {projects} from '../data/projects';
import {getProjectDemo} from '../data/projectDemos';
import {RsaDemo,CalmDemo,SiemDemo,ThreatDemo,FraudDemo,WheatDemo,SupervisorDemo,SpamDemo} from './LabViews';
import './labs.css';
import JessyHealthDemo from './JessyHealthDemo';

const demoViews={
 'siem-security-monitoring':{View:SiemDemo,subtitle:'Replay or ingest fictional authentication and network metadata; correlate six rules, investigate evidence and evaluate detection errors.',mode:'Rule-based correlation'},
 'rsa-encryption-app':{View:RsaDemo,subtitle:'Generate real RSA keys and encrypt and decrypt messages using the browser Web Crypto API.',mode:'Real browser cryptography'},
 'threat-detection-dashboard':{View:ThreatDemo,subtitle:'Classify synthetic logs using the original detection rules and review related alerts.',mode:'Interactive rules'},
 'financial-fraud-detection':{View:FraudDemo,subtitle:'Score fictional transactions using the published model and review past-only evidence.',mode:'Trained model · local'},
 'digital-twin-water-pipeline':{View:WheatDemo,subtitle:'Manipulate simulated wheat-field readings and calculate the current source model’s field state.',mode:'Virtual field simulation'},
 'calmsense-iot-stress-checker':{View:CalmDemo,subtitle:'Generate fictional sensor signals and explore their contribution to the model index.',mode:'Sensor simulation'},
 'jessy-ai-assistant':{View:JessyHealthDemo,subtitle:'Record fictional vitals, review measurement history and test wellness and human-reviewed care workflows.',mode:'Healthcare workflow simulation'},
 'ai-spam-detection':{View:SpamDemo,subtitle:'Classify a fictional message with the actual five exported classifiers and inspect their votes.',mode:'Trained models · local'},
 'human-in-the-loop-ai-supervisor':{View:SupervisorDemo,subtitle:'Escalate unknown text requests to a human supervisor and test how learned answers are reused.',mode:'Workflow simulation'}
};
export default function ProjectDemo(){
 const {projectId}=useParams(),p=projects.find(v=>v.id===projectId),demo=Object.hasOwn(demoViews,projectId)?demoViews[projectId]:null,[version,setVersion]=useState(0);
 useEffect(()=>{document.title=(p?.title||'Project demo')+' | Lakshya Devjani';window.scrollTo({top:0,behavior:'instant'});},[projectId,p]);
 if(!p||!demo||!getProjectDemo(projectId))return <div className="project-lab"><main className="lab-main"><h1>Demo not available</h1><p>This project does not have a browser demo. Explore the project source instead.</p><Link to="/workspace?app=projects">Back to Project Explorer</Link></main></div>;
 const {View}=demo,back='/workspace?app=projects&project='+encodeURIComponent(projectId);
 return <div className="project-lab"><header className="lab-top"><Link to={back} className="lab-back">← Project Explorer</Link><span>Lakshya Devjani / Project lab</span><Link to="/">Portfolio</Link></header><main className="lab-main"><div className="lab-hero"><div><div className="lab-mode">{demo.mode}</div><h1>{p.title}</h1><p>{demo.subtitle}</p></div><div className="lab-actions"><button className="secondary" onClick={()=>setVersion(v=>v+1)}>Reset demo</button>{p.link&&<a className="lab-link-button" href={p.link} target="_blank" rel="noreferrer">View source</a>}</div></div><p className="lab-disclaimer">Browser-only educational workspace. Use fictional examples; no personal or sensitive data. State is cleared on reset or reload.</p><View key={projectId+':'+version}/><footer className="lab-footer"><Link to={back}>← Back to project</Link>{p.attribution&&<a href={p.attribution.url} target="_blank" rel="noreferrer">{p.attribution.label}</a>}{projectId==='ai-spam-detection'&&<a href="/licenses/spam-detector-mit.txt" target="_blank" rel="noreferrer">MIT license</a>}</footer></main></div>;
}
