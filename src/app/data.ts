export interface CaseStudy {
  id: string;
  title: string;
  tag: string; // role + timeframe eyebrow
  pitch: string; // one-line pitch
  headlineMetric?: string; // short, verifiable proof point shown on the compact card
  problem: string;
  solution: string;
  outcome: string;
  tech: string[];
  links: { label: string; href: string }[];
}

export interface Cert {
  title: string;
  issuer: string;
  group: 'Cloud' | 'Agile' | 'Security' | 'Leadership & process';
  href?: string;
}

export interface OtherProject {
  title: string;
  oneLine: string;
  tech: string;
}

export const caseStudies: CaseStudy[] = [
  {
    id: 'shark-tooth-tracker',
    headlineMetric: 'Published on iOS and Android',
    title: 'Shark Tooth Tracker',
    tag: 'Mobile · Full-Stack · Published',
    pitch: 'A production mobile app for beachcombers and anglers to photograph, geo-tag, and catalog shark-tooth finds — live on iOS and Android.',
    problem: 'Hobbyists tracking beach finds had no purpose-built tool to capture photos, location, and collection history in one place.',
    solution: 'Built and shipped a cross-platform mobile app with camera capture, location recording, and Firebase cloud storage, published through both app stores.',
    outcome: 'A live production consumer app, maintained through multiple major framework upgrades — demonstrating full product ownership across mobile UI, cloud data, and store release cycles.',
    tech: ['Angular 18', 'Ionic 8', 'Capacitor 7', 'Firebase', 'TypeScript'],
    links: [
      { label: 'Live site', href: 'https://www.sharktoothtracker.com' },
      { label: 'GitHub', href: 'https://github.com/scottcl88/shark-tooth-tracker-app' },
    ],
  },
  {
    id: 'license-plate-mania',
    headlineMetric: '1,000+ monthly active users, ~30 at once',
    title: 'License Plate Mania',
    tag: 'Mobile · Published',
    pitch: 'A cross-platform mobile game for spotting license plates on road trips — live at platemania.net with 1,000+ monthly active users.',
    problem: 'Road-trippers playing the classic license-plate game had no easy way to track which plates they had spotted across states.',
    solution: 'Built an Angular + Ionic + Capacitor app with an SVG map, location recording, and Firebase cloud sync, published to the app stores.',
    outcome: '1,000+ monthly active users and ~30 concurrent at a time — a published consumer app with real, sustained usage.',
    tech: ['Angular', 'Ionic', 'Capacitor', 'Firebase'],
    links: [{ label: 'Live site', href: 'https://www.platemania.net' }],
  },
  {
    id: 'recipe-lewis',
    headlineMetric: 'Live full-stack product with a framework rebuild',
    title: 'Recipe Lewis',
    tag: 'Full-Stack · Product · Live',
    pitch: 'A full-stack recipe platform with sharing and community features, live at recipelewis.com.',
    problem: 'Family recipes were scattered and hard to share; an earlier Blazor/WebAssembly version needed a more capable, mobile-friendly rebuild.',
    solution: 'Rebuilt the app as a modern Angular + Ionic front end backed by Firebase, adding recipe sharing and community features.',
    outcome: 'A live, in-use full-stack product demonstrating independent architecture decisions across front end, backend services, and hosting — plus a real framework migration.',
    tech: ['Angular', 'Ionic', 'Firebase', 'TypeScript'],
    links: [
      { label: 'Live site', href: 'https://www.recipelewis.com' },
      { label: 'GitHub', href: 'https://github.com/scottcl88/RecipeLewis-Web' },
    ],
  },
  {
    id: 'scottcl',
    headlineMetric: 'Designed, built, deployed, and operated solo',
    title: 'scottcl.com / Niche Cloud',
    tag: 'Web · React · AWS',
    pitch: 'Personal portfolio and B2B web-development showcase — a React site I designed, built, and operate, deployed on AWS Amplify.',
    problem: 'Needed a professional web presence and a proving ground for client-facing web-dev work.',
    solution: 'Built a React/Vite single-page app with project case studies, a certifications showcase, a skills table served from Azure Blob Storage, a contact form, and an on-page resume — all deployed via AWS Amplify.',
    outcome: 'Live at scottcl.com as the public portfolio — demonstrates React + TypeScript fundamentals, third-party integration, and independent hosting and ops.',
    tech: ['React', 'Vite', 'TypeScript', 'AWS Amplify', 'Azure'],
    links: [
      { label: 'Live site', href: 'https://www.scottcl.com' },
      { label: 'GitHub', href: 'https://github.com/scottcl88/PersonalWebsiteReact' },
    ],
  },
  {
    id: 'openclaw',
    headlineMetric: 'Self-hosted, in daily use',
    title: 'OpenClaw',
    tag: 'AI Infrastructure · Self-Hosted',
    pitch: 'Self-hosted, local-first AI orchestration for multi-agent automation — infrastructure I run and build on daily.',
    problem: 'Off-the-shelf AI assistants are cloud-bound, opaque, and don\u2019t coordinate multi-step work across tools, models, and channels.',
    solution: 'Operate and extend a local-first AI agent gateway orchestrating multiple specialized agents with tool integrations, scheduled automation, and human-approval workflows.',
    outcome: 'Production personal AI infrastructure running 24/7 on self-owned hardware — hands-on applied AI work: agent orchestration, model routing, tool-use design, and operational discipline.',
    tech: ['Multi-Agent Orchestration', 'LLM Providers', 'Tool Integration', 'Automation'],
    links: [{ label: 'Details on request', href: '/contact' }],
  },
  {
    id: 'tankarena',
    headlineMetric: '1997 source code running on a modern engine',
    title: 'TankArena',
    tag: 'Legacy Modernization · Game',
    pitch: 'Modernized a split-screen game from its original 1997 source code — legacy modernization as a personal project, not just a day-job task.',
    problem: '1997-era game source depended on long-obsolete tooling and libraries, and didn\u2019t build or run on modern systems.',
    solution: 'Ported the legacy codebase to current toolchains, resolving decades of bit-rotted dependencies, and rebuilt it as a playable arena game.',
    outcome: 'A working modernized game from ~30-year-old source — the same skill set used professionally refactoring a legacy monolith onto .NET 10: reading unfamiliar legacy code, replacing obsolete dependencies, and shipping something that works.',
    tech: ['Godot 4', 'C#', '.NET'],
    links: [{ label: 'Details on request', href: '/contact' }],
  },
];

