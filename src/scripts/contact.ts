/**
 * Contact form → Formspree (PUBLIC_FORM_ENDPOINT), then the booking step
 * (PUBLIC_BOOKING_URL embed, or a "coming soon" note).
 * Inline validation, honeypot, clear success/error messages, analytics events.
 */
import { track } from './analytics';

const form = document.querySelector<HTMLFormElement>('[data-contact-form]');

if (form) {
  const endpoint = form.dataset.endpoint ?? '';
  const bookingUrl = form.dataset.booking ?? '';
  const status = form.querySelector<HTMLElement>('[data-contact-status]')!;
  const submit = form.querySelector<HTMLButtonElement>('[data-contact-submit]')!;
  const step = document.querySelector<HTMLElement>('[data-booking-step]')!;
  const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

  const rules: Record<string, (v: string) => boolean> = {
    name: (v) => v.trim().length > 1,
    email: (v) => emailOk(v.trim()),
    message: (v) => v.trim().length > 4,
  };

  const check = (name: string) => {
    const field = form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement;
    const err = form.querySelector<HTMLElement>(`[data-err-for="${name}"]`);
    const ok = rules[name](field.value);
    field.setAttribute('aria-invalid', String(!ok));
    if (err) {
      err.id ||= `err-${name}`;
      err.classList.toggle('is-shown', !ok);
      if (!ok) field.setAttribute('aria-describedby', err.id);
      else field.removeAttribute('aria-describedby');
    }
    return ok;
  };

  // Validate a field once the visitor leaves it, and live after that.
  Object.keys(rules).forEach((name) => {
    const field = form.elements.namedItem(name) as HTMLElement;
    field.addEventListener('blur', () => check(name));
    field.addEventListener('input', () => {
      if (field.getAttribute('aria-invalid') === 'true') check(name);
    });
  });

  const showStatus = (msg: string, error = false) => {
    status.textContent = msg;
    status.classList.toggle('is-error', error);
  };

  const showBooking = () => {
    form.hidden = true;
    step.hidden = false;
    const embed = step.querySelector<HTMLElement>('[data-booking-embed]')!;
    const pending = step.querySelector<HTMLElement>('[data-booking-pending]')!;
    if (bookingUrl) {
      const iframe = document.createElement('iframe');
      const url = new URL(bookingUrl);
      if (url.hostname.includes('calendly.com')) url.searchParams.set('embed_type', 'Inline');
      iframe.src = url.toString();
      iframe.title = 'Pick a time for your free intro call';
      iframe.loading = 'lazy';
      embed.appendChild(iframe);
    } else {
      pending.hidden = false;
    }
    step.setAttribute('tabindex', '-1');
    step.focus({ preventScroll: true });
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const valid = Object.keys(rules).map(check).every(Boolean);
    if (!valid) {
      showStatus('Please fix the highlighted fields.', true);
      form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }
    const data = new FormData(form);
    // Honeypot: bots fill hidden fields. Pretend success, send nothing.
    if (String(data.get('_gotcha') ?? '').trim()) {
      showBooking();
      return;
    }
    if (!endpoint) {
      showStatus('The form is not connected yet. Please email us instead.', true);
      track('form_submit', { result: 'not_configured' });
      return;
    }
    submit.disabled = true;
    showStatus('Sending…');
    try {
      const res = await fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(String(res.status));
      track('form_submit', { result: 'success' });
      showStatus('');
      showBooking();
    } catch {
      track('form_submit', { result: 'error' });
      showStatus("Sorry, that didn't send. Please try again, or email us directly.", true);
    } finally {
      submit.disabled = false;
    }
  });
}
