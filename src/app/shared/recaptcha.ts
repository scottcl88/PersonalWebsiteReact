// Loads Google reCAPTCHA v3 only on the pages that submit a form, so the other
// pages don't download it. The site key is public by design.
export const RECAPTCHA_SITE_KEY = '6LcXrTouAAAAAKWnpo1YVjNfqtfmFPNBpy3OB6br';

const SCRIPT_ID = 'recaptcha-script';
const LOAD_TIMEOUT_MS = 8000;

let loading: Promise<void> | undefined;

function isLoaded(): boolean {
  return Boolean((window as any).grecaptcha?.execute);
}

/** Starts loading reCAPTCHA. Safe to call more than once; a failed load can be retried. */
export function loadRecaptcha(): Promise<void> {
  if (typeof window === 'undefined' || isLoaded()) return Promise.resolve();
  if (loading) return loading;
  loading = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.id = SCRIPT_ID;
    script.src = 'https://www.google.com/recaptcha/api.js?render=' + RECAPTCHA_SITE_KEY;
    script.async = true;
    const fail = () => {
      window.clearTimeout(timer);
      script.remove();
      loading = undefined;
      reject(new Error('reCAPTCHA failed to load'));
    };
    // A download that stalls never fires onerror, so give up on it and allow a retry.
    const timer = window.setTimeout(fail, LOAD_TIMEOUT_MS);
    // api.js fetches the rest of reCAPTCHA itself, so wait for ready(), not just onload.
    script.onload = () => {
      const grecaptcha = (window as any).grecaptcha;
      if (!grecaptcha?.ready) {
        fail();
        return;
      }
      grecaptcha.ready(() => {
        window.clearTimeout(timer);
        resolve();
      });
    };
    script.onerror = fail;
    document.head.appendChild(script);
  });
  return loading;
}

function execute(action: string): Promise<string | undefined> {
  const grecaptcha = (window as any).grecaptcha;
  if (!grecaptcha?.ready) return Promise.resolve(undefined);
  return new Promise((resolve) => {
    grecaptcha.ready(() => {
      grecaptcha
        .execute(RECAPTCHA_SITE_KEY, { action })
        .then((token: string) => resolve(token))
        .catch(() => resolve(undefined));
    });
  });
}

/** A token for the given action, or undefined when reCAPTCHA is blocked or too slow. */
export function recaptchaToken(action: string): Promise<string | undefined> {
  const timeout = new Promise<undefined>((resolve) => {
    window.setTimeout(() => resolve(undefined), LOAD_TIMEOUT_MS);
  });
  const token = loadRecaptcha()
    .then(() => execute(action))
    .catch(() => undefined);
  return Promise.race([token, timeout]);
}
