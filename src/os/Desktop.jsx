import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { siteConfig } from '../data/site';
import { projects } from '../data/projects';
import { applications, portfolioCounts } from './model';
import { CareerApp, ContactApp, FilesApp, IconTile, IdentityApp, JessyApp, LabApp, MonitorApp, ProjectsApp, SettingsApp, SkillsApp, SocApp, TerminalApp } from './Applications';
import './desktop.css';
import ProjectPreview from '../components/ProjectPreview';

const appMap={identity:IdentityApp,projects:ProjectsApp,career:CareerApp,skills:SkillsApp,terminal:TerminalApp,soc:SocApp,jessy:JessyApp,monitor:MonitorApp,files:FilesApp,lab:LabApp,contact:ContactApp,settings:SettingsApp};
const safeRead=(key,fallback)=>{try{return localStorage.getItem(key)??fallback}catch{return fallback}};
const safeWrite=(key,value)=>{try{localStorage.setItem(key,value)}catch{/* private browsing */}};
const prefersMotion=()=>!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const bootMessages=['Mounting portfolio data','Loading application registry','Initialising security sandbox','Starting local JESSY assistant'];
function Boot({done}){
  const [step,setStep]=useState(0);
  useEffect(()=>{const timer=setInterval(()=>setStep(s=>s+1),360);return()=>clearInterval(timer)},[]);
  useEffect(()=>{if(step>=6)done()},[step,done]);
  return <div className="os-boot" role="dialog" aria-modal="true" aria-label="LakshyaOS startup"><div className="os-boot-inner"><div className="os-brand-mark">L<span>/</span>D</div><h2>LakshyaOS</h2><p>Initialising portfolio environment</p><div className="os-boot-lines">{bootMessages.map((msg,i)=><div key={msg} style={{opacity:i<=step?1:0}}><span>[OK]</span> {msg}</div>)}</div><div className="os-progress"><i style={{width:Math.min(step/5*100,100)+'%'}}/></div><p className="os-meta">{step>=4?'ACCESS GRANTED':'Loading…'}</p><button className="os-quiet" onClick={done}>Skip startup →</button></div></div>
}
function Clock(){const [now,setNow]=useState(()=>new Date());useEffect(()=>{const timer=setInterval(()=>setNow(new Date()),15000);return()=>clearInterval(timer)},[]);return <div className="os-clock"><strong>{now.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</strong><span>{now.toLocaleDateString([], {day:'numeric',month:'short'})}</span></div>}
function AppWindow({win,index,open,close,minimise,focus,toggleMax,move,resize,stage,appProps,active}){
  const drag=useRef(null),size=useRef(null),app=applications.find(a=>a.id===win.id),Component=appMap[win.id];
  const windowRef=useRef(null);
  useEffect(()=>{if(active && !win.min && !windowRef.current?.contains(document.activeElement)){windowRef.current?.querySelector(win.id==='terminal'?'#os-command':'.os-window-header')?.focus({preventScroll:true})}},[active,win.min]);
  function start(e,type){if(e.button!==0||win.max||window.innerWidth<=760||e.target.closest('button'))return;focus(win.id);const frame=stage.current.getBoundingClientRect(),rect=windowRef.current.getBoundingClientRect();const data={x:e.clientX,y:e.clientY,left:rect.left-frame.left,top:rect.top-frame.top,width:rect.width,height:rect.height,frame};if(type==='move')drag.current=data;else size.current=data;e.currentTarget.setPointerCapture(e.pointerId);e.preventDefault()}
  function change(e,type){const data=type==='move'?drag.current:size.current;if(!data)return;if(type==='move'){move(win.id,Math.max(0,Math.min(data.frame.width-data.width,data.left+e.clientX-data.x)),Math.max(0,Math.min(data.frame.height-44,data.top+e.clientY-data.y)))}else resize(win.id,Math.max(320,Math.min(data.frame.width-data.left,data.width+e.clientX-data.x)),Math.max(240,Math.min(data.frame.height-data.top,data.height+e.clientY-data.y)))}
  function end(){drag.current=null;size.current=null}
  return <section ref={windowRef} className={'os-window'+(win.max?' maximised':'')+(win.min?' minimised':'')+(active?' active':'')} style={{zIndex:20+index,left:win.x,top:win.y,width:win.w,height:win.h}} aria-label={app.name} aria-hidden={win.min} inert={win.min?true:undefined} onPointerDown={()=>focus(win.id)}><header tabIndex={-1} className="os-window-header" onDoubleClick={e=>{if(!e.target.closest('button'))toggleMax(win.id)}} onPointerDown={e=>start(e,'move')} onPointerMove={e=>change(e,'move')} onPointerUp={end} onPointerCancel={end}><IconTile app={app} small/><strong>{app.name}</strong><div className="os-window-controls"><button aria-label={'Minimize '+app.name} onClick={()=>minimise(win.id)}>−</button><button aria-label={(win.max?'Restore ':'Maximize ')+app.name} onClick={()=>toggleMax(win.id)}>{win.max?'❐':'□'}</button><button aria-label={'Close '+app.name} className="os-close" onClick={()=>close(win.id)}>×</button></div></header><div className="os-window-body"><Component {...appProps} open={open} initialProject={win.project}/></div><div className="os-resize" aria-hidden="true" onPointerDown={e=>start(e,'resize')} onPointerMove={e=>change(e,'resize')} onPointerUp={end} onPointerCancel={end}/></section>
}
export default function Desktop(){
  const [searchParams]=useSearchParams();
  const launchApp=searchParams.get('app'),launchProject=searchParams.get('project');
  const [theme,setTheme]=useState(()=>{const t=safeRead('lakshyaos.theme.v3','Cobalt');return ['Cobalt','Cyan','Emerald','Violet'].includes(t)?t:'Cobalt'});
  const [motion,setMotion]=useState(()=>prefersMotion()&&safeRead('lakshyaos.motion','true')==='true');
  const [boot,setBoot]=useState(()=>prefersMotion()&&safeRead('lakshyaos.boot','false')!=='true');
  const [windows,setWindows]=useState([]),[launcher,setLauncher]=useState(false),[query,setQuery]=useState('');
  const stage=useRef(null),searchRef=useRef(null);
  useEffect(()=>{document.title='LakshyaOS — Lakshya Devjani';safeWrite('lakshyaos.theme.v3',theme)},[theme]);
  useEffect(()=>safeWrite('lakshyaos.motion',String(motion)),[motion]);
  const finishBoot=useCallback(()=>{safeWrite('lakshyaos.boot','true');setBoot(false)},[]);
  useEffect(()=>{if(launcher)searchRef.current?.focus()},[launcher]);
  useEffect(()=>{const handle=e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();setLauncher(v=>!v);setQuery('')}if(e.key==='Escape'){setLauncher(false);finishBoot()}};window.addEventListener('keydown',handle);return()=>window.removeEventListener('keydown',handle)},[finishBoot]);
  const open=useCallback((id,project)=>{if(!Object.hasOwn(appMap,id))return;setLauncher(false);setQuery('');setWindows(prev=>{const found=prev.find(w=>w.id===id);if(found)return [...prev.filter(w=>w.id!==id),{...found,min:false,project:project??found.project}];const frame=stage.current?.getBoundingClientRect(),width=Math.min(850,(frame?.width??1000)-48),height=Math.min(635,(frame?.height??750)-24),offset=prev.length%4*22;return [...prev,{id,project,x:Math.max(0,((frame?.width??1000)-width)/2+offset),y:Math.max(0,Math.min(18+offset,(frame?.height??750)-height)),w:width,h:height,min:false,max:false}]})},[]);
  useEffect(()=>{
    if(!launchApp || !Object.hasOwn(appMap,launchApp))return;
    const project=launchApp==='projects' && projects.some(p=>p.id===launchProject) ? launchProject : undefined;
    setBoot(false);
    open(launchApp,project);
  },[launchApp,launchProject,open]);
  const focus=id=>setWindows(prev=>{if(prev.at(-1)?.id===id)return prev;const current=prev.find(w=>w.id===id);return current?[...prev.filter(w=>w.id!==id),current]:prev});
  const update=(id,props)=>setWindows(prev=>prev.map(w=>w.id===id?{...w,...props}:w));
  function toggleMax(id){setWindows(prev=>prev.map(w=>w.id===id?{...w,max:!w.max}:w))}
  function close(id){setWindows(prev=>prev.filter(w=>w.id!==id))}
  function minimise(id){update(id,{min:true})}
  const active=windows.filter(w=>!w.min).at(-1)?.id;
  const matches=applications.filter(a=>(a.name+' '+a.description+' '+a.id).toLowerCase().includes(query.toLowerCase()));
  const favourites=['identity','projects','career','terminal','soc','jessy','monitor'];
  const primaryApps=['projects','soc','terminal','jessy','career','skills','monitor','contact'];
  const appProps={theme,setTheme,motion,setMotion,reboot:()=>setBoot(true)};
  return <main className={'lakshya-os theme-'+theme.toLowerCase()+(motion?'':' no-motion')}>
    <header className="os-topbar"><button className="os-brand" onClick={()=>{setWindows(w=>w.map(x=>({...x,min:true})));setLauncher(false)}} aria-label="Show desktop"><span className="os-brand-mark">L<span>/</span>D</span><span>Lakshya<span className="os-accent">OS</span><small>3.0</small></span></button><div className="os-top-status"><span className="os-status-dot"/>Portfolio environment</div><div className="os-top-actions"><Link to="/" className="os-portfolio-home" aria-label="Back to portfolio">← <span>Portfolio</span></Link><button className="os-search-trigger" aria-label="Search apps" onClick={()=>{setLauncher(v=>!v);setQuery('')}} aria-expanded={launcher}><span>⌕</span><span>Search apps</span><kbd>Ctrl K</kbd></button><Clock/></div></header>
    <div ref={stage} className="os-stage">
      <div className="os-wallpaper" aria-hidden="true"><div className="os-wallpaper-orb"/><div className="os-wallpaper-ring ring1"/><div className="os-wallpaper-ring ring2"/><div className="os-wallpaper-ring ring3"/></div>
      <div className="os-desktop-content">
        <aside className="os-rail"><div className="os-rail-title">APPS</div>{favourites.map(id=>{const a=applications.find(x=>x.id===id);return <button key={id} onClick={()=>open(id)}><IconTile app={a}/><span>{a.name}</span></button>})}<button onClick={()=>{setLauncher(true);setQuery('')}}><span className="os-icon os-icon-blue">···</span><span>All apps</span></button></aside>
        <div className="os-workspace">
          <section className="os-hero"><div className="os-hero-copy"><div className="os-availability"><i/> Open to internships & collaborations</div><h1>Lakshya<br/><span>Devjani<span className="os-period">.</span></span></h1><p className="os-hero-role">Cybersecurity <span>/</span> AI <span>/</span> Full-stack engineering</p><p className="os-hero-desc">Building secure, AI-assisted systems — from security monitoring and applied cryptography to cloud and automation.</p><div className="os-actions"><button className="os-primary" onClick={()=>open('projects')}>Explore my work <span>↗</span></button><button className="os-btn" onClick={()=>open('terminal')}><span className="os-mono">&gt;_</span> Open terminal</button></div><div className="os-hero-foot">NIIT University <span>·</span> B.Tech CSE <span>·</span> Aug 2027</div></div><div className="os-profile-visual"><div className="os-photo-frame"><img src={siteConfig.avatarImage} alt={siteConfig.name}/><div className="os-photo-caption"><span>LD / PROFILE</span><span>LOCATION FLEXIBLE</span></div></div></div></section>
          <div className="os-section-title"><h2>Applications</h2><button className="os-quiet" onClick={()=>{setLauncher(true);setQuery('')}}>All apps →</button></div>
          <div className="os-app-grid">{primaryApps.map(id=>{const a=applications.find(x=>x.id===id);return <button className="os-app-card" key={a.id} onClick={()=>open(id)}><IconTile app={a}/><span><strong>{a.name}</strong><small>{a.description}</small></span><span className="os-launch-arrow">↗</span></button>})}</div>
          <div className="os-section-title"><h2>Featured projects</h2><button className="os-quiet" onClick={()=>open('projects')}>View all {projects.length} →</button></div>
          <div className="os-featured-grid">{projects.slice(0,3).map(p=><button key={p.id} className="os-featured" onClick={()=>open('projects',p.id)}>{p.image ? <img src={p.image} alt=""/> : <ProjectPreview project={p} decorative className="os-featured-illustration"/>}<div><span>{p.category}</span><strong>{p.title}</strong></div></button>)}</div>
        </div>
        <aside className="os-inspector"><div className="os-inspector-head"><span>PROFILE SUMMARY</span><span className="os-status-dot"/></div><div className="os-mini-profile"><span className="os-mini-avatar">LD</span><div><strong>{siteConfig.name}</strong><small>Computer Science Engineering</small></div></div><div className="os-counts">{[['Featured projects',portfolioCounts.projects],['Technical skills',portfolioCounts.skills],['Cisco certifications',portfolioCounts.certifications]].map(([label,n])=><div key={label}><span>{label}</span><strong>{String(n).padStart(2,'0')}</strong></div>)}</div><div className="os-inspector-head">FOCUS AREAS</div><div className="os-focus-list">{['Application security','AI & automation','Cloud & DevOps','Full-stack engineering'].map((v,i)=><div key={v}><i className={'focus-'+i}/>{v}</div>)}</div><div className="os-inspector-head">WORKSPACE</div><button className="os-inspector-link" onClick={()=>open('soc')}><span className="os-icon os-icon-green os-icon-small">SOC</span><div><strong>Security Centre</strong><small>Simulated alert triage</small></div><span>↗</span></button><button className="os-inspector-link" onClick={()=>open('jessy')}><span className="os-icon os-icon-violet os-icon-small">AI</span><div><strong>Ask JESSY</strong><small>Portfolio assistant</small></div><span>↗</span></button><div className="os-inspector-footer"><a href={siteConfig.githubUrl} target="_blank" rel="noreferrer">GitHub ↗</a><a href={siteConfig.linkedinUrl} target="_blank" rel="noreferrer">LinkedIn ↗</a></div></aside>
      </div>
      {windows.map((w,i)=><AppWindow key={w.id} win={w} index={i} active={w.id===active} open={open} focus={focus} close={close} minimise={minimise} toggleMax={toggleMax} move={(id,x,y)=>update(id,{x,y})} resize={(id,w,h)=>update(id,{w,h})} stage={stage} appProps={appProps}/>)}
    </div>
    {launcher&&<div className="os-launcher-backdrop" onClick={()=>setLauncher(false)}><section className="os-launcher" role="dialog" aria-modal="true" aria-label="Application launcher" onClick={e=>e.stopPropagation()}><form onSubmit={e=>{e.preventDefault();if(matches.length)open(matches[0].id)}}><input ref={searchRef} className="os-input" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search applications…" aria-label="Search applications"/></form><div className="os-launcher-list">{matches.map(a=><button key={a.id} onClick={()=>open(a.id)}><IconTile app={a} small/><span><strong>{a.name}</strong><small>{a.description}</small></span><span>↗</span></button>)}{!matches.length&&<p>No matching applications.</p>}</div><button className="os-quiet" onClick={()=>setLauncher(false)}>Close · Esc</button></section></div>}
    <footer className="os-dock"><button className="os-dock-launch" onClick={()=>{setLauncher(v=>!v);setQuery('')}} aria-label="Application launcher">▦</button><button className="os-dock-home" onClick={()=>setWindows(w=>w.map(x=>({...x,min:true})))} aria-label="Show desktop">⌂</button><div className="os-dock-divider"/><div className="os-dock-windows">{windows.map(w=>{const a=applications.find(x=>x.id===w.id);return <button className={active===w.id?'selected':''} key={w.id} onClick={()=>active===w.id?minimise(w.id):open(w.id)} title={a.name}><IconTile app={a} small/><span>{a.name}</span><i/></button>})}{!windows.length&&<span className="os-dock-idle">Desktop</span>}</div><button className="os-dock-setting" onClick={()=>open('settings')}>Settings</button><span className="os-dock-status"><i/> Ready</span></footer>
    {boot&&<Boot done={finishBoot}/>}
  </main>
}
