export interface CaseStudy {
  id: string;
  title: string;
  tag: string; // role + timeframe eyebrow
  pitch: string; // one-line pitch
  problem: string;
  solution: string;
  outcome: string;
  tech: string[];
  links: { label: string; href: string }[];
}

export interface Cert {
  title: string;
  issuer: string;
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
    id: 'recipe-lewis',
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
  { title: 'Microsoft Azure Developer Associate', issuer: 'Microsoft', href: 'https://learn.microsoft.com/api/credentials/share/en-us/ScottLewis-7553/247849C431B9FFF8?sharingId=C35526628A17196' },
  { title: 'Microsoft Azure Fundamentals', issuer: 'Microsoft', href: 'https://learn.microsoft.com/api/credentials/share/en-us/ScottLewis-7553/F460AE7F7DEEE3E?sharingId=C35526628A17196' },
  { title: 'Professional Scrum Master I', issuer: 'Scrum.org', href: 'https://www.credly.com/badges/8b74256a-8be0-4940-bd79-9b61c2ad1671/public_url' },
  { title: 'Professional Scrum Master II', issuer: 'Scrum.org', href: 'https://www.credly.com/badges/f50b875f-d1b4-45c9-b1e2-d831e26cf6a8/public_url' },
  { title: 'Professional Scrum Developer I', issuer: 'Scrum.org', href: 'https://www.credly.com/badges/cce45617-0798-45e0-b36c-0bf97ad29a7f/public_url' },
  { title: 'Professional Scrum with Kanban I', issuer: 'Scrum.org', href: 'https://www.credly.com/badges/a1b1259f-3b66-4fe4-baba-02090924c482/public_url' },
];

export const otherProjects: OtherProject[] = [
  { title: 'License Plate Mania', oneLine: 'Road-trip plate-spotting game.', tech: 'React' },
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
