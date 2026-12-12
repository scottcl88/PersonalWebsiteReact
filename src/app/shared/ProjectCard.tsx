import React, { useId, useState } from 'react';
import type { CaseStudy } from '../data';

interface Props {
  study: CaseStudy;
}

function ProjectCard({ study }: Props) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <article className="project-card" id={study.id}>
      <ul className="case-tags" aria-label="Project type">
        {study.tag.split(' · ').map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      <h3>{study.title}</h3>
      {study.headlineMetric && <p className="project-metric">{study.headlineMetric}</p>}
      <p className="project-pitch">{study.pitch}</p>

      <div className="tech-chips">
        {study.tech.map((t) => (
          <span className="chip" key={t}>{t}</span>
        ))}
      </div>

      <div className="project-actions">
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? 'Hide details' : 'Show details'}
        </button>
        {study.links.map((l) => (
          <a
            key={l.label}
            href={l.href}
            target={l.href.startsWith('http') ? '_blank' : undefined}
            rel={l.href.startsWith('http') ? 'noreferrer' : undefined}
          >
            {l.label} &rarr;
          </a>
        ))}
      </div>

      <div id={panelId} className="project-details" hidden={!open}>
        <div className="case-block"><h4>Problem</h4><p>{study.problem}</p></div>
        <div className="case-block"><h4>Solution</h4><p>{study.solution}</p></div>
        <div className="case-block"><h4>Outcome</h4><p>{study.outcome}</p></div>
      </div>
    </article>
  );
}

export default ProjectCard;
