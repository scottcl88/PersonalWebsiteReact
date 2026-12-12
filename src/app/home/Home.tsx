import React from 'react';
import { Link } from 'react-router-dom';
import ProjectCard from '../shared/ProjectCard';
import { caseStudies } from '../data';
import type { CaseStudy } from '../data';
import profilePic from '../../assets/img/ProfilePic2.png';

function Home() {
  const featured = ['license-plate-mania', 'shark-tooth-tracker']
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
          <p className="lead">
            10 years shipping .NET web applications, APIs, and customer-facing front ends —
            from SQL Server to the browser. I lead technical delivery, mentor developers, and
            brought AI-assisted development to a regulated credit union.
          </p>
          <div className="hero-ctas">
            <a className="btn btn-primary" href="#portfolio-home">View case studies</a>
            <Link className="btn btn-outline" to="/resume">Resume</Link>
            <span className="hero-links">
              <a href="https://github.com/scottcl88" target="_blank" rel="noreferrer">GitHub</a>
              <a href="https://www.linkedin.com/in/sclewis1" target="_blank" rel="noreferrer">LinkedIn</a>
              <Link to="/contact">Contact</Link>
            </span>
          </div>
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
            I&rsquo;m Scott Lewis, a senior full-stack software developer based in Columbus,
            Ohio. My sweet spot is customer-facing product: I&rsquo;m as comfortable shipping
            front-end features in Angular, React, and TypeScript as I am designing the
            SQL Server schema and ASP.NET Core APIs behind them — and wiring up the Azure
            infrastructure and pipelines in between.
          </p>
          <p>
            Leadership is a through-line in my career — promoted to development team lead
            at Stretto within two years, and the author of the business case that brought
            GitHub Copilot Business (with team-level AI guardrails) to Achieva Credit Union.
            Outside of work I keep building: a production mobile app, a family recipe
            platform, self-hosted AI automation, and a modernized 1997 video game.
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
