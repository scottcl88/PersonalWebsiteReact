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
  window.grecaptcha = { ready: (cb) => cb(), execute: vi.fn().mockResolvedValue('test-token') };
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
  delete window.grecaptcha;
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
  fireEvent.click(screen.getByLabelText(/Scott will call me/));
  fireEvent.change(screen.getByLabelText('Phone number'), { target: { value: '+1 919 555 0100' } });
  fireEvent.change(screen.getByLabelText(/What would you like to talk about/), { target: { value: 'Engines' } });
  fireEvent.click(screen.getByRole('button', { name: 'Send request' }));

  expect(await screen.findByText('Request sent')).toBeInTheDocument();
  expect(bookingBody).toMatchObject({
    recaptcha_token: 'test-token',
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    timezone: 'UTC',
    meeting_method: 'scott_calls',
    phone: '+1 919 555 0100',
    notes: 'Engines',
  });
});

test('falls back to the TidyCal page when the API is unavailable', async () => {
  global.fetch = vi.fn(() => Promise.reject(new Error('offline')));
  render(<MemoryRouter initialEntries={['/schedule']}><SchedulePage /></MemoryRouter>);
  await waitFor(() => expect(screen.getByRole('link', { name: 'Book on TidyCal instead' })).toBeInTheDocument());
});

test('an error about something not on the form offers TidyCal instead of blaming the fields', async () => {
  const base = global.fetch;
  global.fetch = vi.fn((url, init) =>
    url.includes('/bookings')
      ? respond(422, { message: 'Please check the highlighted fields.', errors: { question_9: ['This question is required.'] } })
      : base(url, init)
  );
  render(<MemoryRouter initialEntries={['/schedule']}><SchedulePage /></MemoryRouter>);
  fireEvent.click(await screen.findByRole('button', { name: /30 Minute Meeting/ }));
  fireEvent.click((await screen.findAllByRole('button', { name: /^\d{1,2}:\d{2}/ }))[0]);
  fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Ada' } });
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'ada@example.com' } });
  fireEvent.click(screen.getByLabelText(/Video meeting/));
  fireEvent.click(screen.getByRole('button', { name: 'Send request' }));
  expect(await screen.findByText(/could not be sent from this page/)).toBeInTheDocument();
  expect(screen.queryByText(/highlighted fields/)).not.toBeInTheDocument();
  expect(screen.getAllByRole('link', { name: 'Book on TidyCal instead' }).length).toBeGreaterThan(0);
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
  fireEvent.click(screen.getByLabelText(/Video meeting/));
  fireEvent.click(screen.getByRole('button', { name: 'Send request' }));
  expect(await screen.findByText('That time is no longer available. Please pick another time.')).toBeInTheDocument();
});

test('checks the form before sending: method required, phone required for calls', async () => {
  render(<MemoryRouter initialEntries={['/schedule']}><SchedulePage /></MemoryRouter>);
  fireEvent.click(await screen.findByRole('button', { name: /30 Minute Meeting/ }));
  fireEvent.click((await screen.findAllByRole('button', { name: /^\d{1,2}:\d{2}/ }))[0]);
  fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Ada' } });
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'not-an-email' } });
  fireEvent.click(screen.getByRole('button', { name: 'Send request' }));
  expect(await screen.findByText('Please enter a valid email address.')).toBeInTheDocument();
  expect(screen.getByText('Please choose how you would like to meet.')).toBeInTheDocument();

  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'ada@example.com' } });
  fireEvent.click(screen.getByLabelText(/I will call Scott/));
  fireEvent.click(screen.getByRole('button', { name: 'Send request' }));
  expect(await screen.findByText('Please enter a phone number for the call.')).toBeInTheDocument();
  expect(screen.getByLabelText('Phone number')).toHaveAttribute('aria-invalid', 'true');
  expect(bookingBody).toBeUndefined();
});

