import { siteConfig } from '../data/site.js';
import { aboutData } from '../data/about.js';
import { projects } from '../data/projects.js';
import { skills, certifications, education, securityPractice } from '../data/resume.js';

export const applications = [
  { id: 'identity', name: 'Identity', symbol: 'ID', description: 'Profile and interests', color: 'cyan' },
  { id: 'projects', name: 'Project Explorer', symbol: 'PX', description: 'Engineering portfolio', color: 'violet' },
  { id: 'career', name: 'Career Centre', symbol: 'CV', description: 'Education and credentials', color: 'blue' },
  { id: 'skills', name: 'Arsenal', symbol: 'SK', description: 'Technical capabilities', color: 'amber' },
  { id: 'terminal', name: 'Terminal', symbol: '>_', description: 'Explore with commands', color: 'green' },
  { id: 'soc', name: 'Security Centre', symbol: 'SOC', description: 'Simulated SIEM workspace', color: 'green' },
  { id: 'jessy', name: 'JESSY', symbol: 'AI', description: 'Portfolio assistant', color: 'violet' },
  { id: 'monitor', name: 'System Monitor', symbol: 'GH', description: 'GitHub and portfolio stats', color: 'cyan' },
  { id: 'files', name: 'Files', symbol: 'FS', description: 'Portfolio documents', color: 'blue' },
  { id: 'lab', name: 'Security Lab', symbol: 'CTF', description: 'Practice challenges', color: 'amber' },
  { id: 'contact', name: 'Communications', symbol: '@', description: 'Get in touch', color: 'cyan' },
  { id: 'settings', name: 'Settings', symbol: 'OS', description: 'Personalise the desktop', color: 'blue' },
];
export const commands = ['help','whoami','about','ls','ls projects/','workspace','pwd','clear','history','skills','projects','education','certifications','github','contact','resume','neofetch','cat about.txt','cat education.txt','cat skills.txt','cat projects.txt','nmap skills','sudo hire-lakshya', ...applications.map(a=>'open '+a.id),'open siem'];
export const portfolioCounts = { projects: projects.length, skills: skills.length, certifications: certifications.filter(c=>c.code==='CISCO').length };
const projectList = () => projects.map(p=>p.title).join('\n');
const skillList = () => skills.map(s=>s.title).join('\n');
const educationList = () => education.map(e=>e.degree+' — '+e.school+' ('+e.year+')').join('\n');
export function terminalCommand(input, history = []) {
  const cmd=input.trim().toLowerCase();
  const output=(text,action)=>({text,action});
  if (!cmd) return output('');
  if (cmd.startsWith('open ')) {
    const target=cmd.slice(5).trim();
    const app=applications.find(a=>a.id===target || a.name.toLowerCase()===target || (target==='siem'&&a.id==='soc'));
    return app ? output('Opening '+app.name+'…', {type:'open',id:app.id}) : output('Unknown application. Type help.');
  }
  switch(cmd) {
    case 'help': return output('Available commands:\n'+commands.join('  ·  ')+'\nThis terminal reads only portfolio data.');
    case 'clear': return output('',{type:'clear'});
    case 'history': return output(history.join('\n'));
    case 'pwd': return output('/home/lakshya/portfolio');
    case 'ls': return output('about.txt   skills.txt   projects.txt   education.txt');
    case 'whoami': case 'about': case 'cat about.txt': return output(siteConfig.sidebarBio);
    case 'skills': case 'cat skills.txt': case 'nmap skills': return output(skillList());
    case 'projects': case 'ls projects/': case 'cat projects.txt': return output(projectList());
    case 'education': case 'cat education.txt': return output(educationList());
    case 'certifications': return output(certifications.map(c=>c.code+' · '+c.name).join('\n'));
    case 'github': return output(siteConfig.githubUrl,{type:'link',url:siteConfig.githubUrl});
    case 'contact': case 'sudo hire-lakshya': return output(siteConfig.email,{type:'open',id:'contact'});
    case 'workspace': return output('Opening LakshyaOS workspace…',{type:'route',path:'/workspace'});
    case 'resume': return output('Opening professional resume…',{type:'route',path:'/resume'});
    case 'neofetch': return output('╔═══════╗  LakshyaOS 3.0\n║ L / D ║  '+siteConfig.name+'\n╚═══════╝  '+portfolioCounts.projects+' projects · '+portfolioCounts.skills+' skills · '+portfolioCounts.certifications+' Cisco credentials\nRuntime: browser sandbox');
    default: return output('Command not found. Type help for the allowed commands.');
  }
}
export function askJessy(question) {
  const q=question.toLowerCase();
  if (/\b(open|show|launch)\b/.test(q)) {
    const target=applications.find(a=>q.includes(a.name.toLowerCase())||q.includes(a.id));
    if(target && target.id!=='jessy')return {text:'Opening '+target.name+'.',open:target.id};
    if(q.includes('siem'))return {text:'Opening the simulated Security Centre.',open:'soc'};
  }
  const project = /dpdp|privacy policy|data protection act/.test(q)
    ? projects.find(p=>p.id==='dpdp-compliance-checker')
    : /threat detection|alert investigation|alert dashboard|authentication failures/.test(q)
    ? projects.find(p=>p.id==='threat-detection-dashboard')
    : /financial fraud|fraud detection|fraud review|transaction review|banking ledger/.test(q)
    ? projects.find(p=>p.id==='financial-fraud-detection')
    : /digital twin|wheat field|wheat farming/.test(q)
    ? projects.find(p=>p.id==='digital-twin-water-pipeline')
    : /calmsense|wellness signal|stress index|stress checker|anxiety checker|skin conductance/.test(q)
    ? projects.find(p=>p.id==='calmsense-iot-stress-checker')
    : /human[- ]in[- ]the[- ]loop|hitl|ai supervisor|voice supervisor|livekit/.test(q)
    ? projects.find(p=>p.id==='human-in-the-loop-ai-supervisor')
    : /vulnscan|dependency vulnerab|dependency scanner/.test(q)
    ? projects.find(p=>p.id==='vulnscan-dependency-scanner')
    : /spam|message review|phishing (?:text|cue|message)/.test(q)
      ? projects.find(p=>p.id==='ai-spam-detection')
      : /lakshyaos/.test(q)
        ? projects.find(p=>p.id==='lakshyaos-portfolio')
        : null;
  if (project) return {text:project.desc+(project.sourceNote?' '+project.sourceNote:'')+(project.attribution?' Source credit: '+project.attribution.label+'.':''),open:'projects',project:project.id};
  if (/siem|monitoring|scapy/.test(q))return {text:projects.find(p=>p.id==='siem-security-monitoring').desc,open:'soc'};
  if (/jessy|assistant|action review|n8n/.test(q)){const p=projects.find(p=>p.id==='jessy-ai-assistant');return {text:p.desc+' '+p.sourceNote,open:'projects',project:p.id};}
  if (/rsa|encrypt|cryptograph|jwe|aes-gcm/.test(q)){const p=projects.find(p=>p.id==='rsa-encryption-app');return {text:p.desc+' '+p.sourceNote,open:'projects',project:p.id};}
  if (/project|work|portfolio/.test(q)) return {text:'Lakshya has '+projects.length+' featured projects:\n'+projectList(),open:'projects'};
  if (/certif|cisco/.test(q)) return {text:certifications.map(c=>c.code+' · '+c.name).join('\n'),open:'career'};
  if (/bug|research|vapt|security|interview|hire/.test(q))return {text:securityPractice.map(s=>s.title+': '+s.summary).join('\n\n'),open:'career'};
  if (/cloud|devops/.test(q))return {text:skills.filter(s=>s.category.includes('Cloud & DevOps')).map(s=>s.title).join(', '),open:'skills'};
  if (/skill|tech|language/.test(q))return {text:'The portfolio tracks '+skills.length+' technical skills across cybersecurity, AI, backend, DevOps and networking.',open:'skills'};
  if (/education|study|university|graduat/.test(q))return {text:educationList(),open:'career'};
  if (/contact|email|linkedin/.test(q))return {text:'You can reach Lakshya at '+siteConfig.email+'.',open:'contact'};
  if (/who|about|intro/.test(q))return {text:aboutData.intro[0],open:'identity'};
  return {text:'I only answer from this portfolio’s published information. Try asking about projects, SIEM, skills, education, certifications or contact details.'};
}

