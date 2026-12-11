import React from 'react';
import { Link } from 'react-router-dom';

function About() {
  return (
    <div className="about page">
      <div className="container">
        <span className="eyebrow">About</span>
        <h1>Scott Lewis</h1>

        <p className="lead">
          I&rsquo;m a senior full-stack software developer based in Columbus, Ohio, with 10+
          years building .NET web applications and APIs, primarily in the financial industry.
          My sweet spot is customer-facing product: I&rsquo;m as comfortable shipping front-end
          features in Angular, React, and TypeScript as I am designing the SQL Server schema
          and ASP.NET Core APIs behind them — and wiring up the Azure infrastructure and
          pipelines in between.
        </p>

        <h2 className="section-heading">Leadership</h2>
        <p>
          Leadership is a through-line in my career. At Stretto I was promoted to development
          team lead within two years, ran Scrum Master duties, and interviewed and mentored
          new team members. At Achieva Credit Union I&rsquo;ve mentored junior developers through
          reviews, pairing, and presentations, and I wrote the business case that won CTO and
          CISO approval to bring GitHub Copilot Business — with team-level AI guardrails —
          to the organization.
        </p>

        <h2 className="section-heading">Beyond the day job</h2>
        <p>
          I keep building: a production mobile app on the iOS and Android stores, a family
          recipe platform, self-hosted AI automation infrastructure, and a modernized 1997
          video game. Same curiosity, same completion instinct — I like taking things from
          idea to shipped.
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
