import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import About from './pages/About';
import Contact from './pages/Contact';
import Desktop from './os/Desktop';
import Landing from './pages/Landing';
import Projects from './pages/Projects';
import Resume from './pages/Resume';
import Stats from './pages/Stats';
const ProjectDemo = lazy(() => import('./labs/ProjectDemo'));

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/workspace" element={<Desktop />} />
        <Route path="/demo/:projectId" element={<Suspense fallback={<main aria-live="polite" style={{padding:24}}>Loading project demo…</main>}><ProjectDemo /></Suspense>} />
        <Route path="/recruiter" element={<Navigate to="/resume" replace />} />
        <Route path="/about" element={<About />} />
        <Route path="/resume" element={<Resume />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/stats" element={<Stats />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
