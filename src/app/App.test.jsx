import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';

beforeEach(() => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

test('renders the home page inside its router', () => {
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>
  );

  expect(screen.getByRole('heading', { name: 'Scott Lewis' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Portfolio', level: 2 })).toBeInTheDocument();
});

test('scrolls to the fragment after its route renders', () => {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ top: 200 });

  render(
    <MemoryRouter initialEntries={['/portfolio#certifications']}>
      <App />
    </MemoryRouter>
  );

  expect(window.scrollTo).toHaveBeenCalledWith(0, 129);
});

test('updates the active navigation link after client-side navigation', () => {
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>
  );

  fireEvent.click(screen.getByRole('link', { name: 'About' }));

  expect(screen.getByRole('link', { name: 'About' })).toHaveClass('active');
});

test('shows the AI page from the new navigation link', () => {
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>
  );

  fireEvent.click(screen.getByRole('link', { name: 'AI' }));

  expect(screen.getByRole('heading', { name: /Getting AI approved/i, level: 1 })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'AI' })).toHaveClass('active');
  expect(screen.getByRole('heading', { name: 'Getting Copilot approved', level: 2 })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'What I learned', level: 2 })).toBeInTheDocument();
});

test('work page exposes section navigation and expandable project details', () => {
  render(
    <MemoryRouter initialEntries={['/portfolio']}>
      <App />
    </MemoryRouter>
  );

  const nav = screen.getByRole('navigation', { name: 'On this page' });
  expect(nav).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Professional work', level: 2 })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Personal projects', level: 2 })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Skills', level: 2 })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Certifications', level: 2 })).toBeInTheDocument();

  const [first] = screen.getAllByRole('button', { name: 'Show details' });
  expect(first).toHaveAttribute('aria-expanded', 'false');
  fireEvent.click(first);
  expect(first).toHaveAttribute('aria-expanded', 'true');
  expect(first).toHaveTextContent('Hide details');
});

test('pages render typographic apostrophes, not escape sequences', () => {
  for (const path of ['/ai', '/portfolio']) {
    const { unmount } = render(
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    );
    expect(document.body.textContent).not.toMatch(/\\u[0-9a-fA-F]{4}/);
    unmount();
  }
});

test('unknown routes show a not-found page instead of a blank screen', () => {
  render(
    <MemoryRouter initialEntries={['/no-such-page']}>
      <App />
    </MemoryRouter>
  );

  expect(screen.getByRole('heading', { name: 'Page not found', level: 1 })).toBeInTheDocument();
  expect(document.querySelector('meta[name="robots"]').getAttribute('content')).toContain('noindex');
});

test('contact page has a single h1 and no skipped heading levels', () => {
  render(
    <MemoryRouter initialEntries={['/contact']}>
      <App />
    </MemoryRouter>
  );

  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  expect(screen.queryByRole('heading', { level: 6 })).not.toBeInTheDocument();
});

test('work page orders personal projects by priority and keeps Shark Tooth Tracker as a smaller project', () => {
  render(
    <MemoryRouter initialEntries={['/portfolio']}>
      <App />
    </MemoryRouter>
  );

  const titles = [...document.querySelectorAll('#projects .project-card h3')].map((h) => h.textContent);
  expect(titles).toEqual(['License Plate Mania', 'OpenClaw personal assistant', 'TankArena', 'Recipe Lewis', 'scottcl.com']);
  expect(screen.getByText('Shark Tooth Tracker')).toBeInTheDocument();
});

test('home features License Plate Mania then OpenClaw and shows the current location', () => {
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>
  );

  const titles = [...document.querySelectorAll('#portfolio-home .project-card h3')].map((h) => h.textContent);
  expect(titles).toEqual(['License Plate Mania', 'OpenClaw personal assistant']);
  expect(screen.getByText(/Durham, NC/)).toBeInTheDocument();
});

test('skills chips and AI tools include ChatGPT', () => {
  const { unmount } = render(
    <MemoryRouter initialEntries={['/portfolio']}>
      <App />
    </MemoryRouter>
  );
  expect(screen.getByText('ChatGPT')).toBeInTheDocument();
  unmount();

  render(
    <MemoryRouter initialEntries={['/ai']}>
      <App />
    </MemoryRouter>
  );
  expect(screen.getByText('ChatGPT')).toBeInTheDocument();
});

test('home features the AI page in the hero and in a featured section', () => {
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>
  );

  expect(screen.getByRole('link', { name: 'AI work' })).toHaveAttribute('href', '/ai');
  expect(screen.getByRole('heading', { name: /AI-assisted engineering, with guardrails/i, level: 2 })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Read how I approach AI' })).toHaveAttribute('href', '/ai');
});

test('about page lists quick facts', () => {
  render(
    <MemoryRouter initialEntries={['/about']}>
      <App />
    </MemoryRouter>
  );

  expect(screen.getByRole('heading', { name: 'Quick facts', level: 2 })).toBeInTheDocument();
  expect(screen.getByText('Durham, NC, working remotely')).toBeInTheDocument();
});

test('in-app navigation is reported to the data layer, but the first page view is not duplicated', () => {
  window.dataLayer = [];
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>
  );
  expect(window.dataLayer.filter((e) => e.event === 'spa_page_view')).toHaveLength(0);

  fireEvent.click(screen.getByRole('link', { name: 'AI' }));
  const events = window.dataLayer.filter((e) => e.event === 'spa_page_view');
  expect(events).toHaveLength(1);
  expect(events[0].page_path).toBe('/ai');
  expect(events[0].page_title).toMatch(/AI-Assisted Engineering/);
});
