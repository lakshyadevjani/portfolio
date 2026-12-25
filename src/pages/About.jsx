import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { aboutData } from '../data/about';

export default function About() {
  return (
    <Layout title="About">
      <article className="post" id="about">
        <header>
          <div className="title">
            <h2>
              <Link to="/about">{aboutData.title}</Link>
            </h2>
            <p>{aboutData.subtitle}</p>
          </div>
        </header>

        <section className="about-section">
          <h3>Intro</h3>
          {aboutData.intro.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </section>

        <section className="about-section">
          <h3>I Like</h3>
          <ul>
            {aboutData.likes.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="about-section">
          <h3>I Aim For</h3>
          <ul>
            {aboutData.aims.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </section>
      </article>
    </Layout>
  );
}
