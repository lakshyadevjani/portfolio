import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { siteConfig } from '../data/site';
import { projects } from '../data/projects';
import ProjectDemoLink from '../components/ProjectDemoLink';
import { getProjectDemo } from '../data/projectDemos';
import { commands, terminalCommand } from '../os/model';
import './landing.css';

const external = { target: '_blank', rel: 'noreferrer' };
const featuredIds = ['dpdp-compliance-checker', 'siem-security-monitoring', 'rsa-encryption-app', 'human-in-the-loop-ai-supervisor'];
const featured = {
  'dpdp-compliance-checker': ['DPDP Act 2023 policy review', 'AI-assisted review of privacy policies across 16 DPDP topics, with evidence reports and a tested, password-protected deployment.', 'FastAPI · MiniLM · React · Docker'],
  'siem-security-monitoring': ['AI-driven SIEM', 'Investigating synthetic security incidents with evidence-linked alerts, analyst triage and optional local monitoring.', 'Python · Flask · Scapy · Docker'],
  'rsa-encryption-app': ['Browser-based RSA encryption', 'Encrypting and decrypting text with RSA-OAEP using the Web Crypto API.', 'JavaScript · Web Crypto · Node.js'],
  'human-in-the-loop-ai-supervisor': ['Human-in-the-loop AI supervisor', 'Escalating uncertain voice-assistant requests to a human, then feeding answers back into the knowledge base.', 'Python · LiveKit · Flask'],
  'jessy-ai-assistant': ['JESSY healthcare & wellness assistant', 'Explore fictional vitals, history, wellness sessions and human-reviewed care workflows.', 'Express · n8n · React · Docker'],
};
const orderedProjects = [
  ...featuredIds.map(id => projects.find(p => p.id === id)).filter(Boolean),
  ...projects.filter(p => !featuredIds.includes(p.id)),
];

const initialLines = [
  { command: 'whoami', text: siteConfig.name + '\nCybersecurity · AI · Software engineering' },
  { command: 'ls projects/', text: 'dpdp-checker/      ai-driven-siem/\nrsa-encryption/    ai-supervisor/' },
  { command: 'help', text: 'projects  skills  about  contact  clear\nTry any command below.' },
];
function HomeTerminal() {
  const [lines, setLines] = useState(initialLines);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState([]);
  const [position, setPosition] = useState(-1);
  const outputRef = useRef(null), inputRef = useRef(null);
  const navigate = useNavigate();
  const focus = () => inputRef.current?.focus({ preventScroll: true });
  useEffect(() => {
    if (lines !== initialLines && outputRef.current) outputRef.current.scrollTop = outputRef.current.scrollHeight;
  }, [lines]);

  function run(raw) {
    const command = raw.trim();
    if (!command) { focus(); return; }
    const nextHistory = [...history, command];
    const result = terminalCommand(command, nextHistory);
    setHistory(nextHistory);
    setPosition(-1);
    setInput('');
    focus();
    if (result.action?.type === 'clear') { setLines([]); return; }
    setLines(prev => [...prev, { command, text: result.text, link: result.action?.type === 'link' ? result.action.url : null }]);
    if (result.action?.type === 'route') navigate(result.action.path);
    if (result.action?.type === 'open' && command.toLowerCase() !== 'contact') {
      navigate('/workspace?app=' + encodeURIComponent(result.action.id));
    }
  }
  function handleKey(e) {
    if (e.key === 'Tab' && !e.shiftKey && input) {
      const match = commands.find(c => c.length > input.length && c.startsWith(input.toLowerCase()));
      if (match) { e.preventDefault(); setInput(match); }
    }
    if (e.key === 'ArrowUp' && history.length) {
      e.preventDefault();
      const p = position < 0 ? history.length - 1 : Math.max(0, position - 1);
      setPosition(p); setInput(history[p]);
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (position < 0 || position >= history.length - 1) {
        setPosition(-1); setInput('');
      } else { setPosition(position + 1); setInput(history[position + 1]); }
    }
  }
  return <div>
    <section className="console" aria-label="Interactive portfolio terminal">
      <div className="console-top"><span><span className="terminal-symbol">&gt;_</span> visitor@lakshya</span><button type="button" onClick={() => run('clear')}>clear</button></div>
      <div className="console-output" ref={outputRef} aria-live="polite" onClick={e => { if (!e.target.closest('a,button') && !window.getSelection()?.toString()) focus(); }}>
        {lines.map((line, i) => <div key={i}>
          <p><span className="prompt">~ $</span> <span className="cmd">{line.command}</span></p>
          <div className="out">{line.text}{line.link && <><br/><a href={line.link} {...external}>Open GitHub ↗</a></>}</div>
        </div>)}
      </div>
      <form className="console-form" onSubmit={e => { e.preventDefault(); run(input); }}>
        <label htmlFor="landing-command">~ $</label>
        <input id="landing-command" ref={inputRef} type="text" inputMode="text" enterKeyHint="go" autoComplete="off" spellCheck="false" autoCapitalize="none" placeholder="Type a command…" aria-label="Terminal command" value={input} onChange={e => setInput(e.target.value)} onKeyDown={handleKey}/>
        <button type="submit" aria-label="Run command">Run ↵</button>
      </form>
      <div className="console-bottom"><span>Quick commands</span><div className="console-shortcuts">{['projects','skills','contact'].map(cmd => <button type="button" key={cmd} onClick={() => run(cmd)}>{cmd}</button>)}</div></div>
    </section>
    <p className="terminal-caption">An interactive way to explore my work. Portfolio commands only.</p>
  </div>;
}

