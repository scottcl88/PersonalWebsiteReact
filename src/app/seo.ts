import { useEffect, useRef } from 'react';
import { Location } from 'react-router-dom';

export const SITE_URL = 'https://www.scottcl.com';
export const DEFAULT_TITLE = 'Scott Lewis | Senior Full-Stack Software Developer';
const TITLE_SUFFIX = ' | Scott Lewis';
const HOME_DESCRIPTION = 'Scott Lewis is a senior full-stack developer and team lead with 10 years building .NET web apps and APIs, plus Angular, Azure, and AI-assisted development.';

export type PageMetadata = {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  imageAlt?: string;
  imageWidth?: number;
  imageHeight?: number;
  noindex?: boolean;
};

const PREVIEW = { imageWidth: 1200, imageHeight: 630 };

export const INDEXED_ROUTES = ['/portfolio', '/ai', '/resume', '/about', '/contact', '/schedule'];

export function getPageMetadata(pathname: string): PageMetadata {
  const normalizedPath = pathname.replace(/\/+$/, '') || '/';
  switch (normalizedPath) {
    case '/portfolio':
      return {
        title: 'Portfolio: Projects, Skills & Certifications',
        description: 'Scott Lewis’s projects: Achieva Credit Union web platform work, License Plate Mania (1,000+ monthly users), OpenClaw, TankArena, skills, and certifications.',
        keywords: 'Scott Lewis portfolio, .NET projects, Angular projects, AI projects, software developer portfolio, certifications',
        image: '/og/portfolio.png',
        imageAlt: 'Scott Lewis portfolio: projects, skills, and certifications',
        ...PREVIEW,
      };
    case '/resume':
      return {
        title: 'Resume: Senior Full-Stack Developer & Team Lead',
        description: 'Resume of Scott Lewis: 10 years building .NET web applications and APIs, Azure integrations, CI/CD, and AI-assisted development. Former development team lead.',
        keywords: 'Scott Lewis resume, senior full-stack developer resume, .NET developer resume, Azure, team lead',
        image: '/og/resume.png',
        imageAlt: 'Scott Lewis resume: senior full-stack software developer and team lead',
        ...PREVIEW,
      };
    case '/about':
      return {
        title: 'About: Full-Stack Developer & Team Lead',
        description: 'About Scott Lewis, a senior full-stack developer and team lead in Durham, NC (remote): background, leadership experience, AI work, and quick facts.',
        keywords: 'About Scott Lewis, senior full-stack developer, team lead, Durham NC, remote software developer',
        image: '/og/about.png',
        imageAlt: 'About Scott Lewis, senior full-stack software developer and team lead',
        ...PREVIEW,
      };
    case '/ai':
      return {
        title: 'AI at Scale with Engineering Judgment',
        description: 'Scott Lewis pairs ten years of .NET and Azure engineering with AI used at scale \u2014 challenging its output, his own assumptions, and the code he ships.',
        keywords: 'AI-assisted development, AI code review, GitHub Copilot Business, MCP, AGENTS.md, AI guardrails, multi-agent orchestration, Scott Lewis',
        image: '/og/ai.png',
        imageAlt: 'Scott Lewis: AI at scale with engineering judgment',
        ...PREVIEW,
      };
    case '/contact':
      return {
        title: 'Contact',
        description: 'Contact Scott Lewis about senior full-stack, .NET, Azure, or AI-assisted development roles and technical leadership opportunities.',
        keywords: 'Contact Scott Lewis, hire full-stack developer, .NET developer, technical leadership',
        image: '/og/contact.png',
        imageAlt: 'Contact Scott Lewis, senior full-stack software developer',
        ...PREVIEW,
      };
    case '/schedule':
      return {
        title: 'Schedule a Call or Video Meeting',
        description: 'See Scott Lewis\' availability and request a call or video meeting. Requests arrive instantly and are confirmed by email.',
        keywords: 'Scott Lewis schedule, book appointment, calendar, availability, schedule with me',
        image: '/og/schedule.png',
        imageAlt: 'Schedule a call or video meeting with Scott Lewis',
        ...PREVIEW,
      };
    case '/home':
    case '/':
      return {
        title: DEFAULT_TITLE,
        description: HOME_DESCRIPTION,
        keywords: 'Scott Lewis, senior full-stack software developer, Angular developer, .NET developer, Azure, AI-assisted development, portfolio',
        image: '/og/home.png',
        imageAlt: 'Scott Lewis, senior full-stack software developer and team lead',
        ...PREVIEW,
      };
    default:
      return {
        title: 'Page not found',
        description: 'This page does not exist on scottcl.com.',
        keywords: '',
        image: '/og/home.png',
        imageAlt: 'Scott Lewis, senior full-stack software developer and team lead',
        ...PREVIEW,
        noindex: true,
      };
  }
}

