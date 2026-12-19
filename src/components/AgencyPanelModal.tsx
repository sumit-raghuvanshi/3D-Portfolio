import { useEffect, useState, type FormEvent } from 'react';
import {
  PANEL_CONTENT,
  validateInquiryForm,
  type AgencyPanelId,
  type InquiryValidationErrors,
} from '../data/agencyContent';
import { PORTFOLIO_PROFILE } from '../data/portfolioData';

interface AgencyPanelModalProps {
  panelId: AgencyPanelId | null;
  onClose: () => void;
  onSwitchPanel: (panelId: AgencyPanelId) => void;
}

export function AgencyPanelModal({
  panelId,
  onClose,
  onSwitchPanel,
}: AgencyPanelModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<InquiryValidationErrors>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setName('');
    setEmail('');
    setMessage('');
    setErrors({});
    setSubmitted(false);
  }, [panelId]);

  useEffect(() => {
    if (!panelId) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [panelId, onClose]);

  if (!panelId) {
    return null;
  }

  const content = PANEL_CONTENT[panelId];

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const nextErrors = validateInquiryForm({ name, email, message });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const gmailComposeUrl = new URL('https://mail.google.com/mail/');
    gmailComposeUrl.searchParams.set('view', 'cm');
    gmailComposeUrl.searchParams.set('fs', '1');
    gmailComposeUrl.searchParams.set('to', PORTFOLIO_PROFILE.email);
    gmailComposeUrl.searchParams.set('su', `${content.title} from ${name.trim()}`);
    gmailComposeUrl.searchParams.set(
      'body',
      `Name: ${name.trim()}\nEmail: ${email.trim()}\n\n${message.trim()}`
    );

    const composeWindow = window.open(gmailComposeUrl.toString(), '_blank');
    if (composeWindow) {
      composeWindow.opener = null;
    } else {
      window.location.href = `mailto:${PORTFOLIO_PROFILE.email}?subject=${encodeURIComponent(
        `${content.title} from ${name.trim()}`
      )}&body=${encodeURIComponent(
        `Name: ${name.trim()}\nEmail: ${email.trim()}\n\n${message.trim()}`
      )}`;
    }

    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-black/35 backdrop-blur-xs p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="agency-panel-title"
        className="w-full max-w-lg bg-white text-black border border-black/15 rounded-2xl p-6 sm:p-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h2
              id="agency-panel-title"
              className="text-[24px] sm:text-[28px] tracking-tight leading-tight text-black"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {content.title}
            </h2>
            <p className="text-[15px] text-black/65 mt-1">{content.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="w-9 h-9 inline-flex items-center justify-center rounded-full border border-black/15 text-black hover:bg-black hover:text-white transition-colors duration-200 cursor-pointer shrink-0"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="M2 2L12 12M12 2L2 12" />
            </svg>
          </button>
        </div>

        <p className="text-[15px] leading-relaxed text-black/85 mb-5">
          {content.summary}
        </p>

        {content.items && (
          <ul className="divide-y divide-black/10 border-t border-b border-black/10 mb-5">
            {content.items.map((item) => (
              <li key={item.label} className="py-3">
                <div className="text-[15px] font-medium text-black">{item.label}</div>
                <div className="text-[13px] text-black/65 mt-0.5">{item.detail}</div>
              </li>
            ))}
          </ul>
        )}

        {content.formPrompt ? (
          submitted ? (
            <div className="rounded-xl border border-black/15 bg-neutral-50 p-4">
              <p className="text-[15px] font-medium text-black">
                Your Gmail draft is ready — review it and press Send.
              </p>
              <p className="text-[13px] text-black/65 mt-1">
                Typical response time is within one business day at{' '}
                <a
                  href={`mailto:${PORTFOLIO_PROFILE.email}`}
                  className="underline underline-offset-2"
                >
                  {PORTFOLIO_PROFILE.email}
                </a>{' '}
                .
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-4 inline-flex items-center justify-center bg-black text-white rounded-full text-[13px] px-5 py-2 hover:opacity-80 transition-opacity cursor-pointer"
              >
                Back to Portfolio
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-3">
              <div>
                <label htmlFor="aria-name" className="sr-only">
                  Name
                </label>
                <input
                  id="aria-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={content.formPrompt.placeholderName}
                  className="w-full rounded-lg border border-black/20 px-3.5 py-2.5 text-[14px] text-black placeholder:text-black/45 focus:outline-none focus:border-black"
                />
                {errors.name && (
                  <p className="text-[12px] text-red-700 mt-1">{errors.name}</p>
                )}
              </div>

              <div>
                <label htmlFor="aria-email" className="sr-only">
                  Email
                </label>
                <input
                  id="aria-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={content.formPrompt.placeholderEmail}
                  className="w-full rounded-lg border border-black/20 px-3.5 py-2.5 text-[14px] text-black placeholder:text-black/45 focus:outline-none focus:border-black"
                />
                {errors.email && (
                  <p className="text-[12px] text-red-700 mt-1">{errors.email}</p>
                )}
              </div>

              <div>
                <label htmlFor="aria-message" className="sr-only">
                  Message
                </label>
                <textarea
                  id="aria-message"
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={content.formPrompt.placeholderMessage}
                  className="w-full rounded-lg border border-black/20 px-3.5 py-2.5 text-[14px] text-black placeholder:text-black/45 focus:outline-none focus:border-black resize-none"
                />
                {errors.message && (
                  <p className="text-[12px] text-red-700 mt-1">{errors.message}</p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="submit"
                  className="inline-flex items-center justify-center bg-black text-white rounded-full text-[14px] px-5 py-2 hover:opacity-80 transition-opacity cursor-pointer"
                >
                  {content.formPrompt.submitLabel}
                </button>
              </div>
            </form>
          )
        ) : (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => onSwitchPanel('contact')}
              className="inline-flex items-center justify-center bg-black text-white rounded-full text-[14px] px-5 py-2 hover:opacity-80 transition-opacity cursor-pointer"
            >
              Start a conversation
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
