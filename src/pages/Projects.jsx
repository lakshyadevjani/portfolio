import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import ProjectPreview from '../components/ProjectPreview';
import ProjectDemoLink from '../components/ProjectDemoLink';
import {getProjectDemo} from '../data/projectDemos';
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
            <article className={'mini-post' + (project.preview ? ' project-custom' : '')} key={project.id}>
              <header>
                <h3>
                  {project.link ? (
                    <a href={project.link} target="_blank" rel="noreferrer">{project.title}</a>
                  ) : project.title}
                </h3>
                <div className="project-meta">
                  <span className="project-badge">{project.category}</span>
                  <span>{project.date}</span>
                </div>
              </header>

              <div className="project-media-wrap">
                {project.link ? (
                  <a href={project.link} target="_blank" rel="noreferrer" className="project-image-link">
                    <ProjectPreview project={project} />
                  </a>
                ) : <ProjectPreview project={project} />}
                <div className="project-description">
                  <p>{project.desc}</p>
                  {project.sourceNote && <p className="project-source-note">{project.sourceNote}</p>}
                  {getProjectDemo(project.id) && <p className="project-source-note"><ProjectDemoLink projectId={project.id}/></p>}
                  {project.attribution && <p className="project-source-note">Source credit: <a href={project.attribution.url} target="_blank" rel="noreferrer">{project.attribution.label}</a></p>}
                  <div className="project-tags-row">
                    <div className="project-tags">
                      {project.tech.map((t) => (
                        <span className="project-tag" key={t}>
                          {t}
                        </span>
                      ))}
                    </div>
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
