import React from 'react';
import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import App from './App';

test('the personal email address is not published on the contact page', async () => {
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
  await screen.findByRole('heading', { name: 'Contact' });
  expect(document.body.innerHTML).not.toContain('@outlook.com');
  expect(document.querySelector('a[href^="mailto:"]')).toBeNull();
});
