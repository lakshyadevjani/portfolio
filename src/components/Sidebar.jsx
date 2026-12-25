import { Link, useLocation } from 'react-router-dom';
import { siteConfig } from '../data/site';
import { GitHubIcon, LinkedInIcon, MailIcon } from './Icons';

export default function Sidebar() {
  const { pathname } = useLocation();
  const isResume = pathname.startsWith('/resume');

  return (
    <section id="sidebar">
      <section id="intro">
        <Link to="/" className="logo-link" aria-label={siteConfig.name}>
          {siteConfig.avatarImage ? (
            <img
              src={siteConfig.avatarImage}
              alt={siteConfig.name}
              className="avatar-img"
            />
          ) : (
            <div className="avatar-monogram">{siteConfig.initials}</div>
          )}
        </Link>
        <header>
          <h2>{siteConfig.shortName}</h2>
          <p>
            <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
          </p>
          <span className="sidebar-status">{siteConfig.seeking}</span>
        </header>
      </section>

      <section className="blurb">
        <h2>About</h2>
        <p>{siteConfig.sidebarBio}</p>
        <ul className="actions">
          <li>
            <Link to={isResume ? '/about' : '/resume'} className="button">
              {isResume ? 'About Me' : 'Learn More'}
            </Link>
          </li>
        </ul>
      </section>

      <section id="footer">
        <ul className="social-icons">
          <li>
            <a
              href={siteConfig.githubUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
            >
              <GitHubIcon />
            </a>
          </li>
          <li>
            <a
              href={siteConfig.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
            >
              <LinkedInIcon />
            </a>
          </li>
          <li>
            <a href={`mailto:${siteConfig.email}`} aria-label="Email">
              <MailIcon />
            </a>
          </li>
        </ul>
        <p className="copyright">{siteConfig.copyright}</p>
      </section>
    </section>
  );
}
