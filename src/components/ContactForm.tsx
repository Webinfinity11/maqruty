'use client';
import { useRef, useState, type FormEvent } from 'react';
import { useTranslations } from 'next-intl';
import { Icon } from './Icon';

type Errors = Partial<Record<'name' | 'phone' | 'email' | 'message', string>>;

/**
 * There is no backend yet, so the form hands the message to the visitor's mail app.
 * When the admin/API exists, replace the `location.href` line with a request.
 */
export function ContactForm({ email }: { email: string }) {
  const t = useTranslations('contact');
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [opened, setOpened] = useState(false);

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const found: Errors = {};
    if (!data.name.trim()) found.name = t('errName');
    if (data.phone.replace(/\D/g, '').length < 8) found.phone = t('errPhone');
    if (data.email && !/^\S+@\S+\.\S+$/.test(data.email)) found.email = t('errEmail');
    if (!data.message.trim()) found.message = t('errMessage');
    setErrors(found);
    setOpened(false);
    const first = Object.keys(found)[0];
    if (first) {
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    const body = [
      `${t('name')}: ${data.name}`,
      `${t('phoneField')}: ${data.phone}`,
      ...(data.email ? [`${t('emailField')}: ${data.email}`] : []),
      `${t('type')}: ${data.type}`,
      '',
      data.message,
    ].join('\r\n');
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(t('subject'))}&body=${encodeURIComponent(body)}`;
    setOpened(true);
  }

  const field = (name: keyof Errors, label: string, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <input id={name} name={name} aria-invalid={!!errors[name]} aria-describedby={errors[name] ? `${name}-err` : undefined} {...props} />
      {errors[name] && <p id={`${name}-err`} className="field-err">{errors[name]}</p>}
    </div>
  );

  return (
    <form ref={form} className="form" onSubmit={submit} noValidate>
      <h2>{t('form')}</h2>
      {field('name', t('name'), { autoComplete: 'name' })}
      {field('phone', t('phoneField'), { type: 'tel', autoComplete: 'tel', inputMode: 'tel' })}
      {field('email', `${t('emailField')} (${t('optional')})`, { type: 'email', autoComplete: 'email' })}
      <fieldset className="field choice">
        <legend>{t('type')}</legend>
        {(['home', 'business'] as const).map((key) => (
          <label key={key}><input type="radio" name="type" value={t(key)} defaultChecked={key === 'home'} /><span>{t(key)}</span></label>
        ))}
      </fieldset>
      <div className="field">
        <label htmlFor="message">{t('message')}</label>
        <textarea id="message" name="message" rows={4} placeholder={t('messageHint')} aria-invalid={!!errors.message} aria-describedby={errors.message ? 'message-err' : undefined} />
        {errors.message && <p id="message-err" className="field-err">{errors.message}</p>}
      </div>
      <button type="submit" className="btn">{t('send')}</button>
      <div role="status">
        {opened && <p className="form-note"><Icon name="check_circle" />{t('opened')}</p>}
      </div>
    </form>
  );
}
