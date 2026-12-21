import React, { useState } from 'react';
import { FileText, Mail } from 'lucide-react';
import { track } from '../utils/track';
import { submitLead } from '../utils/lead';
import { identifyVisitor } from '../utils/posthog';

interface Props {
  /** Paper slug; becomes the `source` on the lead and the event. */
  slug: string;
  title: string;
  /** Where the PDF lives. Shown only after an email is accepted. */
  file: string;
}

/**
 * Email gate for a paper. Same plumbing as ResumeEmailCapture: the visitor is
 * identified in PostHog by email, /api/lead stores the lead server-side and
 * emails them the link. The download link also appears in place once the lead
 * is accepted, so nobody waits on their inbox.
 *
 * This is a soft gate: the PDF is a static file, so its URL works for anyone
 * who has it. The gate is that the site never links it before the form.
 */
const PaperGate: React.FC<Props> = ({ slug, title, file }) => {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const addr = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(addr)) return;
    setState('sending');
    identifyVisitor(addr, { paper_requested: slug, source: `paper ${slug}` });
    track('Paper Requested', { slug });
    const ok = await submitLead({ kind: 'paper', email: addr, source: slug });
    setState(ok ? 'done' : 'error');
  };

  if (state === 'done') {
    return (
      <a
        href={file}
        onClick={() => track('Paper Downloaded', { slug })}
        className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-sm font-bold text-ink-900 transition-all hover:brightness-90"
      >
        <FileText size={15} /> Download the PDF
      </a>
    );
  }

  return (
    <form onSubmit={submit} className="flex w-full flex-wrap items-center gap-2">
      <label htmlFor={`paper-email-${slug}`} className="sr-only">
        Your work email, to get {title}
      </label>
      <input
        id={`paper-email-${slug}`}
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@company.com"
        className="h-10 w-56 rounded-full border border-white/15 bg-white/5 px-4 text-sm text-white placeholder:text-white/40 focus:border-accent focus:outline-none"
      />
      <button
        type="submit"
        disabled={state === 'sending'}
        className="inline-flex h-10 items-center gap-2 rounded-full bg-accent px-4 text-sm font-bold text-ink-900 disabled:opacity-60"
      >
        <Mail size={15} /> {state === 'sending' ? 'Sending…' : 'Get the PDF'}
      </button>
      {state === 'error' && (
        <span className="text-sm text-red-300">Could not record that. Try again in a moment.</span>
      )}
    </form>
  );
};

export default PaperGate;
