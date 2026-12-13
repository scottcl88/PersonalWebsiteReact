import React from 'react';
import { Link } from 'react-router-dom';

const lessons: { title: string; body: string }[] = [
  {
    title: 'Context is the hard part',
    body: 'What surprised me most was the setup needed to keep the AI\u2019s context current, because the results depend on it. I restructured project documentation into Markdown in Azure DevOps as shared context and defined the Model Context Protocol (MCP) approach.',
  },
  {
    title: 'AI over-complicates',
    body: 'It can turn a simple change into a complicated one, and it can write code that fails static analysis rules such as SonarQube. That is why I show developers how to build and verify code with AI, not just generate it.',
  },
  {
    title: 'Plan review from day one',
    body: 'My advice to a team lead adopting AI: think carefully and intentionally about reviews and validation from the beginning, and plan how the AI will get updated context.',
  },
];

const summit = ['Buy vs. build', 'Focus on the what over the how', 'Monitor cost and ROI'];

const rules: { title: string; body: string }[] = [
  { title: 'Approval gates', body: 'Consequential actions such as sending, publishing, deleting, and spending wait for my approval.' },
  { title: 'Evidence before \u201cdone\u201d', body: 'Finished means test output, a passing build, or a live check, not an agent saying so.' },
  { title: 'Independent review', body: 'A separate reviewer checks the final diff against the acceptance criteria before anything merges.' },
];

const workflow: { step: string; caption: string }[] = [
  { step: 'Request', caption: 'I define the outcome, constraints, and acceptance criteria.' },
  { step: 'Coordinator', caption: 'Breaks the work down and picks the right specialists.' },
  { step: 'Specialists', caption: 'Research, writing, design, and code, each with scoped access.' },
  { step: 'Review gate', caption: 'An independent reviewer checks the result against the criteria.' },
  { step: 'Merge and deploy', caption: 'Only after the gates pass, and approvals where required.' },
  { step: 'Verify', caption: 'Tests, build, and a live check confirm it worked.' },
];

const tools = [
  'GitHub Copilot',
  'Claude',
  'ChatGPT',
  'OpenClaw',
  'Model Context Protocol (MCP)',
  'AGENTS.md and Copilot instruction files',
  'Azure DevOps',
];

function AI() {
  return (
    <div className="ai page">
      <section className="container ai-hero">
        <span className="eyebrow">AI</span>
        <h1>Getting AI approved, adopted, and trusted</h1>
        <p className="lead">
          At Achieva Credit Union, a regulated financial institution, I made the case for GitHub
          Copilot Business, helped it through security due diligence, and set up the guardrails
          the team works under. Here is what I did, what surprised me, and where AI still needs
          a human.
        </p>
        <div className="hero-ctas">
          <Link className="btn btn-primary" to="/contact">Get in touch</Link>
          <Link className="btn btn-outline" to="/resume">Resume</Link>
        </div>
      </section>

      <section className="container section" id="ai-rollout">
        <h2 className="section-heading">Getting Copilot approved</h2>
        <div className="proof-grid">
          <article className="proof-card">
            <span className="proof-tag">The concern</span>
            <h3>Security versus benefit</h3>
            <p>Leadership&rsquo;s concern was security with GitHub, weighed against the benefits.</p>
          </article>
          <article className="proof-card">
            <span className="proof-tag">What I did</span>
            <h3>Research, a one-pager, and due diligence</h3>
            <p>I researched it and wrote comprehensive documentation covering ROI, security controls, and data flow. I presented a one-pager, answered questions, and helped complete the due diligence. The CTO and CISO approved it.</p>
          </article>
          <article className="proof-card">
            <span className="proof-tag">The guardrails</span>
            <h3>Standards the team follows</h3>
            <p>Per-repository AGENTS.md and Copilot instruction files, reusable prompt files, and a security and audit reference.</p>
          </article>
        </div>
        <dl className="stats">
          <div className="stat">
            <dt>Developers using it regularly</dt>
            <dd>3</dd>
          </div>
          <div className="stat">
            <dt>More stories completed per sprint</dt>
            <dd>5+</dd>
          </div>
        </dl>
        <p className="muted">
          We also use it to modernize code with current best practices and security.
        </p>
      </section>

      <section className="container section" id="ai-lessons">
        <h2 className="section-heading">What I learned</h2>
        <div className="principles">
          {lessons.map((l) => (
            <div className="principle" key={l.title}>
              <h3>{l.title}</h3>
              <p>{l.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container section" id="ai-summit">
        <h2 className="section-heading">2026 Enterprise AI Summit</h2>
        <p>
          I attended and presented three takeaways to the team and executive leadership.
        </p>
        <ul className="takeaways">
          {summit.map((t, i) => (
            <li key={t}>
              <span className="flow-num" aria-hidden="true">{i + 1}</span>
              <strong>{t}</strong>
            </li>
          ))}
        </ul>
      </section>

      <section className="container section" id="ai-openclaw">
        <h2 className="section-heading">My own setup</h2>
        <p>
          I run OpenClaw, a self-hosted multi-agent system, for my own projects. I set it up mostly
          with AI&rsquo;s help, guided by online research and the considerations from the AI Summit,
          and I review and approve what it does. Specialist agents handle coordination, writing,
          research, design, and review, with model routing across providers.
        </p>
        <p>
          Rebuilding this website ran through that workflow. The review step caught real mistakes
          in AI-written drafts: one said I spoke at the AI Summit when I attended, and another
          named the wrong Copilot product.
        </p>
        <h3 className="subhead">The workflow</h3>
        <ol className="flow">
          {workflow.map((w, i) => (
            <li key={w.step}>
              <span className="flow-num" aria-hidden="true">{i + 1}</span>
              <strong>{w.step}</strong>
              <span className="flow-caption">{w.caption}</span>
            </li>
          ))}
        </ol>
        <h3 className="subhead">The rules I set</h3>
        <div className="principles">
          {rules.map((r) => (
            <div className="principle" key={r.title}>
              <h3>{r.title}</h3>
              <p>{r.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container section" id="ai-tools">
        <h2 className="section-heading">Tools</h2>
        <ul className="chip-list">
          {tools.map((t) => (
            <li className="chip" key={t}>{t}</li>
          ))}
        </ul>
      </section>

      <section className="container section ai-cta">
        <h2 className="section-heading">Deciding how your team adopts AI?</h2>
        <p>
          I am happy to talk about the approval, the guardrails, and the day-to-day practice.
        </p>
        <div className="hero-ctas">
          <Link className="btn btn-primary" to="/contact">Contact me</Link>
          <a className="btn btn-ghost" href="https://www.linkedin.com/in/sclewis1" target="_blank" rel="noreferrer">LinkedIn</a>
        </div>
      </section>
    </div>
  );
}

export default AI;
