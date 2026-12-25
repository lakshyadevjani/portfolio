import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { projects } from '../data/projects';
import { certifications, skills } from '../data/resume';
import { siteConfig } from '../data/site';

const fallbackRepos = [
  { name: 'ai-driven-siem-', html_url: 'https://github.com/lakshyadevjani/ai-driven-siem-', language: 'Python' },
  { name: 'Jessy-Personal-Assistant', html_url: 'https://github.com/lakshyadevjani/Jessy-Personal-Assistant', language: 'JavaScript' },
  { name: 'rsa-encryption-project', html_url: 'https://github.com/lakshyadevjani/rsa-encryption-project', language: 'JavaScript' },
  { name: 'digital-twin-water-pipeline-monitoring', html_url: 'https://github.com/lakshyadevjani/digital-twin-water-pipeline-monitoring', language: 'HTML' },
  { name: 'iot-stress-anxiety-checker', html_url: 'https://github.com/lakshyadevjani/iot-stress-anxiety-checker', language: 'HTML' },
  { name: 'threat', html_url: 'https://github.com/lakshyadevjani/threat', language: 'JavaScript' },
  { name: 'spam-detection', html_url: 'https://github.com/lakshyadevjani/spam-detection', language: 'Python' },
  { name: 'portfolio', html_url: 'https://github.com/lakshyadevjani/portfolio', language: 'JavaScript' },
  { name: 'human-in-the-loop-ai-supervisor', html_url: 'https://github.com/lakshyadevjani/human-in-the-loop-ai-supervisor', language: 'Python' },
];

export default function Stats() {
  const [ghUser, setGhUser] = useState(null);
  const [ghRepos, setGhRepos] = useState(fallbackRepos);
  const [ghStatus, setGhStatus] = useState('loading');

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch(`https://api.github.com/users/${siteConfig.githubUsername}`).then((r) => {
        if (!r.ok) throw new Error('User fetch failed');
        return r.json();
      }),
      fetch(`https://api.github.com/users/${siteConfig.githubUsername}/repos?per_page=100&sort=updated`).then((r) => {
        if (!r.ok) throw new Error('Repos fetch failed');
        return r.json();
      }),
    ])
      .then(([user, repos]) => {
        if (!active) return;
        setGhUser(user);
        if (Array.isArray(repos)) {
          const nonEmpty = repos.filter((repo) => !repo.fork && repo.size > 0);
          if (nonEmpty.length > 0) setGhRepos(nonEmpty);
        }
        setGhStatus('ready');
      })
      .catch(() => {
        if (!active) return;
        setGhStatus('error');
      });

    return () => {
      active = false;
    };
  }, []);

  const personalStats = [
    { label: 'Degree & University', value: 'B.Tech CSE, NIIT University' },
    { label: 'Expected Graduation', value: 'August 2027' },
    { label: 'Current Goal', value: 'AppSec, AI Security & Cloud Engineering' },
    { label: 'Featured Projects', value: String(projects.length) },
    { label: 'Active GitHub Repositories', value: String(ghRepos.length) },
    { label: 'Technical Skills Tracked', value: String(skills.length) },
    {
      label: 'Cisco Certifications',
      value: String(certifications.filter((c) => c.code === 'CISCO').length),
    },
    { label: 'Work availability', value: siteConfig.workAvailability },
  ];

  const formatDate = (iso) => {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const githubStats = [
    {
      label: 'GitHub Profile',
      value: `@${siteConfig.githubUsername}`,
      link: siteConfig.githubUrl,
    },
    {
      label: 'Public Repositories',
      value:
        ghStatus === 'ready'
          ? String(ghUser.public_repos ?? '—')
          : ghStatus === 'loading'
            ? 'Loading…'
            : String(fallbackRepos.length),
    },
    {
      label: 'Public Gists',
      value:
        ghStatus === 'ready'
          ? String(ghUser.public_gists ?? 0)
          : ghStatus === 'loading'
            ? 'Loading…'
            : '—',
    },
    {
      label: 'Followers',
      value:
        ghStatus === 'ready'
          ? String(ghUser.followers ?? 0)
          : ghStatus === 'loading'
            ? 'Loading…'
            : '—',
    },
    {
      label: 'Following',
      value:
        ghStatus === 'ready'
          ? String(ghUser.following ?? 0)
          : ghStatus === 'loading'
            ? 'Loading…'
            : '—',
    },
    {
      label: 'Last GitHub Profile Update',
      value:
        ghStatus === 'ready'
          ? formatDate(ghUser.updated_at)
          : ghStatus === 'loading'
            ? 'Loading…'
            : '—',
    },
    {
      label: 'Account Created',
      value:
        ghStatus === 'ready'
          ? formatDate(ghUser.created_at)
          : ghStatus === 'loading'
            ? 'Loading…'
            : '—',
    },
  ];

  return (
    <Layout title="Stats">
      <article className="post" id="stats">
        <header>
          <div className="title">
            <h2>
              <Link to="/stats">Stats</Link>
            </h2>
            <p>A quick snapshot of my profile and GitHub repositories</p>
          </div>
        </header>

        <section className="stats-section">
          <h3>Some Stats About Me</h3>
          <table className="stats-table">
            <tbody>
              {personalStats.map((row) => (
                <tr key={row.label}>
                  <td>{row.label}</td>
                  <td>{row.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="stats-section">
          <h3>Some Stats About GitHub</h3>
          <table className="stats-table">
            <tbody>
              {githubStats.map((row) => (
                <tr key={row.label}>
                  <td>{row.label}</td>
                  <td>
                    {row.link ? (
                      <a href={row.link} target="_blank" rel="noreferrer">
                        {row.value}
                      </a>
                    ) : (
                      row.value
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="stats-section">
          <h3>Active Public Repositories</h3>
          <table className="stats-table">
            <tbody>
              {ghRepos.map((repo) => (
                <tr key={repo.name}>
                  <td>
                    <a href={repo.html_url} target="_blank" rel="noreferrer">
                      {repo.name}
                    </a>
                  </td>
                  <td>{repo.language || 'Code'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </article>
    </Layout>
  );
}
