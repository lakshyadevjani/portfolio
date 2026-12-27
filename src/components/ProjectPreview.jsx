import './project-preview.css';

const previews = {
  jessy: {
    name: 'JESSY Healthcare',
    mark: '+',
    summary: 'WELLNESS & HEALTH RECORDS',
    steps: ['Record vitals', 'Review history', 'Care workflow'],
  },
  dpdp: {
    name: 'DPDP Policy Review',
    mark: 'DPDP',
    summary: 'PRIVACY POLICY EVIDENCE',
    steps: ['Policy document', '16 review topics', 'Evidence report'],
  },
  hitl: {
    name: 'AI Supervisor',
    mark: 'HITL',
    summary: 'HUMAN OVERSIGHT',
    steps: ['Voice request', 'Supervisor review', 'Answer delivery'],
  },
  vulnscan: {
    name: 'VulnScan',
    mark: 'CVE',
    summary: 'DEPENDENCY AUDIT',
    steps: ['requirements.txt', 'OSV advisories', 'Severity report'],
  },
  spam: {
    name: 'Spam Detection',
    mark: 'ML',
    summary: 'ENSEMBLE CLASSIFIER',
    steps: ['Message input', 'Five-model vote', 'Classification'],
  },
  lakshyaos: {
    name: 'LakshyaOS',
    mark: 'L/D',
    summary: 'PORTFOLIO ENVIRONMENT',
    steps: ['Desktop', 'Security Centre', 'Terminal'],
  },
};

export default function ProjectPreview({ project, className = '', decorative = false }) {
  if (project.image) {
    return (
      <img
        className={className}
        src={project.image}
        alt={decorative ? '' : project.title + ' preview'}
        loading="lazy"
      />
    );
  }
  const preview = previews[project.preview];
  if (!preview) return null;
  return (
    <div
      className={['project-illustration', 'project-illustration--' + project.preview, className].filter(Boolean).join(' ')}
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : 'Illustration of ' + preview.name}
    >
      <div className="project-illustration__heading">
        <div className="project-illustration__mark">{preview.mark}</div>
        <div>
          <strong>{preview.name}</strong>
          <small>{preview.summary}</small>
        </div>
      </div>
      <div className="project-illustration__flow">
        {preview.steps.map((step, index) => (
          <div key={step}>
            <span className="project-illustration__node">{String(index + 1).padStart(2, '0')}</span>
            <span>{step}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
