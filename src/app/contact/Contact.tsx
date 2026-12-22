import axios from 'axios';
import React, { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { loadRecaptcha, recaptchaToken } from '../shared/recaptcha';

// Shared email service endpoint.
const API_URL = (import.meta as any).env?.VITE_EMAIL_API_URL
  || 'https://us-central1-nichecloud-email-services.cloudfunctions.net/submitContactForm';

const EMPTY_FORM = { name: '', email: '', subject: '', message: '' };

type Status = 'idle' | 'sending' | 'sent' | 'error';

function Contact() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState<Status>('idle');

  // The fields lock while sending, so clearing the form can't erase newer edits.
  const sending = status === 'sending';

  useEffect(() => {
    loadRecaptcha().catch(() => undefined);
  }, []);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending || !e.currentTarget.checkValidity()) return;
    setStatus('sending');
    try {
      const botToken = (await recaptchaToken('submit')) || '';
      await axios.post(
        API_URL,
        { formId: 'portfolio-contact', ...form, botToken },
        { headers: { 'Content-Type': 'application/json' } },
      );
      setForm(EMPTY_FORM);
      setStatus('sent');
    } catch {
      // Keep what the visitor wrote so they can try again.
      setStatus('error');
    }
  };

  const dismiss = (
    <button type="button" className="notice__close" onClick={() => setStatus('idle')} aria-label="Dismiss notification">&times;</button>
  );

  return (
    <div className="contact">
      <div className="container">
        <section className="contact-section">
          <h1 className="section-title">Contact</h1>
          <p className="mb-4">
            Hiring, or have a question about my work? Send me a message and I&rsquo;ll get back to you
            as soon as I can. If you&rsquo;d rather talk,{' '}
            <Link to="/schedule" id="schedule-link">schedule a call or video meeting</Link>.
          </p>
          <form onSubmit={submit} className="contact-form">
            <div className="form-group form-group-name">
              <label htmlFor="name">Your name</label>
              <input type="text" name="name" id="name" className="form-control" autoComplete="name" required readOnly={sending} value={form.name} onChange={handleChange} />
            </div>
            <div className="form-group form-group-email">
              <label htmlFor="email">Your email</label>
              <input type="email" name="email" id="email" className="form-control" autoComplete="email" required readOnly={sending} value={form.email} onChange={handleChange} />
            </div>
            <div className="form-group form-group-subject">
              <label htmlFor="subject">Subject</label>
              <input type="text" name="subject" id="subject" className="form-control" required readOnly={sending} value={form.subject} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label htmlFor="message">Message</label>
              <textarea name="message" id="message" className="form-control" rows={5} required readOnly={sending} value={form.message} onChange={handleChange} />
            </div>
            <button type="submit" className="btn btn-primary form-submit-btn" disabled={sending}>
              {sending ? 'Sending…' : 'Send message'}
            </button>
          </form>
        </section>
        {status === 'error' && (
          <div className="notice notice--error" role="alert">
            <span className="notice__icon" aria-hidden="true">!</span>
            <span>Your message could not be sent. Please try again, or reach me on LinkedIn.</span>
            {dismiss}
          </div>
        )}
        {status === 'sent' && (
          <div className="notice notice--success" role="status">
            <span className="notice__icon" aria-hidden="true">&#10003;</span>
            <span>Message sent!</span>
            {dismiss}
          </div>
        )}
      </div>
    </div>
  );
}

export default Contact;
