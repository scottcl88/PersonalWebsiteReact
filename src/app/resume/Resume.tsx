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
      const res = await fetch(BASE + file);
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
        <p className="muted">
          Senior Full-Stack Software Developer &amp; Team Lead &middot; Columbus, OH (Remote)
          &middot; scottcl@outlook.com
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
            Senior full-stack software developer with 10+ years building .NET web applications
            and APIs, primarily in the financial industry. Owns customer-facing platforms end to
            end, from SQL Server and APIs through front-end delivery, automated testing, CI/CD,
            and Azure. Former development team lead who mentors developers, coaches Scrum teams,
            and wins leadership approval with proof-of-concept-first proposals.
          </p>
        </section>

        <section className="resume-section">
          <h2>Technical Skills</h2>
          <div className="skill-cats">
            <div className="cat"><strong>Front-end &amp; Full-Stack</strong><span>Angular, TypeScript, JavaScript, HTML, CSS/SCSS, React, Ionic, Capacitor, Vue, Blazor, Firebase, LitElement/webpack</span></div>
            <div className="cat"><strong>Backend &amp; Languages</strong><span>C#, .NET 10, ASP.NET Core MVC, Entity Framework Core, Node.js</span></div>
            <div className="cat"><strong>Data &amp; APIs</strong><span>SQL Server, PostgreSQL, REST APIs, NHibernate, ActiveMQ, Swagger/OpenAPI</span></div>
            <div className="cat"><strong>Cloud &amp; DevOps</strong><span>Azure (Functions, Blob Storage, Key Vault, API Management), Azure DevOps Pipelines, IIS, Jenkins, Octopus Deploy</span></div>
            <div className="cat"><strong>Testing &amp; Quality</strong><span>Selenium, Sauce Labs, NUnit, Reqnroll (BDD), Karma/Jasmine, SonarQube, Checkmarx</span></div>
            <div className="cat"><strong>Methodologies &amp; Tools</strong><span>Git/GitFlow, GitHub Copilot, Agile Scrum + Kanban, Postman, Splunk, New Relic, Google Analytics, ServiceNow</span></div>
          </div>
        </section>

        <section className="resume-section">
          <h2>Experience</h2>

          <div className="resume-role">
            <div className="resume-role-header">
              <h3>Senior Software Developer &mdash; Achieva Credit Union</h3>
              <span className="dates">Nov 2022 &ndash; Present</span>
            </div>
            <ul>
              <li>Lead technical delivery and modernization of the credit union&rsquo;s public website (~30,000 daily visitors), refactoring a legacy monolith onto .NET 10, ASP.NET Core MVC, Entity Framework Core, and MS SQL across load-balanced IIS servers; partner with Marketing on redesigns, promotional pages, A/B testing, and SEO, shipping weekly releases.</li>
              <li>Architected a new API module with local server caching to move website documents and images to Azure Blob Storage, keeping vendor-referenced links live and eliminating redeploys for content changes.</li>
              <li>Led a Sauce Labs proof of concept and built automated smoke and regression suites (Selenium WebDriver, Reqnroll/BDD, NUnit) running in Azure DevOps pipelines.</li>
              <li>Authored the business case that won CTO and CISO approval for GitHub Copilot Business; established team AI guardrails with per-repository AGENTS.md and Copilot instruction files.</li>
              <li>Led adoption of feature flags (GitFlow) and built scheduling middleware so features and content launch on a set date without a deployment.</li>
              <li>Engineered a C#/.NET SMS automation API that sends ~200 messages daily (previously manual), saving ~2 hours per employee per day on loan processing while improving accuracy and SMS compliance.</li>
              <li>Mentored junior developers via code reviews, pair programming, demos, and presentations; refined requirements and promoted Scrum with Kanban across the organization.</li>
              <li>Took over Sugar CRM and Azure integration work after a teammate&rsquo;s departure while maintaining Keystone core-banking batch scripts.</li>
              <li>Configured IIS and Azure DevOps pipelines/releases for seamless on-premises deployment.</li>
            </ul>
          </div>

          <div className="resume-role">
            <div className="resume-role-header">
              <h3>Senior Software Engineer &mdash; AmTrust Financial Services</h3>
              <span className="dates">Feb 2022 &ndash; Nov 2022</span>
            </div>
            <ul>
              <li>Built front-end features (Angular) and back-end .NET APIs enabling agents to create and manage insurance quotes.</li>
              <li>Maintained complex legacy C# and VB.NET projects with NUnit and Karma/Jasmine test coverage.</li>
              <li>Coordinated bug and feature delivery across multiple teams and vendors using Azure DevOps, SonarQube, and API Management; diagnosed issues with Splunk and Postman.</li>
            </ul>
          </div>

          <div className="resume-role">
            <div className="resume-role-header">
              <h3>Senior Application Analyst &amp; Developer &mdash; Great American Insurance Group / MassMutual</h3>
              <span className="dates">Feb 2021 &ndash; Feb 2022</span>
            </div>
            <ul>
              <li>Implemented complex ActiveMQ instances for an automated multi-step business process that forms insurance policies.</li>
              <li>Developed enterprise .NET REST APIs connecting multiple teams and external vendors.</li>
              <li>Led adoption of SonarQube, API Management, and GitFlow to improve team efficiency and quality.</li>
              <li>Deployed code with quality gates through Jenkins, Checkmarx, and Octopus Deploy.</li>
            </ul>
          </div>

          <div className="resume-role">
            <div className="resume-role-header">
              <h3>Development Team Lead, Software Developer &mdash; Stretto</h3>
              <span className="dates">May 2017 &ndash; Feb 2021</span>
            </div>
            <ul>
              <li>Promoted to team lead within two years for exceeding goals and delivering long-term product improvements.</li>
              <li>Performed Scrum Master duties (daily standups, sprint tracking, productivity reporting) in an agile-waterfall hybrid environment.</li>
              <li>Led, interviewed, and mentored new team members.</li>
              <li>Developed SPAs in C# ASP.NET MVC backed by NHibernate SQL via WCF REST services.</li>
              <li>Built UI with TypeScript, Bootstrap, CSS/SASS, JavaScript, jQuery, and custom webpack/LitElement widgets.</li>
            </ul>
          </div>

          <div className="resume-role">
            <div className="resume-role-header">
              <h3>.NET Developer &mdash; Ohio State University</h3>
              <span className="dates">Dec 2016 &ndash; May 2017</span>
            </div>
            <ul>
              <li>Built reusable Node.js microservices delivering data for professors&rsquo; tenure dossiers.</li>
              <li>Translated application requirements into SQL, PostgreSQL, and Mongoose procedures/queries; maintained code quality and JIRA automation within a small team.</li>
            </ul>
          </div>

          <div className="resume-role">
            <div className="resume-role-header">
              <h3>Associate Consultant &mdash; nChannel Incorporated</h3>
              <span className="dates">May 2016 &ndash; Dec 2016</span>
            </div>
            <ul>
              <li>Developed a C# Windows Forms tool that improved team efficiency.</li>
              <li>Implemented customer eCommerce/ERP integrations via customized XML/C#.</li>
              <li>Resolved technical support cases in Microsoft Dynamics CRM; analyzed SQL to diagnose order-database issues.</li>
            </ul>
          </div>
        </section>

        <section className="resume-section">
          <h2>Selected Projects</h2>
          <ul>
            <li><strong>Shark Tooth Tracker</strong>: production mobile app (iOS/Android) for anglers; Angular 18 + Ionic 8 + Capacitor 7 + Firebase &middot; sharktoothtracker.com</li>
            <li><strong>Recipe Lewis</strong>: full-stack recipe app with sharing/community; Angular + Ionic + Firebase &middot; recipelewis.com</li>
            <li><strong>scottcl.com / Niche Cloud</strong>: personal portfolio + B2B web-dev showcase; Vite/React on AWS Amplify &middot; scottcl.com</li>
            <li><strong>OpenClaw</strong>: self-hosted, local-first AI orchestration and multi-agent automation infrastructure</li>
            <li><strong>TankArena</strong>: modernized a split-screen game from original 1997 source (legacy code modernization)</li>
          </ul>
        </section>

        <section className="resume-section">
          <h2>Certifications</h2>
          <ul>
            <li>Microsoft Certified: Azure Fundamentals (2024)</li>
            <li>Professional Scrum Master II (PSM II), Scrum.org (2022)</li>
            <li>Professional Scrum Developer I (PSD I), Scrum.org (2022)</li>
          </ul>
        </section>

        <section className="resume-section">
          <h2>Education</h2>
          <p>Computer Science / Software Development, Columbus State Community College (2013&ndash;2016)</p>
        </section>
      </div>
    </div>
  );
}

export default Resume;
