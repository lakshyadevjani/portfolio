import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { siteConfig } from '../data/site';

export default function Home() {
  return (
    <Layout title="Home">
      <article className="post" id="index">
        <header>
          <div className="title">
            <h2>
              <Link to="/recruiter">About This Site</Link>
            </h2>
            <p>Recruiter mode — cybersecurity, AI &amp; full-stack engineering</p>
          </div>
        </header>

        <p>
          Welcome to my portfolio. I&apos;m <strong>{siteConfig.name}</strong>, a
          B.Tech Computer Science Engineering student at NIIT University
          graduating in <strong>August 2027</strong>. I focus on building secure,
          AI-assisted software across cybersecurity, cloud infrastructure, and
          full-stack engineering — and I&apos;m open to internships, research, and
          collaborative projects.
        </p>

        <p>
          Please feel free to read more <Link to="/about">about me</Link>, check out
          my <Link to="/resume">resume</Link>, explore my{' '}
          <Link to="/projects">projects</Link>, view live{' '}
          <Link to="/stats">site &amp; GitHub stats</Link>, or{' '}
          <Link to="/contact">contact</Link> me directly.
        </p>

        <div className="home-highlights">
          <div className="home-highlight-cell">
            <div className="home-highlight-label">Graduation</div>
            <div className="home-highlight-value">August 2027</div>
          </div>
          <div className="home-highlight-cell">
            <div className="home-highlight-label">Focus Areas</div>
            <div className="home-highlight-value">Cyber • AI • Full-Stack</div>
          </div>
          <div className="home-highlight-cell">
            <div className="home-highlight-label">Goal</div>
            <div className="home-highlight-value">Secure, AI-Driven Systems</div>
          </div>
        </div>

        <p><Link to="/">Return to LakshyaOS desktop →</Link></p>

        <p>
          Browse the code behind my work on{' '}
          <a href={siteConfig.githubUrl} target="_blank" rel="noreferrer">
            GitHub
          </a>{' '}
          or connect with me on{' '}
          <a href={siteConfig.linkedinUrl} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
          .
        </p>
      </article>
    </Layout>
  );
}
