import React from 'react';
import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import App from './App';

test('contact email is not in server-rendered HTML but is shown to visitors in the browser', async () => {
  const html = renderToString(
    <MemoryRouter initialEntries={['/contact']}>
      <App />
    </MemoryRouter>
  );
  expect(html).not.toContain('@outlook.com');

  render(
    <MemoryRouter initialEntries={['/contact']}>
      <App />
    </MemoryRouter>
  );
  const link = await screen.findByRole('link', { name: 'scottcl@outlook.com' });
  expect(link).toHaveAttribute('href', 'mailto:scottcl@outlook.com');
});
