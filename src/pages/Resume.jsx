import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import {
  certifications,
  education,
  securityPractice,
  skillCategories,
  skills,
} from '../data/resume';

const sections = [
  { label: 'Education', id: 'education' },
  { label: 'Security Labs', id: 'security-labs' },
  { label: 'Skills', id: 'skills' },
  { label: 'Certifications', id: 'certifications' },
  { label: 'References', id: 'references' },
];

export default function Resume() {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categoryColors = useMemo(
    () =>
      Object.fromEntries(skillCategories.map((c) => [c.name, c.color])),
    []
  );

  const filteredSkills = useMemo(() => {
    const list =
      selectedCategory === 'All'
        ? skills
        : skills.filter((s) => s.category.includes(selectedCategory));
    return [...list].sort(
      (a, b) => b.competency - a.competency || a.title.localeCompare(b.title)
    );
  }, [selectedCategory]);

  return (
    <Layout title="Resume">
      <article className="post" id="resume">
        <header>
          <div className="title">
            <h2>
              <Link to="/resume">Resume</Link>
            </h2>
            <p>Education, Security Practice, Technical Skills &amp; Certifications</p>
            <button className="button resume-print" type="button" onClick={() => { setSelectedCategory("All"); requestAnimationFrame(() => window.print()); }}>Print / Save PDF</button>
            <div className="link-container">
              {sections.map((sec) => (
                <a key={sec.id} href={`#${sec.id}`}>
                  {sec.label}
                </a>
              ))}
            </div>
          </div>
        </header>

        {/* Education */}
        <section className="resume-section" id="education">
          <div className="section-title">
            <h3>Education</h3>
          </div>
          {education.map((edu) => (
            <div className="degree-item" key={edu.degree}>
              <h4>{edu.degree}</h4>
              <p>
                {edu.link ? (
                  <a href={edu.link} target="_blank" rel="noreferrer">
                    {edu.school}
                  </a>
                ) : (
                  edu.school
                )}
                , {edu.year}
              </p>
            </div>
          ))}
        </section>

        {/* Security Labs & Bug Bounty */}
        <section className="resume-section" id="security-labs">
          <div className="section-title">
            <h3>Bug Bounty &amp; Security Labs</h3>
          </div>
          {securityPractice.map((item) => (
            <div className="practice-block" key={item.title}>
              <div className="practice-header">
                <h4>
                  <a href={item.link} target="_blank" rel="noreferrer">
                    {item.title}
                  </a>{' '}
                  — {item.subtitle}
                </h4>
                <p className="daterange">{item.dateRange}</p>
              </div>
              <p className="practice-summary">{item.summary}</p>
              <ul className="practice-points">
                {item.points.map((pt, idx) => (
                  <li key={idx}>{pt}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        {/* Skills */}
        <section className="resume-section" id="skills">
          <div className="section-title">
            <h3>Skills</h3>
          </div>
          <p className="skills-intro">
            Self-assessed proficiency across cybersecurity, AI automation, full-stack
            engineering, and cloud tooling. Click a category to filter.
          </p>

          <div className="skill-button-container">
            <button
              type="button"
              className={`skillbutton${selectedCategory === 'All' ? ' active' : ''}`}
              onClick={() => setSelectedCategory('All')}
            >
              All
            </button>
            {skillCategories.map((cat) => (
              <button
                type="button"
                key={cat.name}
                className={`skillbutton${selectedCategory === cat.name ? ' active' : ''}`}
                onClick={() => setSelectedCategory(cat.name)}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="skill-row-container">
            {filteredSkills.map((skill) => {
              const colorKey =
                selectedCategory !== 'All' &&
                skill.category.includes(selectedCategory)
                  ? selectedCategory
                  : skill.category[0];
              const color = categoryColors[colorKey] || '#2e59ba';
              const widthPct = `${Math.round((skill.competency / 5) * 100)}%`;

              return (
                <div className="skillbar" key={skill.title}>
                  <div
                    className="skillbar-title"
                    style={{ backgroundColor: color }}
                  >
                    <span>{skill.title}</span>
                  </div>
                  <div
                    className="skillbar-bar"
                    style={{ width: widthPct, backgroundColor: color }}
                  />
                  <div className="skill-bar-percent">{skill.competency} / 5</div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Certifications & Activities */}
        <section className="resume-section" id="certifications">
          <div className="section-title">
            <h3>Certifications &amp; Activities</h3>
          </div>
          <ul className="cert-list">
            {certifications.map((cert, idx) => (
              <li className="cert-item" key={`${cert.code}-${cert.name}`}>
                <span className="cert-code">{cert.code}</span>
                <span className="cert-name">{cert.name}</span>
                {idx < certifications.length - 1 && (
                  <span className="cert-dot" aria-hidden="true">
                    •
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>

        {/* References */}
        <section className="resume-section references-link" id="references">
          <Link to="/contact">
            <h3>References are available upon request</h3>
          </Link>
        </section>
      </article>
    </Layout>
  );
}