export function getFullTitle(meta: PageMetadata): string {
  return !meta.title || meta.title === DEFAULT_TITLE ? DEFAULT_TITLE : meta.title + TITLE_SUFFIX;
}

export function getCanonicalUrl(pathname: string): string {
  const normalizedPath = pathname.replace(/\/+$/, '');
  return new URL(normalizedPath === '/home' ? '' : normalizedPath, SITE_URL).toString();
}

export function getImageUrl(meta: PageMetadata): string {
  return new URL(meta.image || '/og-image.png', SITE_URL).toString();
}

export function getRobots(meta: PageMetadata): string {
  return meta.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1';
}

export function buildPageSchema(pathname: string): Record<string, unknown> {
  const meta = getPageMetadata(pathname);
  const description = meta.description || HOME_DESCRIPTION;
  const normalizedPath = pathname.replace(/\/+$/, '') || '/';
  const canonicalUrl = getCanonicalUrl(pathname);
  const image = getImageUrl(meta);

  const personSchema = {
    '@type': 'Person',
    name: 'Scott Lewis',
    '@id': SITE_URL + '/#person',
    jobTitle: 'Senior Full-Stack Software Developer',
    description: HOME_DESCRIPTION,
    url: SITE_URL,
    image: SITE_URL + '/og-image.png',
    worksFor: { '@type': 'Organization', name: 'Achieva Credit Union' },
    alumniOf: { '@type': 'CollegeOrUniversity', name: 'Columbus State Community College' },
    sameAs: [
      'https://www.linkedin.com/in/sclewis1',
      'https://github.com/scottcl88',
    ],
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Durham',
      addressRegion: 'NC',
      addressCountry: 'US',
    },
    knowsAbout: [
      '.NET',
      'Angular',
      'Full-Stack Development',
      'Azure',
      'AI-Assisted Development',
      'Software Engineering',
      'C#',
      'ASP.NET Core',
      'SQL Server',
      'TypeScript',
    ],
  };

  if (normalizedPath === '/contact') {
    return {
      '@context': 'https://schema.org',
      '@type': 'ContactPage',
      name: 'Contact Scott Lewis',
      url: canonicalUrl,
      description,
      about: personSchema,
      mainEntity: personSchema,
      image,
    };
  }
  if (normalizedPath === '/resume' || normalizedPath === '/about') {
    return {
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      name: normalizedPath === '/about' ? 'About Scott Lewis' : 'Scott Lewis Resume',
      url: canonicalUrl,
      description,
      about: personSchema,
      mainEntity: personSchema,
      image,
    };
  }
  if (normalizedPath === '/' || normalizedPath === '/home') {
    return {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Scott Lewis',
      url: SITE_URL,
      description,
      inLanguage: 'en-US',
      author: personSchema,
      image,
    };
  }
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: getFullTitle(meta),
    url: canonicalUrl,
    description,
    inLanguage: 'en-US',
    isPartOf: { '@type': 'WebSite', name: 'Scott Lewis', url: SITE_URL },
    author: personSchema,
    image,
  };
}

