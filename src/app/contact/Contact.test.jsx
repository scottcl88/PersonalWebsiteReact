import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import axios from 'axios';
import Contact from './Contact';
import { MemoryRouter } from 'react-router-dom';

vi.mock('axios');

// The component executes reCAPTCHA v3 before posting; stub it so the token is
// deterministic in tests.
const mockGrecaptcha = {
  ready: (cb) => cb(),
  execute: vi.fn(),
};

beforeEach(() => {
  vi.clearAllMocks();
  mockGrecaptcha.execute.mockResolvedValue('test-token');
  window.grecaptcha = mockGrecaptcha;
});

afterEach(() => {
  cleanup();
  delete window.grecaptcha;
});

function fillAndSubmit() {
  fireEvent.change(screen.getByLabelText('Your name'), { target: { name: 'name', value: 'Ada' } });
  fireEvent.change(screen.getByLabelText('Your email'), { target: { name: 'email', value: 'ada@example.com' } });
  fireEvent.change(screen.getByLabelText('Subject'), { target: { name: 'subject', value: 'Hello' } });
  fireEvent.change(screen.getByLabelText('Message'), { target: { name: 'message', value: 'Hi Scott' } });
  fireEvent.submit(screen.getByRole('button', { name: /send message/i }).closest('form'));
}

test('posts the form to the shared email service with formId and botToken', async () => {
  axios.post.mockResolvedValue({ status: 200 });
  render(<MemoryRouter><Contact /></MemoryRouter>);
  fillAndSubmit();
  await waitFor(() => expect(axios.post).toHaveBeenCalledTimes(1));
  const [url, payload] = axios.post.mock.calls[0];
  expect(url).toBe('https://us-central1-nichecloud-email-services.cloudfunctions.net/submitContactForm');
  expect(payload).toEqual({
    formId: 'portfolio-contact',
    name: 'Ada',
    email: 'ada@example.com',
    subject: 'Hello',
    message: 'Hi Scott',
    botToken: 'test-token',
  });
  expect(await screen.findByText('Message sent!')).toBeInTheDocument();
  expect(screen.getByLabelText('Message')).toHaveValue('');
});

test('a failed send shows the error toast and never claims success', async () => {
  axios.post.mockRejectedValue(new Error('network'));
  render(<MemoryRouter><Contact /></MemoryRouter>);
  fillAndSubmit();
  expect(await screen.findByText(/could not be sent/)).toBeInTheDocument();
  expect(screen.getByLabelText('Message')).toHaveValue('Hi Scott');
  expect(screen.queryByText('Message sent!')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: /send message/i })).not.toBeDisabled();
});

test('locks the fields while sending, so newer edits cannot be erased', async () => {
  let finish;
  axios.post.mockReturnValue(new Promise((resolve) => { finish = resolve; }));
  render(<MemoryRouter><Contact /></MemoryRouter>);
  fillAndSubmit();
  await waitFor(() => expect(axios.post).toHaveBeenCalledTimes(1));
  expect(screen.getByLabelText('Message')).toHaveAttribute('readonly');
  finish({ status: 200 });
  expect(await screen.findByText('Message sent!')).toBeInTheDocument();
  expect(screen.getByLabelText('Message')).not.toHaveAttribute('readonly');
});
