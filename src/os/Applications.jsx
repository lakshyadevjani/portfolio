import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { siteConfig } from '../data/site';
import ProjectPreview from '../components/ProjectPreview';
import { aboutData } from '../data/about';
import { projects, projectCategories } from '../data/projects';
import { certifications, education, securityPractice, skills, skillCategories } from '../data/resume';
import { applications, askJessy, challenges, commands, portfolioCounts, samples, terminalCommand } from './model';

const external={target:'_blank',rel:'noreferrer'};
export function IconTile({app,small=false}) {return <span aria-hidden="true" className={'os-icon os-icon-'+app.color+(small?' os-icon-small':'')}>{app.symbol}</span>;}
function Heading({title,subtitle,children}){return <header className="os-content-heading"><div><h2>{title}</h2>{subtitle&&<p>{subtitle}</p>}</div>{children}</header>}
function Tags({values}){return <div className="os-tags">{values.map(v=><span key={v}>{v}</span>)}</div>}
function Chips({items,value,onChange}){return <div className="os-chips">{items.map(x=><button type="button" key={x} aria-pressed={value===x} className={value===x?'selected':''} onClick={()=>onChange(x)}>{x}</button>)}</div>}
function ProjectCard({p,onSelect}){return <article className="os-project"><button className="os-project-image" onClick={()=>onSelect(p)} aria-label={'View '+p.title}><ProjectPreview project={p} decorative/></button><div className="os-project-info"><div className="os-meta">{p.category} · {p.date}</div><button className="os-text-button" onClick={()=>onSelect(p)}>{p.title}</button><Tags values={p.tech.slice(0,4)}/></div></article>}
export function ProjectsApp({open,initialProject}) {
  const [category,setCategory]=useState('All'),[query,setQuery]=useState(''),[selected,setSelected]=useState(()=>projects.find(p=>p.id===initialProject)||null);
  useEffect(()=>{if(initialProject)setSelected(projects.find(p=>p.id===initialProject)||null)},[initialProject]);
  const filtered=projects.filter(p=>(category==='All'||p.category===category)&&[p.title,p.desc,...p.tech].join(' ').toLowerCase().includes(query.toLowerCase()));
  if(selected)return <div className="os-app-content"><button className="os-quiet" onClick={()=>setSelected(null)}>← All projects</button><Heading title={selected.title} subtitle={selected.category+' · '+selected.date}/><ProjectPreview project={selected} className="os-project-hero"/><p>{selected.desc}</p>{selected.sourceNote&&<p className="os-meta">{selected.sourceNote}</p>}{selected.attribution&&<p className="os-meta">Source credit: <a href={selected.attribution.url} {...external}>{selected.attribution.label} ↗</a></p>}<Tags values={selected.tech}/><div className="os-actions">{selected.link&&<a className="os-btn" href={selected.link} {...external}>View repository ↗</a>}{selected.demoLink&&<a className="os-primary" href={selected.demoLink} {...external}>Hosted demo (sign-in required) ↗</a>}{selected.id==='siem-security-monitoring'&&<button className="os-primary" onClick={()=>open('soc')}>Open simulated dashboard</button>}{selected.id==='jessy-ai-assistant'&&<button className="os-primary" onClick={()=>open('jessy')}>Open local assistant</button>}</div></div>;
  return <div className="os-app-content"><Heading title="Project Explorer" subtitle={projects.length+' selected projects'}/><input className="os-input" aria-label="Search projects" placeholder="Search title, technology or description…" value={query} onChange={e=>setQuery(e.target.value)}/><Chips items={projectCategories} value={category} onChange={setCategory}/><div className="os-project-grid">{filtered.map(p=><ProjectCard key={p.id} p={p} onSelect={setSelected}/>)}</div>{!filtered.length&&<p>No matching projects.</p>}</div>
}
export function IdentityApp(){return <div className="os-app-content"><div className="os-profile"><img src={siteConfig.avatarImage} alt={siteConfig.name}/><div><Heading title={siteConfig.name} subtitle={siteConfig.seeking}/><p>{siteConfig.status}<br/>{siteConfig.workAvailability}</p></div></div>{aboutData.intro.map((p,i)=><p key={i}>{p}</p>)}<h3>Interests</h3><ul>{aboutData.likes.map(x=><li key={x}>{x}</li>)}</ul><h3>Goals</h3><ul>{aboutData.aims.map(x=><li key={x}>{x}</li>)}</ul></div>}
export function CareerApp({open}){
  return <div className="os-app-content"><Heading title="Career Centre" subtitle="Education, security research & credentials"><Link className="os-btn" to="/resume">Full resume ↗</Link></Heading><h3>Education</h3>{education.map(e=><article key={e.degree} className="os-brief"><strong>{e.degree}</strong><p><a href={e.link} {...external}>{e.school}</a> · {e.year}</p></article>)}<h3>Security practice</h3>{securityPractice.map(s=><article className="os-brief" key={s.title}><div className="os-meta">{s.dateRange}</div><strong><a href={s.link} {...external}>{s.title}</a> — {s.subtitle}</strong><p>{s.summary}</p><ul>{s.points.map(p=><li key={p}>{p}</li>)}</ul></article>)}<h3>Certifications & activities</h3><div className="os-list">{certifications.map(c=><div key={c.name}><span className="os-meta">{c.code}</span><strong>{c.name}</strong></div>)}</div><button className="os-btn" onClick={()=>open('skills')}>Explore technical skills →</button></div>
}
export function SkillsApp({open}) {
  const [category,setCategory]=useState('All'),[query,setQuery]=useState('');
  const list=skills.filter(s=>(category==='All'||s.category.includes(category))&&s.title.toLowerCase().includes(query.toLowerCase())).sort((a,b)=>b.competency-a.competency||a.title.localeCompare(b.title));
  return <div className="os-app-content"><Heading title="Arsenal" subtitle={skills.length+' technical skills · Self-assessed proficiency'}/><input className="os-input" aria-label="Search skills" placeholder="Find a skill…" value={query} onChange={e=>setQuery(e.target.value)}/><Chips items={['All',...skillCategories.map(c=>c.name)]} value={category} onChange={setCategory}/><div className="os-skill-grid">{list.map(s=>{const relevant=projects.filter(p=>p.tech.some(t=>s.title.toLowerCase().includes(t.toLowerCase())||t.toLowerCase().includes(s.title.toLowerCase())));return <article className="os-brief" key={s.title}><strong>{s.title}</strong><div className="os-skill-meter" aria-label={s.competency+' out of 5'}>{Array.from({length:5},(_,i)=><span key={i} className={i<s.competency?'filled':''}/>)}</div><div className="os-meta">{s.category.join(' · ')}</div>{relevant.slice(0,2).map(p=><button className="os-text-button os-skill-link" key={p.id} onClick={()=>open('projects',p.id)}>{p.title} ↗</button>)}</article>})}</div>{!list.length&&<p>No matching skills.</p>}</div>
}
export function TerminalApp({open}){
  const [lines,setLines]=useState([{text:'Welcome to LakshyaOS Terminal.\nType help and press Enter to see available commands.\nPortfolio commands only — no access to the hosting server.'}]),[input,setInput]=useState(''),[history,setHistory]=useState([]),[position,setPosition]=useState(-1);
  const navigate=useNavigate(),end=useRef(null),commandInput=useRef(null);
  const focusCommand=()=>commandInput.current?.focus({preventScroll:true});
  useEffect(()=>{end.current?.scrollIntoView({block:'nearest'})},[lines]);
  function execute(raw){
    const cmd=raw.trim();
    if(!cmd){focusCommand();return}
    const nextHistory=[...history,cmd],result=terminalCommand(cmd,nextHistory);
    setHistory(nextHistory);setInput('');setPosition(-1);focusCommand();
    if(result.action?.type==='clear'){setLines([]);return}
    setLines(l=>[...l,{command:cmd,text:result.text,link:result.action?.type==='link'?result.action.url:null}]);
    if(result.action?.type==='open')open(result.action.id);
    if(result.action?.type==='route')navigate(result.action.path);
  }
  function key(e){
    if(e.key==='Tab'&&!e.shiftKey&&input){const match=commands.find(c=>c.length>input.length&&c.startsWith(input.toLowerCase()));if(match){e.preventDefault();setInput(match)}}
    if(e.key==='ArrowUp'){e.preventDefault();if(history.length){const p=position<0?history.length-1:Math.max(0,position-1);setPosition(p);setInput(history[p])}}
    if(e.key==='ArrowDown'){e.preventDefault();if(position<0||position>=history.length-1){setPosition(-1);setInput('')}else{setPosition(position+1);setInput(history[position+1])}}
  }
  return <div className="os-terminal">
    <div className="os-terminal-output" aria-live="polite" onClick={e=>{if(!e.target.closest('a,button')&&!window.getSelection()?.toString())focusCommand()}}>
      {lines.map((line,i)=><div key={i}>{line.command&&<div className="os-prompt">visitor@lakshyaos:~$ <span>{line.command}</span></div>}<pre>{line.text}</pre>{line.link&&<a href={line.link} {...external}>Open GitHub ↗</a>}</div>)}<div ref={end}/>
    </div>
    <div className="os-terminal-controls">
      <div className="os-terminal-shortcuts" aria-label="Quick commands">{['help','whoami','projects','skills','clear'].map(cmd=><button type="button" key={cmd} onClick={()=>execute(cmd)}>{cmd}</button>)}</div>
      <form onSubmit={e=>{e.preventDefault();execute(input)}} className="os-terminal-form">
        <label htmlFor="os-command">visitor@lakshyaos:~$</label>
        <input ref={commandInput} id="os-command" aria-label="Terminal command" type="text" inputMode="text" enterKeyHint="go" autoComplete="off" autoCapitalize="none" spellCheck="false" value={input} onChange={e=>setInput(e.target.value)} onKeyDown={key} placeholder="Type a command, e.g. help"/>
        <button type="submit" aria-label="Run command">Run ↵</button>
      </form>
    </div>
  </div>
}
export function SocApp(){
  const [severity,setSeverity]=useState('All'),[query,setQuery]=useState(''),[selected,setSelected]=useState(samples[0]);
  const list=samples.filter(e=>(severity==='All'||e.severity===severity)&&Object.values(e).join(' ').toLowerCase().includes(query.toLowerCase()));
  const values=[34,51,40,67,30,53,74,43,46,81,58,88,71,39,49,59,38,68,36,70,48,55,32,63,81,56,44,64,49,65,37,56];
  return <div className="os-app-content"><Heading title="Security Centre" subtitle="SIEM demonstration · Synthetic telemetry only"><a className="os-quiet" href={projects.find(p=>p.id==='siem-security-monitoring').link} {...external}>Source ↗</a></Heading><div className="os-stat-grid">{['High','Medium','Low'].map(s=><div className="os-stat" key={s}><span className={'os-severity '+s.toLowerCase()}>{s} severity</span><strong>{samples.filter(a=>a.severity===s).length}</strong></div>)}</div><div className="os-brief os-soc-chart"><div className="os-meta">Sample network traffic · 32 intervals</div><div className="os-bars" role="img" aria-label="Simulated network traffic bar chart">{values.map((v,i)=><i key={i} style={{height:v+'%'}}/>)}</div></div><input className="os-input" value={query} aria-label="Search alerts" placeholder="Search security events…" onChange={e=>setQuery(e.target.value)}/><Chips items={['All','High','Medium','Low']} value={severity} onChange={setSeverity}/><div className="os-alerts">{list.map(a=><button key={a.id} onClick={()=>setSelected(a)} className={a.id===selected.id?'selected':''}><span className={'os-severity '+a.severity.toLowerCase()}>{a.severity}</span><strong>{a.event}</strong><small>{a.time} · {a.source}</small></button>)}</div>{list.length===0&&<p>No matching events.</p>}<article className="os-brief"><div className="os-meta">{selected.id} · {selected.service}</div><h3>{selected.event}</h3><p>{selected.detail}</p><strong>Analyst recommendation</strong><p>{selected.response}</p></article></div>
}
export function JessyApp({open}){
  const [input,setInput]=useState(''),[messages,setMessages]=useState([{role:'JESSY',text:'Hi! I’m a local portfolio assistant. Ask me about Lakshya’s published projects or skills.'}]);
  function ask(q){q=q.trim();if(!q)return;setMessages(m=>[...m,{role:'You',text:q},{role:'JESSY',...askJessy(q)}]);setInput('')}
  return <div className="os-app-content"><Heading title="JESSY" subtitle="Local knowledge assistant · No external AI service"/><div className="os-chat" aria-live="polite">{messages.map((m,i)=><article key={i} className={'os-chat-message '+(m.role==='You'?'user':'')}><span className="os-meta">{m.role}</span><p>{m.text}</p>{m.open&&<button className="os-quiet" onClick={()=>open(m.open,m.project)}>Open {applications.find(a=>a.id===m.open)?.name} →</button>}</article>)}</div><div className="os-chips">{['Explain your SIEM','What projects are available?','Show certifications'].map(q=><button key={q} onClick={()=>ask(q)}>{q}</button>)}</div><form className="os-inline-form" onSubmit={e=>{e.preventDefault();ask(input)}}><input className="os-input" aria-label="Ask JESSY" placeholder="Ask about the portfolio…" value={input} onChange={e=>setInput(e.target.value)}/><button className="os-primary" type="submit">Send</button></form></div>
}
export function MonitorApp(){
  const [status,setStatus]=useState('loading'),[data,setData]=useState(null),[repos,setRepos]=useState([]),[attempt,setAttempt]=useState(0);
  useEffect(()=>{const abort=new AbortController();const host='https://api.github.com/users/'+siteConfig.githubUsername;setStatus('loading');const get=url=>fetch(url,{signal:abort.signal}).then(r=>{if(!r.ok)throw Error('GitHub request unavailable');return r.json()});Promise.all([get(host),get(host+'/repos?per_page=100&sort=updated')]).then(([u,r])=>{if(!abort.signal.aborted){setData(u);setRepos(Array.isArray(r)?r.filter(x=>!x.fork):[]);setStatus('ready')}}).catch(()=>{if(!abort.signal.aborted)setStatus('error')});return()=>abort.abort()},[attempt]);
  return <div className="os-app-content"><Heading title="System Monitor" subtitle="Portfolio statistics and public GitHub data"><a href={siteConfig.githubUrl} className="os-quiet" {...external}>GitHub ↗</a></Heading><div className="os-stat-grid">{Object.entries(portfolioCounts).map(([k,v])=><div className="os-stat" key={k}><span>{k}</span><strong>{v}</strong></div>)}</div><h3>GitHub profile</h3>{status==='loading'&&<p>Loading GitHub statistics…</p>}{status==='error'&&<div className="os-brief"><p>GitHub statistics are temporarily unavailable.</p><button className="os-btn" onClick={()=>setAttempt(a=>a+1)}>Retry</button></div>}{status==='ready'&&<><div className="os-stat-grid">{[['Public repositories',data.public_repos],['Followers',data.followers],['Following',data.following]].map(([k,v])=><div className="os-stat" key={k}><span>{k}</span><strong>{v??'—'}</strong></div>)}</div><div className="os-list">{repos.map(r=><div key={r.id}><a href={r.html_url} {...external}>{r.name} ↗</a><span className="os-meta">{r.language||'Code'}</span></div>)}</div></>}<Link className="os-btn" to="/stats">Original statistics page ↗</Link></div>
}
export function FilesApp({open}){
  const files=[['Identity','identity'],['Resume & credentials','career'],['Project repositories','projects'],['Technical skills','skills'],['Contact information','contact']];
  return <div className="os-app-content"><Heading title="Files" subtitle="/home/lakshya/portfolio"/><div className="os-file-list">{files.map(([name,id])=><button key={id} onClick={()=>open(id)}><IconTile small app={applications.find(a=>a.id===id)}/><strong>{name}</strong><span>Open →</span></button>)}</div><Link className="os-btn" to="/resume">View printable resume</Link><p className="os-meta">Print or save the original resume as a PDF. No standalone resume file is supplied in the repository.</p></div>
}
export function LabApp(){
  const [answers,setAnswers]=useState({});const score=challenges.filter(c=>answers[c.id]===c.answer).length;
  return <div className="os-app-content"><Heading title="Security Lab" subtitle={score+' / '+challenges.length+' challenges solved'}><button className="os-quiet" onClick={()=>setAnswers({})}>Reset</button></Heading>{challenges.map(c=><article key={c.id} className="os-brief os-challenge"><div className="os-meta">{c.category}</div><h3>{c.title}</h3><p>{c.prompt}</p><div className="os-chips">{c.options.map((o,i)=><button className={answers[c.id]===i?'selected':''} aria-pressed={answers[c.id]===i} onClick={()=>setAnswers(a=>({...a,[c.id]:i}))} key={o}>{o}</button>)}</div>{answers[c.id]!==undefined&&<p className={answers[c.id]===c.answer?'os-correct':'os-wrong'}>{answers[c.id]===c.answer?'Correct. '+c.explanation:'Not quite — try again.'}</p>}</article>)}</div>
}
export function ContactApp(){
  const [copied,setCopied]=useState(false);
  async function copy(){try{await navigator.clipboard.writeText(siteConfig.email);setCopied(true)}catch{setCopied(false)}}
  return <div className="os-app-content"><Heading title="Communications" subtitle="Internships, collaborations and research"/><article className="os-brief"><div className="os-meta">Email</div><h3><a href={'mailto:'+siteConfig.email}>{siteConfig.email}</a></h3><button className="os-btn" onClick={copy}>{copied?'Copied':'Copy email'}</button></article><div className="os-actions"><a href={siteConfig.githubUrl} {...external} className="os-btn">GitHub ↗</a><a href={siteConfig.linkedinUrl} {...external} className="os-btn">LinkedIn ↗</a><a href={'mailto:'+siteConfig.email} className="os-primary">Send email ↗</a></div></div>
}
export function SettingsApp({theme,setTheme,motion,setMotion,reboot}){
  return <div className="os-app-content"><Heading title="Settings" subtitle="Personalise your experience"/><article className="os-brief"><h3>Accent colour</h3><Chips items={['Cobalt','Cyan','Emerald','Violet']} value={theme} onChange={setTheme}/></article><article className="os-brief"><h3>Animations</h3><label className="os-toggle"><input type="checkbox" checked={motion} onChange={e=>setMotion(e.target.checked)}/> Enable interface animations</label></article><button className="os-btn" onClick={reboot}>Replay boot sequence</button></div>
}
