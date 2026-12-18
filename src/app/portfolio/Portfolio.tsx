import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Papa from 'papaparse';
import { Link } from 'react-router-dom';
import ProjectCard from '../shared/ProjectCard';
import { orderedCaseStudies, certs, certGroups, otherProjects, professionalWork, skillGroups } from '../data';

function experienceFormatter(cell: string | number): string {
  const n = Number(cell);
  if (isNaN(n)) return String(cell);
  if (n === 0) return 'None';
  if (n < 1) return `${n * 12} months`;
  if (n === 1) return '1 year';
  return `${n} years`;
}

interface SkillRow {
  skill: string;
  professionalExperience: string;
  hobbyExperience: string;
  lastUsed: string;
}

function Portfolio() {
  const [skillList, setSkillsList] = useState<SkillRow[]>([]);
  const [originalSkillList, setOriginalSkillsList] = useState<SkillRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const getSkills = () => {
    axios
      // Cache-bust: the file is tiny and edited by hand, so always fetch the current copy.
      .get(`https://scottclpersonalwebsite.blob.core.windows.net/publicfiles/Skills.csv?v=${Date.now()}`, { headers: {} })
      .then((res) => {
        Papa.parse<string[]>(res.data, {
          complete: (result) => {
            const rows = result.data;
            rows.shift(); // remove header row
            const json = rows.map((row) => ({
              skill: row[0],
              professionalExperience: row[1],
              hobbyExperience: row[2],
              lastUsed: row[3],
            }));
            setSkillsList(json);
            setOriginalSkillsList(json);
            setIsLoading(false);
          },
          header: false,
          skipEmptyLines: true,
        });
      })
      .catch(() => {
        setIsLoading(false);
      });
  };

  const search = (ev: React.ChangeEvent<HTMLInputElement>) => {
    const q = ev.target.value.toLowerCase();
    if (!q) {
      setSkillsList(originalSkillList);
      return;
    }
    setSkillsList(
      originalSkillList.filter((v) =>
        [v.skill, v.lastUsed, experienceFormatter(v.professionalExperience), experienceFormatter(v.hobbyExperience)]
          .some((s) => s.toLowerCase().includes(q)),
      ),
    );
  };

  useEffect(() => {
    getSkills();
  }, []);

  return (
    <div className="portfolio page">
      <div className="container">
        <span className="eyebrow">Work</span>
        <h1>Portfolio</h1>
        <p className="lead">
          Work I&rsquo;ve led and projects I&rsquo;ve built on my own. Open a personal project to see the
          goal, what I built, and the outcome.
        </p>
      </div>

      <nav className="section-nav" aria-label="On this page">
        <div className="container">
          <ul>
            <li><Link to={{ hash: '#professional' }}>Professional work</Link></li>
            <li><Link to={{ hash: '#projects' }}>Personal projects</Link></li>
            <li><Link to={{ hash: '#skills' }}>Skills</Link></li>
            <li><Link to={{ hash: '#certifications' }}>Certifications</Link></li>
          </ul>
        </div>
      </nav>

      <section className="container work-section" id="professional">
        <h2 className="section-heading">Professional work</h2>
        <p className="muted">Projects I led or built at Achieva Credit Union. These are summaries; the code belongs to Achieva.</p>
        <div className="project-grid">
          {professionalWork.map((w) => (
            <article className="project-card" key={w.title}>
              <ul className="case-tags" aria-label="Company and role">
                {w.tags.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              <h3>{w.title}</h3>
              <p className="project-pitch">{w.summary}</p>
              <div className="tech-chips">
                {w.tech.map((t) => (
                  <span className="chip" key={t}>{t}</span>
                ))}
              </div>
              {w.href && (
                <div className="project-actions">
                  <Link to={w.href}>Read more &rarr;</Link>
                </div>
              )}
            </article>
          ))}
        </div>
      </section>

      <section className="container work-section" id="projects">
        <h2 className="section-heading">Personal projects</h2>
        <div className="project-grid">
          {orderedCaseStudies.map((study) => (
            <ProjectCard key={study.id} study={study} />
          ))}
        </div>

        <details className="more-projects">
          <summary>More projects</summary>
          <div className="more-projects-list">
            {otherProjects.map((p) => (
              <div className="item" key={p.title}>
                <h4>{p.title}</h4>
                <p>{p.oneLine}</p>
                <span className="chip">{p.tech}</span>
              </div>
            ))}
          </div>
        </details>
      </section>

      <section className="container work-section" id="skills">
        <h2 className="section-heading">Skills</h2>
        <div className="skill-groups">
          {skillGroups.map((g) => (
            <div className="skill-group" key={g.name}>
              <h3>{g.name}</h3>
              <ul className="chip-list">
                {g.skills.map((sk) => (
                  <li className="chip" key={sk}>{sk}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <details className="skills-details">
          <summary>Experience by skill (years and last used)</summary>
          <div className="skills-search">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
            <label className="sr-only" htmlFor="skill-search">Search skills</label>
            <input type="text" id="skill-search" placeholder="Search skills" onChange={search} />
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="skills-table">
              <thead>
                <tr>
                  <th>Skill</th>
                  <th>Last Used</th>
                  <th>Professional Experience</th>
                  <th>Hobby Experience</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr><td colSpan={4}>Loading&hellip;</td></tr>
                ) : (
                  skillList.map((row) => (
                    <tr key={row.skill}>
                      <td>{row.skill}</td>
                      <td>{row.lastUsed}</td>
                      <td>{experienceFormatter(row.professionalExperience)}</td>
                      <td>{experienceFormatter(row.hobbyExperience)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </details>
      </section>

      <section className="container work-section" id="certifications">
        <h2 className="section-heading">Certifications</h2>
        <div className="cert-groups">
          {certGroups.map((group) => (
            <div className="cert-group" key={group}>
              <h3>{group}</h3>
              <ul className="chip-list">
                {certs.filter((c) => c.group === group).map((c) => (
                  <li key={c.title}>
                    {c.href ? (
                      <a className="chip cert-chip" href={c.href} target="_blank" rel="noreferrer">
                        {c.title}<span className="cert-year"> &middot; {c.issuer}</span>
                      </a>
                    ) : (
                      <span className="chip cert-chip">
                        {c.title}<span className="cert-year"> &middot; {c.issuer}</span>
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default Portfolio;
