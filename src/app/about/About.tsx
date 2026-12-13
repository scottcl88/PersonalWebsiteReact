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

        <p>
          <Link className="btn btn-outline" to="/portfolio">See my work &rarr;</Link>{' '}
          <Link className="btn btn-ghost" to="/resume">View resume</Link>
        </p>
      </div>
    </div>
  );
}

export default About;
