import React from 'react';
import { Link } from 'react-router-dom';
import ProjectCard from '../shared/ProjectCard';
import { caseStudies } from '../data';
import type { CaseStudy } from '../data';
import profilePic from '../../assets/img/ProfilePic2.webp';

function Home() {
  const featured = ['license-plate-mania', 'openclaw']
    .map((id) => caseStudies.find((c) => c.id === id))
    .filter((c): c is CaseStudy => Boolean(c));

  return (
    <div className="home">
      <section className="hero" id="page-top">
        <div className="container">
          <div className="hero-avatar">
            <img src={profilePic} alt="Portrait of Scott Lewis" width={64} height={64} />
          </div>
          <span className="eyebrow">Senior Full-Stack Software Developer &amp; Team Lead</span>
          <h1>Scott Lewis</h1>
          <p className="hero-location">Durham, NC &middot; Remote</p>
          <p className="lead">
            Building .NET web applications, APIs, and customer-facing front ends, from SQL
            Server to the browser. I lead technical delivery, mentor developers, and brought
            AI-assisted development to a regulated credit union.
          </p>
          <div className="hero-ctas">
            <a className="btn btn-primary" href="#portfolio-home">View my work</a>
            <Link className="btn btn-outline" to="/ai">AI work</Link>
            <Link className="btn btn-ghost" to="/resume">Resume</Link>
          </div>
        </div>
      </section>

      <section className="section value-prop" id="value-why">
        <div className="container">
          <h2 className="section-heading">Why work with me</h2>
          <ul className="value-grid">
            <li><strong>Full stack</strong> — SQL Server to the browser, with 10 years of experience, mostly in financial services.</li>
            <li><strong>Leadership</strong> — former development team lead who mentors developers and led AI adoption.</li>
            <li><strong>AI-assisted</strong> — AI speeds up the work; tests and careful review decide what ships.</li>
            <li><strong>Always building</strong> — open source, mobile apps, and family projects on the side.</li>
          </ul>
        </div>
      </section>

      <section className="section ai-feature" id="ai-feature">
        <div className="container">
          <span className="eyebrow">AI</span>
          <h2 className="section-heading">AI-assisted engineering, with guardrails</h2>
          <p className="lead">
            I made the case for GitHub Copilot Business at Achieva Credit Union, helped it
            through security due diligence, and set up the guardrails the team works under. I
            also run my own multi-agent AI assistant with approval gates and independent review.
          </p>
          <ul className="chip-list">
            <li className="chip">GitHub Copilot Business approval</li>
            <li className="chip">Team guardrails (AGENTS.md)</li>
            <li className="chip">MCP and shared context</li>
            <li className="chip">Multi-agent orchestration</li>
          </ul>
          <p className="ai-feature-cta">
            <Link className="btn btn-primary" to="/ai">Read how I approach AI</Link>
          </p>
        </div>
      </section>

      <section className="section" id="portfolio-home">
        <div className="container">
          <h2 className="section-heading">Portfolio</h2>
          <div className="project-grid">
            {featured.map((study) => (
              <ProjectCard key={study.id} study={study} />
            ))}
          </div>
          <p className="mt-4">
            <Link className="btn btn-outline" to="/portfolio">View all work &rarr;</Link>
          </p>
        </div>
      </section>

      <section className="section" id="about">
        <div className="container">
          <h2 className="section-heading">About</h2>
          <p className="lead">
            I ship customer-facing products end to end — Angular and TypeScript on the front,
            SQL Server schemas and ASP.NET Core APIs behind them, and the Azure services and
            pipelines in between.
          </p>
          <p>
            Leadership runs through my career: promoted to development team lead at Stretto
            within two years, and I wrote the business case that brought GitHub Copilot
            Business to Achieva Credit Union. Outside of work I keep shipping — mobile apps
            with real users, a family recipe site, a self-hosted AI assistant, and an
            open-source multiplayer game written by AI.
          </p>
          <p>
            <Link className="btn btn-ghost" to="/about">More about me &rarr;</Link>
          </p>
        </div>
      </section>
    </div>
  );
}

export default Home;
