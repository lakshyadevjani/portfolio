import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { GitHubIcon, LinkedInIcon, MailIcon } from '../components/Icons';
import Layout from '../components/Layout';
import { siteConfig } from '../data/site';

export default function Contact() {
  const [wordIndex, setWordIndex] = useState(0);
  const [subIndex, setSubIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const words = siteConfig.contactGreetings;
    const current = words[wordIndex];

    if (!deleting && subIndex === current.length) {
      const pause = setTimeout(() => setDeleting(true), 1200);
      return () => clearTimeout(pause);
    }

    if (deleting && subIndex === 0) {
      setDeleting(false);
      setWordIndex((prev) => (prev + 1) % words.length);
      return undefined;
    }

    const timeout = setTimeout(
      () => setSubIndex((prev) => prev + (deleting ? -1 : 1)),
      deleting ? 55 : 95
    );
    return () => clearTimeout(timeout);
  }, [subIndex, deleting, wordIndex]);

  const greetingText = siteConfig.contactGreetings[wordIndex].slice(0, subIndex);

  return (
    <Layout title="Contact">
      <article className="post" id="contact">
        <header>
          <div className="title">
            <h2>
              <Link to="/contact">Contact</Link>
            </h2>
            <p>Let&apos;s connect on security, AI, engineering &amp; opportunities</p>
          </div>
        </header>

        <div className="email-at">
          <p>
            Feel free to get in touch regarding collaborations, security research,
            projects, or internship opportunities. You can email me at:
          </p>
          <div className="email-greeting">
            <a href={`mailto:${siteConfig.email}`}>
              <span className="greeting-word">{greetingText}</span>
              <span className="cursor-blink" aria-hidden="true" />,{' '}
              {siteConfig.email}
            </a>
          </div>
        </div>

        <ul className="social-icons">
          <li>
            <a
              href={siteConfig.githubUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
            >
              <GitHubIcon size={20} />
            </a>
          </li>
          <li>
            <a
              href={siteConfig.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
            >
              <LinkedInIcon size={20} />
            </a>
          </li>
          <li>
            <a href={`mailto:${siteConfig.email}`} aria-label="Email">
              <MailIcon size={20} />
            </a>
          </li>
        </ul>
      </article>
    </Layout>
  );
}