test('asks phone or video first, then the length, using the meeting types from TidyCal', async () => {
  const base = global.fetch;
  global.fetch = vi.fn((url, init) =>
    url.endsWith('/booking-types')
      ? respond(200, { data: [
          { id: 1, title: '15 Minute Phone Call', duration_minutes: 15, url_slug: 'p15', kind: 'phone' },
          { id: 2, title: '30 Minute Phone Call', duration_minutes: 30, url_slug: 'p30', kind: 'phone' },
          { id: 3, title: '30 Minute Video Meeting', duration_minutes: 30, url_slug: 'v30', kind: 'video' },
        ] })
      : base(url, init)
  );
  render(<MemoryRouter initialEntries={['/schedule']}><SchedulePage /></MemoryRouter>);
  expect(await screen.findByText('How would you like to meet?')).toBeInTheDocument();
  expect(screen.queryByText('Other meeting')).not.toBeInTheDocument();
  expect(screen.queryByText('How long?')).not.toBeInTheDocument();

  fireEvent.click(screen.getByLabelText(/Video meeting/));
  expect(screen.getAllByRole('button', { name: /^\d+ min|hour/ }).map((b) => b.textContent)).toEqual(['30 min']);
  fireEvent.click(screen.getByLabelText(/Phone call/));
  const phone = screen.getAllByRole('button', { name: /Phone Call/ });
  expect(phone.map((b) => b.textContent)).toEqual(['15 min', '30 min']);

  // A phone type asks who calls and needs a number; it offers no video option.
  fireEvent.click(phone[0]);
  fireEvent.click((await screen.findAllByRole('button', { name: /^\d{1,2}:\d{2}/ }))[0]);
  expect(screen.getByText('Who calls?')).toBeInTheDocument();
  expect(screen.queryByLabelText(/Video meeting/)).not.toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Ada' } });
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'ada@example.com' } });
  fireEvent.click(screen.getByRole('button', { name: 'Send request' }));
  expect(await screen.findByText('Please choose who calls.')).toBeInTheDocument();
});

test('a video meeting type needs no method or phone number', async () => {
  const base = global.fetch;
  global.fetch = vi.fn((url, init) =>
    url.endsWith('/booking-types')
      ? respond(200, { data: [{ id: 3, title: '30 Minute Video Meeting', duration_minutes: 30, url_slug: 'v30', kind: 'video' }] })
      : base(url, init)
  );
  render(<MemoryRouter initialEntries={['/schedule']}><SchedulePage /></MemoryRouter>);
  // Only one kind of meeting: straight to the length.
  fireEvent.click(await screen.findByRole('button', { name: /Video Meeting/ }));
  fireEvent.click((await screen.findAllByRole('button', { name: /^\d{1,2}:\d{2}/ }))[0]);
  expect(screen.queryByText('How would you like to meet?')).not.toBeInTheDocument();
  expect(screen.queryByLabelText('Phone number')).not.toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Ada' } });
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'ada@example.com' } });
  fireEvent.click(screen.getByRole('button', { name: 'Send request' }));
  expect(await screen.findByText('Request sent')).toBeInTheDocument();
  expect(bookingBody).toMatchObject({ meeting_method: 'video' });
});

test('lists meeting types shortest first without HTML in descriptions', async () => {
  const base = global.fetch;
  global.fetch = vi.fn((url, init) =>
    url.endsWith('/booking-types')
      ? respond(200, { data: [
          { id: 2, title: '1 Hour Meeting', description: '<p>Long</p>', duration_minutes: 60, url_slug: 'h' },
          { id: 1, title: '15 Minute Meeting', description: '<p>A <b>quick</b> chat</p>', duration_minutes: 15, url_slug: 'q' },
        ] })
      : base(url, init)
  );
  render(<MemoryRouter initialEntries={['/schedule']}><SchedulePage /></MemoryRouter>);
  await screen.findByRole('button', { name: /15 Minute Meeting/ });
  const lengths = screen.getAllByRole('button').map((b) => b.getAttribute('aria-label') || '').filter((t) => /Meeting/.test(t));
  expect(lengths[0]).toMatch(/15 Minute/);
  fireEvent.click(screen.getByRole('button', { name: /15 Minute Meeting/ }));
  expect(await screen.findByText('A quick chat')).toBeInTheDocument();
  expect(document.body.innerHTML).not.toContain('&lt;p&gt;');
});
