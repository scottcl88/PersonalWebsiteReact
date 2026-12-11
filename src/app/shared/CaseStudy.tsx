import React from 'react';
import type { CaseStudy } from '../data';

interface Props {
  study: CaseStudy;
}

function CaseStudyBlock({ study }: Props) {
  return (
    <article className="case-study" id={study.id}>
      <header className="case-study-header">
        <ul className="case-tags" aria-label="Project type">
          {study.tag.split(' · ').map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <h3>{study.title}</h3>
      </header>

      <p className="lead" style={{ marginBottom: 0 }}>{study.pitch}</p>

      <div className="case-body">
        <div className="case-block">
          <h4>Problem</h4>
          <p>{study.problem}</p>
        </div>
        <div className="case-block">
          <h4>Solution</h4>
          <p>{study.solution}</p>
        </div>
        <div className="case-block">
          <h4>Outcome</h4>
          <p>{study.outcome}</p>
        </div>
      </div>

      <div className="tech-chips">
        {study.tech.map((t) => (
          <span className="chip" key={t}>{t}</span>
        ))}
      </div>

      <div className="case-links">
        {study.links.map((l) => (
          <a key={l.label} href={l.href} target={l.href.startsWith('http') ? '_blank' : undefined} rel={l.href.startsWith('http') ? 'noreferrer' : undefined}>
            {l.label} &rarr;
          </a>
        ))}
      </div>
    </article>
  );
}

export default CaseStudyBlock;
