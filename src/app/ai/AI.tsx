import React from 'react';
import { Link } from 'react-router-dom';

interface Proof {
  title: string;
  tag: string;
  body: string;
}

const proofs: Proof[] = [
  {
    title: 'GitHub Copilot Business rollout',
    tag: 'Business case and security approval',
    body: 'Authored the business case that won CTO and CISO approval at Achieva Credit Union, covering ROI, security controls, and data flow for a regulated financial institution.',
  },
  {
    title: 'Team guardrails',
    tag: 'Standards',
    body: 'Established per-repository AGENTS.md and Copilot instruction files, reusable prompt files, and a security and audit reference.',
  },
  {
    title: 'Shared context and MCP',
    tag: 'Enablement',
    body: 'Restructured project documentation into Markdown in Azure DevOps as shared context, defined the Model Context Protocol (MCP) integration approach, and showed developers how to build and verify code with AI.',
  },
  {
    title: 'Daily agent-guided development',
    tag: 'Hands-on',
    body: 'GitHub Copilot and Claude every day for coding, refactoring, test writing, and documentation, including agent-guided work on a personal mobile app.',
  },
  {
    title: 'Multi-agent orchestration',
    tag: 'Architecture',
    body: 'I run a self-hosted multi-agent system (OpenClaw): specialist agents for coordination, writing, research, design, review, and security, with model routing across providers, approval workflows, and scheduled automation.',
  },
  {
    title: '2026 Enterprise AI Summit',
    tag: 'Leadership',
    body: 'Attended the summit and presented the takeaways to the team and executive leadership.',
  },
];

const principles: { title: string; body: string }[] = [
  { title: 'Human approval gates', body: 'Consequential actions such as sending, publishing, deleting, and spending wait for an explicit human decision.' },
  { title: 'Evidence before claims', body: '"Done" means test output, a passing build, or a live check, not an agent saying so.' },
  { title: 'Independent review', body: 'A separate reviewer checks the final diff against the acceptance criteria before anything merges.' },
  { title: 'Least privilege', body: 'Each agent gets only the tools and access its task needs, and nothing more.' },
  { title: 'Shared context', body: 'Project knowledge lives in versioned Markdown (AGENTS.md and instruction files) so every agent and every teammate works from the same source of truth.' },
  { title: 'Verify, do not trust', body: 'AI output is treated like any other contribution: built, tested, and reviewed before it ships.' },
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
        <h1>AI-assisted engineering, with guardrails</h1>
        <p className="lead">
          I brought GitHub Copilot to a regulated credit union, from the business case through
          security approval to team guardrails. I also run my own multi-agent system with approval
          gates and independent review, so I know what it takes to make AI useful and trustworthy.
        </p>
        <div className="hero-ctas">
          <Link className="btn btn-primary" to="/contact">Get in touch</Link>
          <Link className="btn btn-outline" to="/resume">Resume</Link>
        </div>
      </section>

      <section className="container section" id="ai-experience">
        <h2 className="section-heading">What I have done</h2>
        <div className="proof-grid">
          {proofs.map((p) => (
            <article className="proof-card" key={p.title}>
              <span className="proof-tag">{p.tag}</span>
              <h3>{p.title}</h3>
              <p>{p.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="container section" id="ai-workflow">
        <h2 className="section-heading">How I orchestrate AI work</h2>
        <p className="muted">The workflow I use for my own projects, including this website.</p>
        <ol className="flow">
          {workflow.map((w, i) => (
            <li key={w.step}>
              <span className="flow-num" aria-hidden="true">{i + 1}</span>
              <strong>{w.step}</strong>
              <span className="flow-caption">{w.caption}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="container section" id="ai-principles">
        <h2 className="section-heading">How I architect with AI</h2>
        <div className="principles">
          {principles.map((p) => (
            <div className="principle" key={p.title}>
              <h3>{p.title}</h3>
              <p>{p.body}</p>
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
        <h2 className="section-heading">Bringing AI into your team?</h2>
        <p>
          I can help with the parts that decide whether it works: the business case, the security
          story, the guardrails, and day-to-day developer practice.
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
