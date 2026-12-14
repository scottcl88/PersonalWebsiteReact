import React from 'react';
import { Link } from 'react-router-dom';
import ProjectCard from '../shared/ProjectCard';
import { caseStudies } from '../data';
import type { CaseStudy } from '../data';
import profilePic from '../../assets/img/ProfilePic2.png';

function Home() {
  const featured = ['license-plate-mania', 'openclaw']
    .map((id) => caseStudies.find((c) => c.id === id))
    .filter((c): c is CaseStudy => Boolean(c));

  return (
    <div className="home">
      <section className="hero" id="page-top">
        <div className="container">
          <div className="hero-avatar">
            <img src={profilePic} alt="Portrait of Scott Lewis" />
          </div>
          <span className="eyebrow">Senior Full-Stack Software Developer &amp; Team Lead</span>
          <h1>Scott Lewis</h1>
          <p className="hero-location">Durham, NC &middot; Working remotely</p>
          <p className="lead">
            I have spent 10 years building .NET web applications, APIs, and customer-facing
            front ends, from SQL Server to the browser. I lead technical delivery, mentor
            developers, and have brought AI-assisted development to a regulated credit union.
          </p>
          <div className="hero-ctas">
            <a className="btn btn-primary" href="#portfolio-home">View my work</a>
            <Link className="btn btn-outline" to="/ai">AI work</Link>
            <Link className="btn btn-ghost" to="/resume">Resume</Link>
            <span className="hero-links">
              <a href="https://github.com/scottcl88" target="_blank" rel="noreferrer">GitHub</a>
              <a href="https://www.linkedin.com/in/sclewis1" target="_blank" rel="noreferrer">LinkedIn</a>
              <Link to="/contact">Contact</Link>
            </span>
          </div>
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
            I&rsquo;m Scott Lewis, a senior full-stack software developer. My sweet spot is
            customer-facing product: I&rsquo;m as comfortable shipping front-end features in
            Angular and TypeScript as I am designing the SQL Server schema and ASP.NET Core
            APIs behind them, and wiring up the Azure services and pipelines in between.
          </p>
          <p>
            Leadership is a through-line in my career. I was promoted to development team
            lead at Stretto within two years, and at Achieva Credit Union I wrote the business
            case that brought GitHub Copilot Business, with team-level AI guardrails, to the
            organization. Outside of work I keep building: mobile apps with real users, a
            family recipe site, a self-hosted AI assistant, and an open-source multiplayer game
            written by AI.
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