export const certs: Cert[] = [
  { title: 'Microsoft Certified: Azure Fundamentals', group: 'Cloud', issuer: 'Microsoft · 2024', href: 'https://learn.microsoft.com/api/credentials/share/en-us/ScottLewis-7553/F460AE7F7DEEE3E?sharingId=C35526628A17196' },
  { title: 'Professional Scrum Master II', group: 'Agile', issuer: 'Scrum.org · 2022', href: 'https://www.credly.com/badges/f50b875f-d1b4-45c9-b1e2-d831e26cf6a8/public_url' },
  { title: 'Professional Scrum Developer I', group: 'Agile', issuer: 'Scrum.org · 2022', href: 'https://www.credly.com/badges/cce45617-0798-45e0-b36c-0bf97ad29a7f/public_url' },
  { title: 'Software Development Lifecycle', group: 'Leadership & process', issuer: 'University of Montana (Coursera) · 2022', href: 'https://www.coursera.org/account/accomplishments/specialization/JXJBFXDFKVWM' },
  { title: 'Cybersecurity for Everyone', group: 'Security', issuer: 'University of Maryland (Coursera) · 2022', href: 'https://www.coursera.org/account/accomplishments/verify/6Q4JMSH3B5TR' },
  { title: 'Cybersecurity IT Fundamentals Specialization', group: 'Security', issuer: 'IBM (Coursera) · 2022', href: 'https://www.credly.com/badges/a355d374-aa24-4ee8-8313-8f9805520381/public_url' },
  { title: 'OPSWAT Associate Certificates (8 total)', group: 'Security', issuer: 'OPSWAT Academy · 2022' },
  { title: 'Strategic Leadership and Management', group: 'Leadership & process', issuer: 'University of Illinois (Coursera) · 2022', href: 'https://coursera.org/verify/specialization/EM3ETRZCCXYM' },
  { title: 'Corporate Strategy', group: 'Leadership & process', issuer: 'University of Illinois (Coursera) · 2022', href: 'https://www.coursera.org/account/accomplishments/certificate/X8VFNFEB7W67' },
  { title: 'Google Project Management Certificate', group: 'Leadership & process', issuer: 'Coursera · 2022', href: 'https://www.credly.com/badges/178cfced-8e09-4f47-8a75-2b0f35bc5bff/public_url' },
];

export const otherProjects: OtherProject[] = [
  { title: 'Surf-N-Eat', oneLine: 'Location-based dining finder.', tech: 'Web' },
  { title: 'MMM-DynamicWeather', oneLine: 'Weather module for MagicMirror.', tech: 'Node.js' },
  { title: 'Benji World', oneLine: 'Interactive children\u2019s project.', tech: 'Web' },
  { title: 'Capacitor Plugin', oneLine: 'Native plugin for a Capacitor app.', tech: 'Capacitor' },
  { title: 'File Indexer Service', oneLine: 'Indexed file-search backend service.', tech: '.NET' },
  { title: 'File Searcher', oneLine: 'Search UI over indexed files.', tech: 'ASP.NET MVC' },
  { title: 'Secure Lewis', oneLine: 'Security-focused personal tooling.', tech: 'Vue' },
  { title: 'TP-Link Control', oneLine: 'Smart-plug control utility.', tech: 'Node.js' },
  { title: 'Email Sub Manager', oneLine: 'Subscription management tool.', tech: 'PHP' },
  { title: 'Wordle Hinter', oneLine: 'Wordle assistant utility.', tech: 'Python' },
  { title: 'Java Word Search', oneLine: 'Word-search puzzle solver.', tech: 'Java' },
  { title: 'Asteroid Collector', oneLine: '2D arcade game.', tech: 'Java' },
];