export const samples = [
  {id:'EV-104',time:'10:42:08',severity:'High',event:'Repeated authentication failures',source:'192.0.2.10',service:'SSH',detail:'Synthetic log: multiple failed logins followed by a lockout. Review authentication logs and approved access policy.',response:'Check source reputation and correlate with successful authentication events.'},
  {id:'EV-103',time:'10:40:19',severity:'Medium',event:'Unusual DNS request',source:'198.51.100.21',service:'DNS',detail:'Synthetic log: a workstation queried an unexpected domain.',response:'Compare destination with the approved DNS baseline; investigate the endpoint.'},
  {id:'EV-102',time:'10:38:44',severity:'Low',event:'New service connection',source:'203.0.113.7',service:'HTTPS',detail:'Synthetic log: first connection to a new service.',response:'Confirm whether the activity matches expected changes.'},
  {id:'EV-101',time:'10:36:02',severity:'High',event:'Suspicious file activity',source:'192.0.2.14',service:'Endpoint',detail:'Synthetic log: multiple file changes in a short interval.',response:'Validate event context and follow the incident response playbook.'},
  {id:'EV-100',time:'10:34:17',severity:'Low',event:'Health check completed',source:'198.51.100.20',service:'HTTP',detail:'Synthetic log: monitored service returned a successful response.',response:'No action required.'},
  {id:'EV-099',time:'10:32:06',severity:'Medium',event:'Missing security header',source:'203.0.113.9',service:'HTTP',detail:'Synthetic response omitted Content-Security-Policy.',response:'Review header configuration and test the policy in a staging environment.'},
];
export const challenges = [
 {id:'encoding',title:'Decode the message',category:'Encoding',prompt:'Decode the Base64 text: U0VDVVJF',options:['SECURE','SERVER','SECRET','SESSION'],answer:0,explanation:'Base64 is an encoding, not encryption. U0VDVVJF decodes to SECURE.'},
 {id:'header',title:'Security headers',category:'AppSec',prompt:'Which header defines permitted sources of scripts and other web resources?',options:['Content-Type','Content-Security-Policy','Accept','Cache-Control'],answer:1,explanation:'CSP restricts resource sources and can reduce the impact of certain injection vulnerabilities.'},
 {id:'logs',title:'Triage the logs',category:'SIEM',prompt:'Which event should be investigated first in a simulated environment?',options:['Scheduled health check','Expected software update','Repeated failed login attempts from an unfamiliar source','Normal DNS lookup'],answer:2,explanation:'Unexpected repeated authentication failures warrant correlation and investigation.'},
 {id:'hash',title:'Hash recognition',category:'Cryptography',prompt:'What is the size of a SHA-256 digest?',options:['64 bits','128 bits','512 bits','256 bits'],answer:3,explanation:'SHA-256 produces a 256-bit (32-byte) digest, commonly represented by 64 hex characters.'}
];
