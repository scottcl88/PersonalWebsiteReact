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
    headlineMetric: 'iOS and Android app',
    title: 'Shark Tooth Tracker',
    tag: 'Mobile · Personal project',
    pitch: 'A mobile app for tracking the shark teeth you find on a beach, with photos, locations, and cloud sync.',
    problem: 'Record each shark tooth find with a photo and where it was found.',
    solution: 'An Angular, Ionic, and Capacitor app that takes pictures, records location, and saves to Google Firebase.',
    outcome: 'Runs on iOS and Android.',
    tech: ['Angular', 'Ionic', 'Capacitor', 'Firebase', 'TypeScript'],
    links: [
      { label: 'GitHub', href: 'https://github.com/scottcl88/shark-tooth-tracker-app' },
    ],
  },
  {
    id: 'license-plate-mania',
    headlineMetric: '1,000+ monthly active users, ~30 at once',
    title: 'License Plate Mania',
    tag: 'Mobile · Web',
    pitch: 'A simple license plate game to play while you travel, with an SVG map, location recording, and cloud sync. Live at platemania.net.',
    problem: 'A simple license plate game to play while you travel.',
    solution: 'An Angular, Ionic, and Capacitor app with an SVG map, location recording, and Firebase cloud storage.',
    outcome: '1,000+ monthly active users, with about 30 active at any one time.',
    tech: ['Angular', 'Ionic', 'Capacitor', 'Firebase'],
    links: [{ label: 'Live site', href: 'https://www.platemania.net' }],
  },
  {
    id: 'recipe-lewis',
    headlineMetric: 'Live family recipe site',
    title: 'Recipe Lewis',
    tag: 'Web · Family project',
    pitch: 'A family recipe site at recipelewis.com, built as an Ionic and Angular app on Firebase.',
    problem: 'Share family recipes. The first version was a Blazor WebAssembly app, built partly to explore Blazor.',
    solution: 'Rebuilt as an Ionic 8 and Angular progressive web app backed by Firebase (Auth, Firestore, and Storage), with unit, security-rules, and browser tests.',
    outcome: 'Live at recipelewis.com. Merging to the main branch deploys it automatically.',
    tech: ['Angular', 'Ionic', 'Firebase', 'TypeScript'],
    links: [{ label: 'Live site', href: 'https://www.recipelewis.com' }],
  },
  {
    id: 'openclaw',
    headlineMetric: 'Self-hosted, in daily use',
    title: 'OpenClaw',
    tag: 'AI · Self-hosted',
    pitch: 'A self-hosted multi-agent AI system I run for my own projects, with approval gates and independent review.',
    problem: 'Apply what I learned about adopting AI at work to my own projects: specialist agents, approval gates, and independent review.',
    solution: 'I run OpenClaw, a self-hosted multi-agent system, configured mostly with AI’s help from online research and the 2026 Enterprise AI Summit takeaways. Specialist agents handle coordination, writing, research, design, and review.',
    outcome: 'In daily use for my own work, including the redesign of this website.',
    tech: ['OpenClaw', 'Multi-agent orchestration', 'LLM providers', 'Approval workflows'],
    links: [{ label: 'Details on request', href: '/contact' }],
  },
  {
    id: 'scottcl',
    headlineMetric: 'Redesigned with an AI-assisted workflow',
    title: 'scottcl.com',
    tag: 'Web · React · AWS',
    pitch: 'My portfolio, built with React and deployed on AWS Amplify. The latest redesign was done with AI agents under my direction.',
    problem: 'A public home for my work and resume.',
    solution: 'A React, Vite, and TypeScript single-page app with project pages, certifications, a skills table served from Azure Blob Storage, a contact form, and an on-page resume, deployed with AWS Amplify.',
    outcome: 'Live at scottcl.com. The December 2026 redesign used specialist AI agents, independent review of the larger changes, and live verification after each deploy.',
    tech: ['React', 'Vite', 'TypeScript', 'AWS Amplify', 'Azure Blob Storage'],
    links: [
      { label: 'Live site', href: 'https://www.scottcl.com' },
      { label: 'GitHub', href: 'https://github.com/scottcl88/PersonalWebsiteReact' },
    ],
  },
  {
    id: 'tankarena',
    headlineMetric: 'Playable multiplayer prototype',
    title: 'TankArena',
    tag: 'Game · Multiplayer · AI-assisted',
    pitch: 'An original multiplayer tank arena game in Godot and C#, built with AI coding assistance under my direction.',
    problem: 'A lightweight, skill-driven arena game built around jumping, radar, and ricochets, without military realism or grind.',
    solution: 'Solo practice and bot-duel modes across three arenas, plus host and join online matches on a server-authoritative design, with a packaged Windows build. AI assistance helped with the code, documentation, and validation tooling; I direct the roadmap and review it through playtests.',
    outcome: 'A private prototype that I have playtested and accepted at prototype quality. It is not publicly released.',
    tech: ['Godot 4', 'C#', '.NET 10'],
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
  { title: 'Surf-N-Eat', oneLine: 'A free, published app that uses your history, preferences, and ratings to find the best place to eat, including for groups.', tech: 'Angular, Ionic' },
  { title: 'Benji World', oneLine: 'A personal Blazor app for my dog Benji’s health records, photos, and memories.', tech: '.NET 8, Blazor' },
  { title: 'MMM-DynamicWeather', oneLine: 'A configurable MagicMirror module that shows animations for the current weather and custom event effects.', tech: 'JavaScript' },
  { title: 'Google Play Games plugin', oneLine: 'An Android Capacitor plugin for Play Games authentication and saved games.', tech: 'Java, Capacitor' },
  { title: 'File Indexer Service', oneLine: 'A .NET Worker Service that indexes file details from a directory into MongoDB.', tech: '.NET 6, MongoDB' },
  { title: 'File Searcher', oneLine: 'An ASP.NET MVC site to search and edit the files indexed by File Indexer Service.', tech: '.NET 6, MongoDB' },
  { title: 'Secure Lewis', oneLine: 'A website documenting common cybersecurity knowledge and tips, made for family use.', tech: 'Vue' },
  { title: 'TP-Link Control', oneLine: 'A Node program that changes Kasa smart lights and plays music when a football team scores.', tech: 'Node.js' },
  { title: 'Email Sub Manager', oneLine: 'A simple PHP app for viewing and managing emails, intended for managing subscriptions.', tech: 'PHP' },
  { title: 'Wordle Hinter', oneLine: 'A command-line Python tool that lists the words still possible in Wordle and offers synonym hints.', tech: 'Python' },
  { title: 'Word Search', oneLine: 'A small Java desktop word search game.', tech: 'Java' },
  { title: 'Asteroid Collector', oneLine: 'A simple 2D Java game from when I was learning to program.', tech: 'Java' },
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
  { name: 'Also', skills: ['React', 'Ionic', 'Capacitor', 'Firebase', 'Blazor', 'Vue', 'Node.js', 'NHibernate', 'ActiveMQ', 'API Management', 'Swagger', 'Splunk', 'Jenkins', 'Sugar CRM', 'Google Analytics', 'Agile Scrum with Kanban'] },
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
