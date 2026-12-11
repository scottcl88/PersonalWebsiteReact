import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Papa from 'papaparse';
import CaseStudyBlock from '../shared/CaseStudy';
import { caseStudies, certs, otherProjects } from '../data';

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
      .get('https://scottclpersonalwebsite.blob.core.windows.net/publicfiles/Skills.csv', { headers: {} })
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
      <section className="container" id="portfolio">
        <span className="eyebrow">Work</span>
        <h1>Portfolio</h1>
        <p className="lead">
          A few projects that show how I work: shipping product end to end, modernizing
          legacy systems, and applying AI beyond the hype.
        </p>

        {caseStudies.map((study) => (
          <CaseStudyBlock key={study.id} study={study} />
        ))}

        <details className="more-projects">
          <summary>More projects</summary>
          <div className="more-projects-list">
            {otherProjects.map((p) => (
              <div className="item" key={p.title}>
                <h4>{p.title}</h4>
                <p>{p.oneLine}</p>
                <span className="chip" style={{ marginTop: '0.5rem', display: 'inline-block' }}>{p.tech}</span>
              </div>
            ))}
          </div>
        </details>
      </section>

      <section className="section container" id="certifications">
        <h2 className="section-heading">Certifications</h2>
        <div className="certs-grid">
          {certs.map((c) => (
            <a className="cert" key={c.title} href={c.href} target="_blank" rel="noreferrer">
              <h4>{c.title}</h4>
              <span className="cert-issuer">{c.issuer}</span>
            </a>
          ))}
        </div>
      </section>

      <section className="section container" id="skills">
        <h2 className="section-heading">Skills</h2>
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
      </section>
    </div>
  );
}

export default Portfolio;
