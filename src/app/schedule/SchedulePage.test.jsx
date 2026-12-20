import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import SchedulePage from './SchedulePage';

const TYPES = [
  { id: 1, title: '30 Minute Meeting', description: 'A meeting booked for 30 minutes', duration_minutes: 30, url_slug: '30-minute-meeting' },
  { id: 2, title: '1 Hour Meeting', description: '', duration_minutes: 60, url_slug: '1-hour-meeting' },
];

function slotFor(daysAhead, hourUtc) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + daysAhead);
  d.setUTCHours(hourUtc, 0, 0, 0);
  const end = new Date(d.getTime() + 30 * 60000);
  return { starts_at: d.toISOString(), ends_at: end.toISOString(), available_bookings: 1 };
}

let bookingBody;

function respond(status, data) {
  return Promise.resolve({ ok: status < 300, status, json: async () => data });
}

beforeEach(() => {
  bookingBody = undefined;
  vi.spyOn(Intl.DateTimeFormat.prototype, 'resolvedOptions').mockReturnValue({ timeZone: 'UTC', locale: 'en-US' });
  // Two open times tomorrow (UTC), always in the future.
  const slots = [slotFor(1, 15), slotFor(1, 16)];
  global.fetch = vi.fn((url, init) => {
    if (url.endsWith('/booking-types')) return respond(200, { data: TYPES });
    if (url.includes('/questions')) return respond(200, { data: [{ id: 9, question: 'What would you like to discuss?', question_type: 'text', required: true, question_answers: [] }] });
    if (url.includes('/timeslots')) return respond(200, { data: slots });
    if (url.includes('/bookings')) {
      bookingBody = JSON.parse(init.body);
      return respond(201, { data: { starts_at: slots[0].starts_at, ends_at: slots[0].ends_at, timezone: 'UTC', meeting_url: null, booking_type: { id: 1, title: '30 Minute Meeting', duration_minutes: 30 } } });
    }
    return respond(404, {});
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  delete global.fetch;
});

test('lists meeting types from the API', async () => {
  render(<MemoryRouter initialEntries={['/schedule']}><SchedulePage /></MemoryRouter>);
  expect(await screen.findByRole('button', { name: /30 Minute Meeting/ })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /1 Hour Meeting/ })).toBeInTheDocument();
});

test('books a time end to end', async () => {
  render(<MemoryRouter initialEntries={['/schedule']}><SchedulePage /></MemoryRouter>);
  fireEvent.click(await screen.findByRole('button', { name: /30 Minute Meeting/ }));
  // First open day is picked automatically and its times are listed.
  const slotButtons = await screen.findAllByRole('button', { name: /^\d{1,2}:\d{2}/ });
  expect(slotButtons).toHaveLength(2);
  fireEvent.click(slotButtons[0]);

  fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Ada Lovelace' } });
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'ada@example.com' } });
  fireEvent.change(screen.getByLabelText('What would you like to discuss?'), { target: { value: 'Engines' } });
  fireEvent.click(screen.getByRole('button', { name: 'Confirm booking' }));

  expect(await screen.findByText(/You’re booked/)).toBeInTheDocument();
  expect(bookingBody).toMatchObject({
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    timezone: 'UTC',
    booking_questions: [{ booking_type_question_id: 9, answer: 'Engines' }],
  });
});

test('falls back to the TidyCal page when the API is unavailable', async () => {
  global.fetch = vi.fn(() => Promise.reject(new Error('offline')));
  render(<MemoryRouter initialEntries={['/schedule']}><SchedulePage /></MemoryRouter>);
  await waitFor(() => expect(screen.getByRole('link', { name: 'Book on TidyCal instead' })).toBeInTheDocument());
});

test('a time that passed while filling the form sends the visitor back to pick another', async () => {
  const base = global.fetch;
  global.fetch = vi.fn((url, init) =>
    url.includes('/bookings')
      ? respond(422, { message: 'Please check the highlighted fields.', errors: { starts_at: ['Please choose a time in the future.'] } })
      : base(url, init)
  );
  render(<MemoryRouter initialEntries={['/schedule']}><SchedulePage /></MemoryRouter>);
  fireEvent.click(await screen.findByRole('button', { name: /30 Minute Meeting/ }));
  fireEvent.click((await screen.findAllByRole('button', { name: /^\d{1,2}:\d{2}/ }))[0]);
  fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Ada' } });
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'ada@example.com' } });
  fireEvent.change(screen.getByLabelText('What would you like to discuss?'), { target: { value: 'x' } });
  fireEvent.click(screen.getByRole('button', { name: 'Confirm booking' }));
  expect(await screen.findByText('That time is no longer available. Please pick another time.')).toBeInTheDocument();
});

test('blocks booking until the questions load, and offers a retry', async () => {
  const base = global.fetch;
  let fail = true;
  global.fetch = vi.fn((url, init) =>
    url.includes('/questions') && fail ? respond(500, { message: 'down' }) : base(url, init)
  );
  render(<MemoryRouter initialEntries={['/schedule']}><SchedulePage /></MemoryRouter>);
  fireEvent.click(await screen.findByRole('button', { name: /30 Minute Meeting/ }));
  fireEvent.click((await screen.findAllByRole('button', { name: /^\d{1,2}:\d{2}/ }))[0]);
  expect(await screen.findByText(/booking form couldn’t load/)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Confirm booking' })).toBeDisabled();
  fail = false;
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByLabelText('What would you like to discuss?')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Confirm booking' })).toBeEnabled();
});
