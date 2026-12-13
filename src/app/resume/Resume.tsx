import React, { useState } from 'react';

const RESUMES: { label: string; file: string }[] = [
  { label: 'PDF', file: 'Public_SCLewis_Resume.pdf' },
  { label: 'DOCX', file: 'Public_SCLewis_Resume.docx' },
  { label: 'TXT', file: 'Public_SCLewis_Resume.txt' },
];

const BASE = 'https://scottclpersonalwebsite.blob.core.windows.net/publicfiles/';

function Resume() {
  const [error, setError] = useState(false);

  const download = async (file: string) => {
    setError(false);
    try {
      const res = await fetch(BASE + file + '?v=' + Date.now(), { cache: 'no-store' });
      if (!res.ok) throw new Error('Network response was not ok');
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => window.URL.revokeObjectURL(url), 0);
    } catch (e) {
      console.error('Download failed', e);
      setError(true);
    }
  };

  return (
    <div className="resume page">
      <div className="container">
        <span className="eyebrow">Resume</span>
        <h1>Scott Lewis</h1>
        <p className="muted resume-meta">
          <span>Senior Full-Stack Software Developer &amp; Team Lead</span>
          <span>Durham, NC &middot; Remote</span>
          <a href="https://www.linkedin.com/in/sclewis1" target="_blank" rel="noreferrer">linkedin.com/in/sclewis1</a>
          <a href="https://www.scottcl.com">scottcl.com</a>
        </p>

        <div className="resume-actions">
          {RESUMES.map((r) => (
            <button key={r.file} className="btn btn-outline" type="button" onClick={() => download(r.file)}>
              Download {r.label}
            </button>
          ))}
        </div>
        {error && (
          <p role="alert" className="muted">An error occurred while downloading the resume.</p>
        )}

        <section className="resume-section">
          <h2>Summary</h2>
          <p>
            Senior software developer with 10 years building .NET web applications and APIs, primarily
            in the financial industry. Owns customer-facing platforms end to end, from SQL Server and
            APIs to front-end delivery, automated testing, CI/CD, and Azure integrations. Brought
            AI-assisted development to a regulated credit union, from the business case through security
            approval and team guardrails. Former development team lead who mentors developers and helps
            teams adopt Agile Scrum.
          </p>
        </section>

        <section className="resume-section">
          <h2>AI-Assisted Development</h2>
          <ul>
            <li>Authored the business case that won CTO and CISO approval for GitHub Copilot Business at Achieva, covering ROI, security controls, and data flow for a regulated financial institution.</li>
            <li>Established the team&rsquo;s AI guardrails: per-repository AGENTS.md and Copilot instruction files, reusable prompt files, and a security and audit reference.</li>
            <li>Use GitHub Copilot and Claude daily for coding, refactoring, test writing, and documentation, including agent-guided work on a personal mobile app.</li>
            <li>Led the team&rsquo;s AI optimization: restructured project documentation into Markdown in Azure DevOps as shared context, defined the Model Context Protocol (MCP) integration approach, and showed developers how to build and verify code with AI.</li>
            <li>Attended the 2026 Enterprise AI Summit and presented takeaways to the team and executive leadership.</li>
          </ul>
        </section>

        <section className="resume-section">
          <h2>Technical Skills</h2>
          <div className="skill-cats">
            <div className="cat"><strong>Languages and frameworks</strong><span>C#, .NET 10, ASP.NET Core MVC, Entity Framework Core, SQL Server, REST APIs, Angular, TypeScript, JavaScript, HTML, CSS/SCSS</span></div>
            <div className="cat"><strong>Cloud and DevOps</strong><span>Azure Functions, Azure Blob Storage, Azure Key Vault, Azure DevOps Pipelines, IIS, Git with GitFlow, feature flags</span></div>
            <div className="cat"><strong>Testing and quality</strong><span>Selenium WebDriver, Sauce Labs, NUnit, Reqnroll/BDD, Karma, Jasmine, SonarQube, Checkmarx, Postman</span></div>
            <div className="cat"><strong>AI tools</strong><span>GitHub Copilot, Claude, AGENTS.md and Copilot instructions, MCP</span></div>
            <div className="cat"><strong>Also</strong><span>React, Ionic, Capacitor, Firebase, Blazor, Vue, Node.js, NHibernate, ActiveMQ, API Management, Swagger, Splunk, Jenkins, Sugar CRM, Google Analytics, Agile Scrum with Kanban</span></div>
          </div>
        </section>

        <section className="resume-section">
          <h2>Experience</h2>

          <div className="resume-role">
            <div className="resume-role-header">
              <h3>Senior Software Developer &mdash; Achieva Credit Union</h3>
              <span className="dates">Nov 2022 &ndash; Present &middot; Remote</span>
            </div>
            <ul>
              <li>Led technical delivery and modernization of the credit union&rsquo;s public website, refactoring a legacy monolith onto .NET 10, ASP.NET Core MVC, Entity Framework Core, and MS SQL across load-balanced IIS servers, partnering with Marketing on redesigns, promotional pages, A/B testing, and SEO.</li>
              <li>Collaborated closely with a small development team and mentored junior developers using code reviews, pair programming, demos, and presentations.</li>
              <li>Architected the move of website documents and images to Azure Blob Storage through a new API module with local server caching, keeping vendor-referenced links live and removing redeploys for content changes.</li>
              <li>Led a Sauce Labs proof of concept and built automated smoke and regression test suites with Selenium WebDriver, Reqnroll/BDD, and NUnit running in Azure DevOps pipelines.</li>
              <li>Shipped a redesigned Locations page with an interactive map, opt-in geolocation, and filters, adding click and conversion tracking in Google Analytics.</li>
              <li>Led the implementation and adoption of feature flags with GitFlow, plus scheduling middleware so features and content launch on a set date without a deployment.</li>
              <li>Engineered a C# .NET API to automate internal department workflows via SMS, resulting in significant time and cost savings, and built a broadcast relay Marketing used to coordinate event volunteers.</li>
              <li>Took over Sugar CRM and Azure integration work after a teammate&rsquo;s departure while maintaining Keystone core-banking batch scripts.</li>
              <li>Configured IIS and Azure DevOps pipelines and releases for seamless deployment to on-premises servers.</li>
              <li>Worked closely with stakeholders to refine requirements and acceptance criteria and promoted Scrum with Kanban across the organization.</li>
            </ul>
          </div>

          <div className="resume-role">
            <div className="resume-role-header">
              <h3>Senior Software Engineer &mdash; AmTrust Financial Services</h3>
              <span className="dates">Feb 2022 &ndash; Nov 2022 &middot; Remote</span>
            </div>
            <ul>
              <li>Developed front-end website features for agents to create and manage insurance quotes in Angular and C#.</li>
              <li>Developed back-end .NET API solutions connecting to Entity Framework SQL and other C# and VB.NET projects.</li>
              <li>Maintained complex legacy projects with unit tests in C# with NUnit and Angular with Karma and Jasmine.</li>
              <li>Coordinated bug and feature solutions, including SonarQube analysis and API Management, across multiple teams and vendors with Azure DevOps.</li>
              <li>Identified bugs using troubleshooting tools, including Splunk and Postman.</li>
            </ul>
          </div>

          <div className="resume-role">
            <div className="resume-role-header">
              <h3>Senior Application Analyst and Developer &mdash; Great American Insurance Group / MassMutual</h3>
              <span className="dates">Feb 2021 &ndash; Feb 2022 &middot; Cincinnati, OH</span>
            </div>
            <ul>
              <li>Implemented complex ActiveMQ instances for an automated multi-step business process to form insurance policies.</li>
              <li>Developed back-end .NET REST API services as enterprise solutions connecting multiple teams and external vendors.</li>
              <li>Researched, presented, and led team communication to improve efficiency and quality using SonarQube, API Management, and GitFlow processes.</li>
              <li>Triaged and solved critical production support issues using ServiceNow, New Relic, and NLog within business timeframes.</li>
              <li>Deployed code with quality checks through Jenkins, Checkmarx, and Octopus.</li>
            </ul>
          </div>

          <div className="resume-role">
            <div className="resume-role-header">
              <h3>Development Team Lead, Software Developer &mdash; Stretto (formerly CINgroup)</h3>
              <span className="dates">May 2017 &ndash; Feb 2021 &middot; Dayton, OH</span>
            </div>
            <ul>
              <li>Promoted within a two-year timeframe for exceeding goals, showing leadership, and delivering long-term solutions to improve company products.</li>
              <li>Performed Scrum Master responsibilities with daily standups, tracked progress, and reported sprint productivity.</li>
              <li>Led, interviewed, and mentored new team members in an agile-waterfall hybrid environment.</li>
              <li>Developed web applications using a SPA framework in C# ASP.NET MVC, connected to an NHibernate SQL backend via WCF REST services.</li>
              <li>Designed UI pages in TypeScript, Bootstrap, CSS, SASS, JavaScript, and jQuery, and built custom widgets with webpack and LitElement.</li>
              <li>Scoped new features and managed communication across multiple teams to deliver an accurate, quality product on time.</li>
            </ul>
          </div>

          <div className="resume-role">
            <div className="resume-role-header">
              <h3>.NET Developer &mdash; The Ohio State University</h3>
              <span className="dates">Dec 2016 &ndash; May 2017 &middot; Columbus, OH</span>
            </div>
            <ul>
              <li>Built and maintained reusable Node.js microservices delivering data professors use in their tenure dossiers.</li>
              <li>Translated application requirements into SQL, PostgreSQL, and Mongoose procedures and queries.</li>
            </ul>
          </div>

          <div className="resume-role">
            <div className="resume-role-header">
              <h3>Associate Consultant &mdash; nChannel Incorporated</h3>
              <span className="dates">May 2016 &ndash; Dec 2016 &middot; Columbus, OH</span>
            </div>
            <ul>
              <li>Initiated and developed a C# Windows Forms tool to improve team efficiency.</li>
              <li>Implemented customers with customized XML/C# integrations for eCommerce and ERP endpoints.</li>
            </ul>
          </div>
        </section>

        <section className="resume-section">
          <h2>Certifications</h2>
          <ul>
            <li>Microsoft Certified: Azure Fundamentals (2024)</li>
            <li>Professional Scrum Master II, Scrum.org (2022)</li>
            <li>Professional Scrum Developer I, Scrum.org (2022)</li>
            <li>Software Development Lifecycle, University of Montana (Coursera) (2022)</li>
            <li>Cybersecurity for Everyone, University of Maryland (Coursera) (2022)</li>
            <li>Cybersecurity IT Fundamentals Specialization, IBM (Coursera) (2022)</li>
            <li>OPSWAT Associate Certificates (8 total), OPSWAT Academy (2022)</li>
            <li>Strategic Leadership and Management, University of Illinois (Coursera) (2022)</li>
            <li>Corporate Strategy, University of Illinois (Coursera) (2022)</li>
            <li>Google Project Management Certificate (Coursera) (2022)</li>
          </ul>
        </section>

        <section className="resume-section">
          <h2>Education</h2>
          <p>Computer Science Software Development, Columbus State Community College &middot; Dean&rsquo;s List (2013&ndash;2016)</p>
        </section>
      </div>
    </div>
  );
}

export default Resume;