// Display order for the Work page: strongest proof first.
const workOrder = ['license-plate-mania', 'shark-tooth-tracker', 'openclaw', 'recipe-lewis', 'scottcl', 'tankarena'];
export const orderedCaseStudies: CaseStudy[] = workOrder
  .map((id) => caseStudies.find((c) => c.id === id))
  .filter((c): c is CaseStudy => Boolean(c));

export const certGroups: Cert['group'][] = ['Cloud', 'Agile', 'Security', 'Leadership & process'];

// Quick-scan skills, mirrored from the final resume.
export const skillGroups: { name: string; skills: string[] }[] = [
  { name: 'Languages & frameworks', skills: ['C#', '.NET 10', 'ASP.NET Core MVC', 'Entity Framework Core', 'SQL Server', 'REST APIs', 'Angular', 'TypeScript', 'JavaScript', 'HTML', 'CSS/SCSS'] },
  { name: 'Cloud & DevOps', skills: ['Azure Functions', 'Azure Blob Storage', 'Azure Key Vault', 'Azure DevOps Pipelines', 'IIS', 'Git with GitFlow', 'Feature flags'] },
  { name: 'Testing & quality', skills: ['Selenium WebDriver', 'Sauce Labs', 'NUnit', 'Reqnroll/BDD', 'Karma', 'Jasmine', 'SonarQube', 'Checkmarx', 'Postman'] },
  { name: 'AI tools', skills: ['GitHub Copilot', 'Claude', 'AGENTS.md & Copilot instructions', 'MCP'] },
  { name: 'Also', skills: ['React', 'Ionic', 'Capacitor', 'Firebase', 'Blazor', 'Vue', 'Node JS', 'NHibernate', 'ActiveMQ', 'API Management', 'Swagger', 'Splunk', 'Jenkins', 'Sugar CRM', 'Google Analytics', 'Agile Scrum with Kanban'] },
];

export interface WorkItem {
  title: string;
  tags: string[];
  summary: string;
  tech: string[];
  href?: string;
}

// Achieva Credit Union projects, summarized from the final resume. No company code is public.
export const professionalWork: WorkItem[] = [
  {
    title: 'Public website modernization',
    tags: ['Achieva Credit Union', 'Led'],
    summary: 'Led technical delivery and modernization of the credit union\u2019s public website, moving a legacy monolith to .NET 10, ASP.NET Core MVC, Entity Framework Core, and MS SQL on load-balanced IIS servers. Partnered with Marketing on redesigns, promotional pages, A/B testing, and SEO.',
    tech: ['.NET 10', 'ASP.NET Core MVC', 'Entity Framework Core', 'SQL Server', 'IIS'],
  },
  {
    title: 'Documents and images to Azure Blob Storage',
    tags: ['Achieva Credit Union', 'Architected'],
    summary: 'Architected the move through a new API module with local server caching, keeping vendor-referenced links live and removing redeploys for content changes.',
    tech: ['Azure Blob Storage', '.NET', 'API design'],
  },
  {
    title: 'Automated testing with Sauce Labs',
    tags: ['Achieva Credit Union', 'Led'],
    summary: 'Led a Sauce Labs proof of concept and built smoke and regression test suites that run in Azure DevOps pipelines.',
    tech: ['Selenium WebDriver', 'Reqnroll/BDD', 'NUnit', 'Azure DevOps'],
  },
  {
    title: 'Locations page',
    tags: ['Achieva Credit Union', 'Shipped'],
    summary: 'Shipped a redesigned Locations page with an interactive map, opt-in geolocation, and filters, with click and conversion tracking in Google Analytics.',
    tech: ['Interactive map', 'Geolocation', 'Google Analytics'],
  },
  {
    title: 'Feature flags and scheduled launches',
    tags: ['Achieva Credit Union', 'Led'],
    summary: 'Led the adoption of feature flags with GitFlow, plus scheduling middleware so features and content launch on a set date without a deployment.',
    tech: ['Feature flags', 'GitFlow', '.NET middleware'],
  },
  {
    title: 'SMS workflow automation',
    tags: ['Achieva Credit Union', 'Engineered'],
    summary: 'Engineered a C# .NET API that automates internal department workflows via SMS, with significant time and cost savings, and built a broadcast relay Marketing used to coordinate event volunteers.',
    tech: ['C#', '.NET', 'SMS'],
  },
  {
    title: 'GitHub Copilot Business adoption',
    tags: ['Achieva Credit Union', 'Authored'],
    summary: 'Authored the business case that won CTO and CISO approval, and established the team\u2019s AI guardrails.',
    tech: ['GitHub Copilot', 'AGENTS.md', 'MCP'],
    href: '/ai',
  },
];
