import type { ContactIntent } from './contactExperiments';

/**
 * The three routes through the site. Each one ends at the matching contact
 * experiment (src/data/contactExperiments.ts), so a visitor's path and their
 * eventual contact intent share one key and can be compared directly.
 *
 * Expected path, per visitor type:
 *   fractional → Start here → #credit                → Contact (decisioning) / Calendar
 *   recruiter  → Start here → /projects (case study) → Contact (automation) / Calendar
 * The keys predate the credit-first pitch (fractional = decisioning, recruiter =
 * automation); they are kept so the PostHog funnels and flags carry on.
 *   reader     → Start here → /writing (article)              → Newsletter Subscribed / Contact (reader)
 *
 * `Path Selected` records the choice; `Home Section Viewed` and pageviews
 * record how far each one got. The PostHog dashboard "Portfolio: visitor
 * paths" has one funnel per path.
 */
export interface VisitorPath {
  key: ContactIntent;
  label: string;
  blurb: string;
  cta: string;
  href: string;
}

export const VISITOR_PATHS: VisitorPath[] = [
  {
    key: 'fractional',
    label: 'I want better credit decisions',
    blurb: 'Transformer models for underwriting, collections and fraud.',
    cta: 'See the credit work',
    href: '/#credit',
  },
  {
    key: 'recruiter',
    label: 'I need work automated',
    blurb: 'Case studies of AI agents shipped through review.',
    cta: 'See projects',
    href: '/projects',
  },
  {
    key: 'reader',
    label: "I'm here to read",
    blurb: 'Field notes on credit models, agent infrastructure and evals.',
    cta: 'Read the writing',
    href: '/writing',
  },
];
