import React from 'react';
import { Link } from 'react-router-dom';

const foundation: { title: string; body: string }[] = [
  {
    title: 'Ten years of engineering, before AI',
    body: '.NET, Angular, and Azure \u2014 shipping from SQL Server to browser. I learned to build, debug, and reason about systems long before AI was in the picture.',
  },
  {
    title: 'I understand the code',
    body: 'The architecture, the data model, the failure modes. Because I know how the system works, I can judge what AI produces \u2014 where it is right, where it is subtly wrong, and where it is dangerous.',
  },
  {
    title: 'Judgment is the moat',
    body: 'AI can write code, but it cannot tell you the code is wrong. That judgment comes from experience. It is the difference between using AI and relying on it.',
  },
];

const modes: { tag: string; title: string; body: string }[] = [
  {
    tag: 'Build',
    title: 'The part everyone talks about',
    body: 'AI writes the first draft: scaffolding, boilerplate, and the well-trodden 80% of a feature. It makes me faster, not fundamentally different.',
  },
  {
    tag: 'Challenge',
    title: 'The part I value most',
    body: 'I ask AI to review code I have written \u2014 and code the team is shipping \u2014 for security flaws, best-practice drift, and edge cases. I challenge myself the same way: questioning my own assumptions and looking for what I missed.',
  },
  {
    tag: 'Verify',
    title: 'Nothing ships on the model\u2019s word',
    body: 'Tests, a passing build, and an independent review before anything merges. Finished means evidence, not an agent saying \u201cdone.\u201d',
  },
];

const review: { title: string; body: string }[] = [
  {
    title: 'Security',
    body: 'I run AI against code before it reaches human review \u2014 looking for injection points, misconfigured secrets, and unsafe defaults.',
  },
  {
    title: 'Best practices',
    body: 'AI catches the drift: the pattern that does not match the codebase, the dependency that is no longer the right choice, the SonarQube rule the first pass would violate.',
  },
  {
    title: 'Edge cases',
    body: 'The inputs and states I did not think of \u2014 empty data, slow networks, a user who does the unexpected. AI is good at enumerating what could go wrong.',
  },
];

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
        <h1>AI at scale, with engineering judgment</h1>
        <p className="lead">
          Across the industry, AI is being pitched as a way to let people build faster and become
          &ldquo;power users&rdquo; &mdash; the model writes, you ship. My edge is different. I spent ten years
          building .NET applications from SQL Server to browser, so I understand the code and the
          architecture well enough to judge what AI produces. That experience is what lets me use AI
          at scale &mdash; to challenge its output, and to challenge my own assumptions, not just prompt it.
        </p>
        <div className="hero-ctas">
          <Link className="btn btn-primary" to="/contact">Get in touch</Link>
          <Link className="btn btn-outline" to="/resume">Resume</Link>
        </div>
      </section>

      <section className="container section" id="ai-engineering-first">
        <h2 className="section-heading">Engineering first</h2>
        <p>
          What lets me use AI at scale is not the AI &mdash; it is the years of engineering that came
          before it.
        </p>
        <div className="principles">
          {foundation.map((f) => (
            <div className="principle" key={f.title}>
              <h3>{f.title}</h3>
              <p>{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container section" id="ai-rollout">
        <h2 className="section-heading">AI at scale at Achieva Credit Union</h2>
        <p>
          At a regulated financial institution, I made the case for GitHub Copilot Business, helped
          it through security due diligence, and set up the guardrails the team still works under.
        </p>
        <div className="proof-grid">
          <article className="proof-card">
            <span className="proof-tag">The concern</span>
            <h3>Security versus benefit</h3>
            <p>Leadership&rsquo;s concern was security with GitHub, weighed against the benefits.</p>
          </article>
          <article className="proof-card">
            <span className="proof-tag">What I did</span>
            <h3>Research, a one-pager, and due diligence</h3>
            <p>I researched it and wrote documentation covering ROI, security controls, and data flow. I presented a one-pager, answered questions, and helped complete the due diligence. The CTO and CISO approved it.</p>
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
          The guardrails are what make it safe for the team to use AI at scale &mdash; the same
          discipline I apply to my own work. We also use it to modernize code with current best
          practices and security.
        </p>
      </section>

      <section className="container section" id="ai-how-i-use">
        <h2 className="section-heading">How I use AI</h2>
        <div className="proof-grid">
          {modes.map((m) => (
            <article className="proof-card" key={m.title}>
              <span className="proof-tag">{m.tag}</span>
              <h3>{m.title}</h3>
              <p>{m.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="container section" id="ai-code-reviewer">
        <h2 className="section-heading">Challenging the work</h2>
        <p>
          The part most people skip is the part I lean on. Here is what &ldquo;challenge&rdquo; looks like
          in practice.
        </p>
        <div className="principles">
          {review.map((r) => (
            <div className="principle" key={r.title}>
              <h3>{r.title}</h3>
              <p>{r.body}</p>
            </div>
          ))}
        </div>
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
          I run OpenClaw, a self-hosted multi-agent system, for my own projects. Specialist agents
          handle coordination, writing, research, design, and review, with model routing across
          providers &mdash; and I review and approve what it does.
        </p>
        <p>
          The review step is where it earns its keep. Rebuilding this website ran through that
          workflow, and it caught real mistakes in AI-written drafts: one said I spoke at the AI
          Summit when I attended, and another named the wrong Copilot product.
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
          I am happy to talk about the approval, the guardrails, and the day-to-day practice of
          using AI at scale &mdash; to review and challenge the work, not just write it.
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
