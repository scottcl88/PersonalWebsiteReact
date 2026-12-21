import { afterEach, beforeEach, expect, test, vi } from 'vitest';

let recaptcha;
const script = () => document.getElementById('recaptcha-script');

beforeEach(async () => {
  vi.resetModules();
  recaptcha = await import('./recaptcha');
});

afterEach(() => {
  script()?.remove();
  delete window.grecaptcha;
});

test('loads the script once and returns a token for the action', async () => {
  const token = recaptcha.recaptchaToken('schedule');
  recaptcha.loadRecaptcha();
  expect(document.querySelectorAll('#recaptcha-script')).toHaveLength(1);

  const execute = vi.fn().mockResolvedValue('tok');
  window.grecaptcha = { ready: (cb) => cb(), execute };
  script().onload();

  expect(await token).toBe('tok');
  expect(execute).toHaveBeenCalledWith(recaptcha.RECAPTCHA_SITE_KEY, { action: 'schedule' });
});

test('a blocked script gives no token and can be retried', async () => {
  const token = recaptcha.recaptchaToken('submit');
  script().onerror();
  expect(await token).toBeUndefined();
  expect(script()).toBeNull();

  recaptcha.loadRecaptcha().catch(() => undefined);
  expect(script()).not.toBeNull();
});
