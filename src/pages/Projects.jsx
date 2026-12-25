import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { projectCategories, projects } from '../data/projects';

export default function Projects() {
  const [activeCategory, setActiveCategory] = useState('All');

  const visibleProjects = useMemo(() => {
    if (activeCategory === 'All') return projects;
    return projects.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  return (
    <Layout title="Projects">
      <article className="post" id="projects">
        <header>
          <div className="title">
            <h2>
              <Link to="/projects">Projects</Link>
            </h2>
            <p>Selected work across cybersecurity, AI, cloud &amp; IoT</p>
          </div>
        </header>

        <div className="project-filters" role="group" aria-label="Filter projects by category">
          {projectCategories.map((cat) => (
            <button
              type="button"
              key={cat}
              className={`skillbutton${activeCategory === cat ? ' active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="project-list">
          {visibleProjects.map((project) => (
            <article className="mini-post" key={project.id}>
              <header>
                <h3>
                  <a href={project.link} target="_blank" rel="noreferrer">
                    {project.title}
                  </a>
                </h3>
                <div className="project-meta">
                  <span className="project-badge">{project.category}</span>
                  <span>{project.date}</span>
                </div>
              </header>

              <div className="project-media-wrap">
                <a
                  href={project.link}
                  target="_blank"
                  rel="noreferrer"
                  className="project-image-link"
                >
                  <img src={project.image} alt={`${project.title} preview`} />
                </a>
                <div className="project-description">
                  <p>{project.desc}</p>
                  <div className="project-tags-row">
                    <div className="project-tags">
                      {project.tech.map((t) => (
                        <span className="project-tag" key={t}>
                          {t}
                        </span>
                      ))}
                    </div>
                    <a
                      href={project.link}
                      target="_blank"
                      rel="noreferrer"
                      className="project-repo-link"
                    >
                      View on GitHub →
                    </a>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </article>
    </Layout>
  );
}