function ProjectDetails({ selected, close }) {
  const ref = useRef(null);
  useEffect(() => {
    if (selected && ref.current && !ref.current.open) ref.current.showModal();
    if (!selected && ref.current?.open) ref.current.close();
  }, [selected]);
  return <dialog ref={ref} onClose={close} aria-labelledby="landing-project-title">
    {selected && <>
      <button type="button" aria-label="Close project" onClick={() => ref.current.close()}>✕</button>
      <small>{selected.date}</small>
      <h2 id="landing-project-title">{selected.title}</h2>
      <p>{selected.desc}</p>
      <p className="detail-stack">{selected.tech.join(' · ')}</p>
      {selected.sourceNote && <p>{selected.sourceNote}</p>}
      {selected.attribution && <p>Source credit: <a href={selected.attribution.url} {...external}>{selected.attribution.label}</a></p>}
      {selected.link && <a href={selected.link} {...external}>View repository ↗</a>}
      {getProjectDemo(selected.id) && <div className="detail-app"><ProjectDemoLink projectId={selected.id}/></div>}
      <div className="detail-app"><Link to={'/workspace?app=projects&project='+encodeURIComponent(selected.id)}>Open in Project Explorer ↗</Link></div>
    </>}
  </dialog>;
}

export default function Landing() {
  const [expanded, setExpanded] = useState(false);
  const [selected, setSelected] = useState(null);
  const { hash } = useLocation();
  useEffect(() => {
    document.title = 'Lakshya Devjani — LakshyaOS';
    if (!hash) window.scrollTo({ top: 0, behavior: 'instant' });
    else document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);
  return <div className="ld-portfolio">
    <header className="top"><div className="wrap">
      <a className="brand" href="#home"><span className="brand-mark" aria-hidden="true">&gt;_</span><span>{siteConfig.name} <small>/ LakshyaOS</small></span></a>
      <nav className="nav" aria-label="Navigation"><a href="#work">Work</a><a href="#about">About</a><a href="#notes">Notebook</a><a href="#contact">Contact</a></nav>
      <Link className="workspace" to="/workspace">Launch workspace ↗</Link>
    </div></header>
    <main id="home" className="wrap">
      <section className="hero">
        <div>
          <div className="portrait-line"><img src={siteConfig.avatarImage} alt={siteConfig.name} width="58" height="58"/><p><strong>{siteConfig.name}</strong>Final-year B.Tech CSE · NIIT University</p></div>
          <h1>Building systems.<span>Testing their limits.</span></h1>
          <p className="intro">I’m interested in the places where software, security and AI meet. I build tools to understand how systems behave, where they fail, and how to make them safer.</p>
          <div className="links"><a className="primary" href="#work">Explore my work <span aria-hidden="true">↓</span></a></div>
          <p className="availability"><i aria-hidden="true"/>{siteConfig.workAvailability}</p>
        </div>
        <HomeTerminal/>
      </section>
      <section className="section" id="work">
        <div className="section-head"><h2>Selected work</h2><button type="button" onClick={() => setExpanded(v => !v)} aria-expanded={expanded} aria-controls="landing-projects">{expanded ? 'Show selected work ↑' : 'Show all ' + projects.length + ' projects ↗'}</button></div>
        <div id="landing-projects">{orderedProjects.map((project, i) => {
          const [title, desc, stack] = featured[project.id] || [project.title, project.desc, project.tech.slice(0, 4).join(' · ')];
          return <article key={project.id} className="project-row" hidden={!expanded && i >= featuredIds.length}>
            <div className="project-date">{project.date}</div>
            <div className="project-copy"><button type="button" className="project-title" onClick={() => setSelected(project)}>{title}</button><p>{desc}</p><span className="project-stack">{stack}</span></div>
            <button type="button" className="project-open" onClick={() => setSelected(project)} aria-label={'View ' + title}>↗</button>
          </article>;
        })}</div>
      </section>
      <section className="section" id="about">
        <div className="section-head"><h2>About me</h2></div>
        <div className="section-grid">
          <div><h3>Learning by building</h3><p>I’m a B.Tech Computer Science Engineering student at NIIT University. My projects range from security monitoring and browser cryptography to AI assistants and software automation.</p><p>I'm open to internships and collaborations in cybersecurity, AI and software engineering.</p><Link className="outline-link" to="/workspace?app=career">Education &amp; credentials ↗</Link></div>
          <div><h3>Technical interests</h3><p>Application security, incident monitoring, applied cryptography, AI-assisted engineering, and cloud tooling.</p><h3>Outside the terminal</h3><p>I also write poetry and have participated in open mic events and college poetry activities.</p></div>
        </div>
      </section>
      <section className="section" id="notes">
        <div className="section-head"><h2>Engineering notebook</h2><span>Project insights</span></div>
        <div className="section-grid">
          <div><p>Short technical notes based on my projects. Explore the source code to see the implementations.</p><a className="outline-link" href={siteConfig.githubUrl} {...external}>Browse GitHub ↗</a></div>
          <div className="notes-list">
            <details><summary>From packet metadata to security alerts</summary><p>My SIEM lab correlates fictional failed logins, a subsequent successful login and unusual port activity into three reviewable incidents. A separate local mode collects host metrics and optional packet metadata. I keep the synthetic investigation and real telemetry separate.</p></details>
            <details><summary>What browser-based RSA does and doesn't protect</summary><p>The RSA project uses OAEP with SHA-256 in the browser, with key generation and import. Key management and authentication are important considerations.</p></details>
            <details><summary>When an AI assistant needs a human</summary><p>My supervisor prototype escalates uncertain requests and saves a human response in the knowledge base for future calls.</p></details>
          </div>
        </div>
      </section>
      <section className="section" id="contact"><div className="section-head"><h2>Let's connect.</h2></div><p>{siteConfig.workAvailability}. If you want to discuss a project or role, reach out.</p><div className="links"><a className="primary" href={'mailto:'+siteConfig.email}>Email me ↗</a><a className="plain-link" href={siteConfig.githubUrl} {...external}>GitHub ↗</a><a className="plain-link" href={siteConfig.linkedinUrl} {...external}>LinkedIn ↗</a></div></section>
      <footer className="footer"><span>© {siteConfig.name}</span><span><a href="#home">Back to top ↑</a><Link to="/workspace">Launch workspace ↗</Link></span></footer>
    </main>
    <ProjectDetails selected={selected} close={() => setSelected(null)}/>
  </div>;
}