function setMetaTag(attributes: Record<string, string>): void {
  const { name, property, content } = attributes;
  const selector = name ? 'meta[name="' + name + '"]' : 'meta[property="' + property + '"]';
  let element = document.head.querySelector(selector) as HTMLMetaElement | null;

  if (!element) {
    element = document.createElement('meta');
    if (name) {
      element.setAttribute('name', name);
    }
    if (property) {
      element.setAttribute('property', property);
    }
    document.head.appendChild(element);
  }

  element.setAttribute('content', content);
}

function setJsonLd(schema: Record<string, unknown>) {
  let script = document.head.querySelector('script[data-app-schema="true"]') as HTMLScriptElement | null;

  if (!script) {
    script = document.createElement('script');
    script.setAttribute('data-app-schema', 'true');
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }

  script.textContent = JSON.stringify(schema);
}

type DataLayerWindow = Window & { dataLayer?: Record<string, unknown>[] };

export function usePageMetadata(pathname: string) {
  const isFirstRun = useRef(true);

  useEffect(() => {
    const meta = getPageMetadata(pathname);
    const fullTitle = getFullTitle(meta);
    const description = meta.description || HOME_DESCRIPTION;
    const canonicalUrl = getCanonicalUrl(pathname);
    const imageUrl = getImageUrl(meta);

    document.title = fullTitle;
    document.documentElement.lang = 'en';

    setMetaTag({ name: 'description', content: description });
    setMetaTag({ name: 'keywords', content: meta.keywords || '' });
    setMetaTag({ name: 'robots', content: getRobots(meta) });
    setMetaTag({ name: 'author', content: 'Scott Lewis' });
    setMetaTag({ property: 'og:type', content: 'website' });
    setMetaTag({ property: 'og:title', content: fullTitle });
    setMetaTag({ property: 'og:description', content: description });
    setMetaTag({ property: 'og:url', content: canonicalUrl });
    setMetaTag({ property: 'og:image', content: imageUrl });
    setMetaTag({ property: 'og:image:alt', content: meta.imageAlt || fullTitle });
    if (meta.imageWidth && meta.imageHeight) {
      setMetaTag({ property: 'og:image:width', content: String(meta.imageWidth) });
      setMetaTag({ property: 'og:image:height', content: String(meta.imageHeight) });
    }
    setMetaTag({ property: 'og:site_name', content: 'Scott Lewis' });
    setMetaTag({ property: 'og:locale', content: 'en_US' });
    setMetaTag({ name: 'twitter:card', content: 'summary_large_image' });
    setMetaTag({ name: 'twitter:title', content: fullTitle });
    setMetaTag({ name: 'twitter:description', content: description });
    setMetaTag({ name: 'twitter:image', content: imageUrl });
    setMetaTag({ name: 'twitter:image:alt', content: meta.imageAlt || fullTitle });
    setMetaTag({ name: 'theme-color', content: '#0f766e' });
    setMetaTag({ name: 'application-name', content: 'Scott Lewis Portfolio' });

    const canonicalLink = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (canonicalLink) {
      canonicalLink.href = canonicalUrl;
    } else {
      const link = document.createElement('link');
      link.rel = 'canonical';
      link.href = canonicalUrl;
      document.head.appendChild(link);
    }

    setJsonLd(buildPageSchema(pathname));

    // Analytics: tell Google Tag Manager about in-app navigation. The first page view is
    // already counted by the container itself, so only later route changes are pushed.
    if (isFirstRun.current) {
      isFirstRun.current = false;
    } else {
      const w = window as DataLayerWindow;
      w.dataLayer = w.dataLayer || [];
      w.dataLayer.push({
        event: 'spa_page_view',
        page_path: pathname.replace(/\/+$/, '') || '/',
        page_title: fullTitle,
        page_location: canonicalUrl,
      });
    }
  }, [pathname]);
}

export function useCanonicalUrl(location: Location) {
  return new URL(location.pathname, SITE_URL).toString();
}
