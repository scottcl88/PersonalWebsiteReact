import React from 'react';
import { Link } from 'react-router-dom';

function About() {
  return (
    <div className="about page">
      <div className="container">
        <span className="eyebrow">About</span>
        <h1>Scott Lewis</h1>

        <p className="lead">
          I&rsquo;m a senior full-stack software developer based in Durham, North Carolina, working
          remotely, with 10 years of experience building .NET web applications and APIs,
          primarily in the financial industry. My sweet spot is
          customer-facing product: I&rsquo;m as comfortable shipping front-end features in
          Angular and TypeScript as I am designing the SQL Server schema and ASP.NET Core APIs
          behind them, and wiring up the Azure services and pipelines in between.
        </p>

        <h2 className="section-heading">Leadership</h2>
        <p>
          Leadership is a through-line in my career. At Stretto I was promoted to development
          team lead within two years, performed Scrum Master responsibilities, and interviewed
          and mentored new team members. At Achieva Credit Union I mentor junior developers
          through code reviews, pair programming, demos, and presentations, and I wrote the
          business case that won CTO and CISO approval for GitHub Copilot Business, with
          team-level AI guardrails.
        </p>

        <h2 className="section-heading">Beyond the day job</h2>
        <p>
          I keep building: mobile apps with real users, a family recipe site, a self-hosted AI
          assistant, and an open-source multiplayer game written by AI. I like taking things from idea to something
          people use.
        </p>

        <h2 className="section-heading">Quick facts</h2>
        <dl className="facts">
          <dt>Role</dt>
          <dd>Senior Full-Stack Software Developer and team lead</dd>
          <dt>Location</dt>
          <dd>Durham, NC, working remotely</dd>
          <dt>Experience</dt>
          <dd>10 years of professional experience building .NET web applications and APIs, primarily in the financial industry</dd>
          <dt>Core stack</dt>
          <dd>C#, .NET 10, ASP.NET Core MVC, Entity Framework Core, SQL Server, Angular, TypeScript, Azure</dd>
          <dt>AI</dt>
          <dd>
            Authored the business case that won CTO and CISO approval for GitHub Copilot Business at
            Achieva Credit Union, established the team&rsquo;s AI guardrails, and runs a self-hosted
            multi-agent AI assistant for personal projects. <Link to="/ai">More on the AI page</Link>.
          </dd>
          <dt>Current role</dt>
          <dd>Senior Software Developer, Achieva Credit Union (Nov 2022 to present)</dd>
          <dt>Earlier roles</dt>
          <dd>AmTrust Financial Services; Great American Insurance Group / MassMutual; Stretto (development team lead); The Ohio State University; nChannel</dd>
          <dt>Certifications</dt>
          <dd>Including Microsoft Azure Fundamentals, Professional Scrum Master II, and Professional Scrum Developer I</dd>
          <dt>Education</dt>
          <dd>Computer Science Software Development, Columbus State Community College (2013&ndash;2016)</dd>
          <dt>Contact</dt>
          <dd>
            <Link to="/contact">Contact form</Link> or{' '}
            <a href="https://www.linkedin.com/in/sclewis1" target="_blank" rel="noreferrer">LinkedIn</a>
          </dd>
        </dl>

        <p>
          <Link className="btn btn-outline" to="/portfolio">See my work &rarr;</Link>{' '}
          <Link className="btn btn-ghost" to="/resume">View resume</Link>
        </p>
      </div>
    </div>
  );
}

export default About;
