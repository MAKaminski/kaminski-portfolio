// PRERENDER CONTRACT — scripts/prerender.js slices this file between
//   `export const papers: Paper[] =`  and  `export const getPaper`
// and evaluates the slice as plain JavaScript. Inside the array literal:
//   no imports, no identifiers from other modules, no `as const`,
//   no enums / satisfies / type assertions, no template literals that
//   interpolate anything — plain string, number, boolean, array and
//   object literals only.
// Helpers and anything clever go BELOW the `export const getPaper` sentinel.

export interface PaperFinding {
  /** The claim, carrying its unit. */
  metric: string;
  /** One sentence of context so the number is never free-floating. */
  detail: string;
}

export interface Paper {
  slug: string;
  title: string;
  /** One line under the title. */
  subtitle: string;
  /** ISO date the PDF was published. Exactly one paper per date. */
  date: string;
  /** Page count of the PDF, so the reader knows the commitment. */
  pages: number;
  /** <=160 chars. Doubles as the meta description on the index. */
  abstract: string;
  /** Under /docs/papers. The whole card links here. */
  pdf: string;
  /** Social card under /images/papers. Optional. */
  image?: string;
  /** Three to five, each sourced in the PDF itself. */
  findings: PaperFinding[];
  /** Where the underlying work lives: repos, live URLs, essays. */
  sources: { label: string; href: string }[];
  tags: string[];
  /**
   * Companies and tools the paper covers, by name from src/data/articleLogos.ts.
   * Rendered as linked marks on the card.
   */
  logos?: string[];
  /**
   * Email-gated paper. `pdf` then points at the card on /papers (so every
   * consumer of `pdf` links to the gate), and `gatedFile` is the real PDF,
   * shown by PaperGate only after an email is accepted.
   */
  gated?: boolean;
  gatedFile?: string;
}

// Long-form write-ups with the arithmetic shown. Each PDF is the artifact of
// record; the essays on /writing are the short version.
export const papers: Paper[] = [
  {
    slug: 'a-second-look',
    title: 'A Second Look',
    subtitle: 'Finding the good loans the first credit model turns away',
    date: '2026-12-21',
    pages: 4,
    abstract:
      'A transformer re-checks only the loans the standard model declined. On a simulated book it adds $2.19M of lifetime income per $90.1M of applications, a 14.7% lift.',
    pdf: '/papers#a-second-look',
    gated: true,
    gatedFile: '/docs/papers/a-second-look.pdf',
    findings: [
      {
        metric: '+$2.19M lifetime income per $90.1M of applications (+14.7%)',
        detail:
          'The second look approves $7.67M of the $18.0M the standard model declined. Those loans earn $2.86M of interest after funding cost and lose $0.67M to defaults. Simulated data, stated pricing assumptions.',
      },
      {
        metric: '18.1% vs 38.5%: default rate of rescued loans vs the ones left declined',
        detail:
          '470 rescued loans against 730 still declined, on a 6,000-application holdout. The second model reads 12 months of cash flow that the bureau file does not carry.',
      },
      {
        metric: 'Three numbers size it: $18.0M declined × 42.6% rescued × 28.5% net yield',
        detail:
          'Dollars declined come from the decline file. The other two come from one back-test of the second model on historical declines.',
      },
      {
        metric: 'Approve-only is open under Regulation B; decline-on-transformer is locked',
        detail:
          'No decline depends on the second model, so no new adverse-action reasons are needed. Using it to decline waits on feature-level reason codes: a first test matched the planted cause 98.4% of the time.',
      },
    ],
    sources: [
      { label: 'NVIDIA-NeMo/Automodel PR #5361', href: 'https://github.com/NVIDIA-NeMo/Automodel/pull/5361' },
      { label: 'optbinning PR #456', href: 'https://github.com/guillermo-navas-palencia/optbinning/pull/456' },
      { label: 'CFPB Circular 2022-03', href: 'https://www.consumerfinance.gov/compliance/circulars/circular-2022-03-adverse-action-notification-requirements-in-connection-with-credit-decisions-based-on-complex-algorithms/' },
    ],
    tags: ['Credit underwriting', 'Transformers', 'Regulation B', 'XGBoost', 'Reason codes'],
  },
  {
    slug: 'when-caching-meets-routing',
    title: 'When Caching Meets Routing',
    subtitle: 'A cache-aware cost model for selective frontier-model routing in multi-turn voice agents',
    date: '2026-09-28',
    pages: 6,
    abstract:
      'Per-turn routing from Opus 5.5 to Haiku 4.5 saves 51.3% at list prices but 9.2% once prompt caching is modeled. Routing to Sonnet 5.5 raises cost 15.5%.',
    pdf: '/docs/papers/when-caching-meets-routing.pdf',
    image: '/images/papers/og-when-caching-meets-routing.png',
    findings: [
      {
        metric: '51.3% → 9.2%: per-turn routing savings once caching is modeled',
        detail:
          'Opus 5.5 to Haiku 4.5 at baseline: 12 turns, a 6,000-token cached prefix, 20% hard turns. Caching alone had already cut frontier-only cost 78.8%, from $0.3865 to $0.0819 per conversation.',
      },
      {
        metric: '−15.5%: routing to Sonnet 5.5 raises cost',
        detail:
          'Sonnet 5.5 reads its cache at the same $0.20/MTok as Opus 5.5, so the cache re-writes routing forces outweigh the cheaper output. The list-price model predicts 33.8% savings.',
      },
      {
        metric: '40.2 points: how far the list-price model overstates savings',
        detail:
          'Median across 600 Monte Carlo scenarios: 46.7% predicted, 6.5% simulated (90% interval −3.4% to 18.3%). Routing loses money in 16.2% of scenarios.',
      },
      {
        metric: '70.0% cheaper when the whole conversation runs on Haiku 4.5',
        detail:
          'Route at the granularity of the cache, not the turn. With 18.4% of baseline conversations free of hard turns, a perfect conversation-level classifier caps savings near 12.9%.',
      },
    ],
    sources: [
      { label: 'Model + LaTeX source (zip)', href: '/docs/papers/when-caching-meets-routing-source.zip' },
      { label: 'Field note: prompt cache floors are per-model', href: '/writing/prompt-cache-floors-are-per-model' },
      { label: 'Anthropic pricing', href: 'https://platform.claude.com/docs/en/about-claude/pricing' },
    ],
    tags: ['LLM routing', 'Prompt caching', 'Voice agents', 'Cost model', 'Monte Carlo'],
    logos: ['Claude', 'Anthropic API', 'Python'],
  },
  {
    slug: 'sites-that-differ-by-data-not-code',
    title: 'Sites That Differ by Data, Not Code',
    subtitle: 'A five-minute contract for trade-business websites, and the gates that make it honest',
    date: '2026-09-23',
    pages: 8,
    abstract:
      'A generator builds a lead-gen site for a trade business from one intake file, deploys it to the edge and verifies it live in 46.5 s. The content is the part that does not fit in five minutes yet.',
    pdf: '/docs/papers/sites-that-differ-by-data-not-code.pdf',
    image: '/images/papers/og-sites-that-differ-by-data-not-code.png',
    findings: [
      {
        metric: '46.5 s from template to verified live site',
        detail:
          'Measured 2026-09-21: database 2.2, bot-check widget 0.3, build 1.3, repo from template 17.6, deploy 11.2, verify 13.8. Content generation for a new business is the unproven half of the five-minute contract.',
      },
      {
        metric: '1,613 → 10,000+ words after the first launch was destroyed',
        detail:
          'The first site scored 21% of a reference site on content. The fix went into the kit, not the site; rewritten fixtures score 92+ where the reference scores 75.9.',
      },
      {
        metric: 'Three live-deploy defects invisible in the local build',
        detail:
          'A 307 on every internal link, pages 404ing while the home page was up, and a lead endpoint that accepted unverified leads for the width of one deploy step. Each is now a gate.',
      },
      {
        metric: 'Zero fabricated trust content, enforced by the schema',
        detail:
          'Reviews and credentials require client-supplied provenance; unsupplied hours, addresses and licence claims are omitted from the page and the JSON-LD, never inferred.',
      },
    ],
    sources: [
      { label: 'Field note: the statute rewrote the product', href: '/writing/the-statute-rewrote-the-product' },
      { label: 'Case study', href: '/projects/trade-site-generator' },
    ],
    tags: ['Astro', 'Cloudflare Workers', 'D1', 'Generators', 'SEO'],
    logos: ['Cloudflare'],
  },
  {
    slug: 'one-database-many-connectors',
    title: 'One Database, Many Connectors',
    subtitle: 'An operating system for a small services business, and the agent desk that works its own queue',
    date: '2026-09-22',
    pages: 7,
    abstract:
      'A six-person maintenance company runs on one Postgres database, a static page and twelve serverless functions, with the rule that no tool ever talks to another tool. Three production incidents and the hand-over rule for an agent with a queue.',
    pdf: '/docs/papers/one-database-many-connectors.pdf',
    image: '/images/papers/og-one-database-many-connectors.png',
    findings: [
      {
        metric: '2,493 accounts → a 62 KB query string → a 400 that took a whole tab down',
        detail:
          'An optional Call button filtered the CRM mirror by every id on the board. The fix that matters: an optional feature can no longer fail the page it decorates. It returns empty and logs.',
      },
      {
        metric: '0 of 585 jobs carried a lead source; 72% of customers carry a phone',
        detail:
          'So paid-ad attribution matches on the last ten digits of the phone first, then email, and reports a funnel with null cost metrics until a denominator exists.',
      },
      {
        metric: '9 of 10 agent-owned tasks had no step the agent could take',
        detail:
          'They were parked as blocked, where nobody looks. The rule changed: hand the task to the person who holds the system, with the click path in the notes.',
      },
      {
        metric: 'Twelve serverless functions, all in use',
        detail:
          'The free plan’s cap is treated as a design pressure. Each shared endpoint is documented at the point of use with the same sentence, so the next person knows what to unbundle.',
      },
    ],
    sources: [
      { label: 'Case study', href: '/projects/transparent-maintenance-os' },
      { label: 'Field note: guard jobs are free', href: '/writing/guard-jobs-are-free' },
    ],
    tags: ['Supabase', 'Vercel', 'Agents', 'Operations', 'Attribution'],
    logos: ['Transparent Maintenance', 'Supabase', 'Vercel'],
  },
  {
    slug: 'the-demand-instrument',
    title: 'The Demand Instrument',
    subtitle: 'Nine ideas on one template, and the three ways a validation test gets misread',
    date: '2026-09-21',
    pages: 6,
    abstract:
      'Nine business ideas on nine landing pages built from one template, each with a pass/fail bar set before the traffic. The instrument, the funnel plumbing most templates get wrong, and a read model that refuses three misreads.',
    pdf: '/docs/papers/the-demand-instrument.pdf',
    image: '/images/papers/og-the-demand-instrument.png',
    findings: [
      {
        metric: 'One hosting project per launch; everything else shared, joined by one slug',
        detail:
          'Analytics, database, payments and scheduling are one account each. Running ten ideas costs roughly what running one does, and every launch stays comparable in a single view.',
      },
      {
        metric: 'Bars from 6 to 48 costly actions, set before the test',
        detail:
          'A booked call needs 6 of 400 views; a qualified email needs 32 to 48 of 800. The cheaper the proof, the higher the rate it has to clear.',
      },
      {
        metric: 'The webhook is the truth for purchase_completed',
        detail:
          'A browser event is spoofable, is missed when the tab closes before the redirect, and double-counts revenue when both fire. The browser’s distinct id rides through checkout so the server event lands on the same person.',
      },
      {
        metric: 'An unauthorised token gets zero rows from the database',
        detail:
          'Registration is open, so authorisation lives in Postgres: an allowlist table with deny-all row security and a definer-rights function with a pinned search path. No privileged key is deployed.',
      },
    ],
    sources: [
      { label: 'MAKaminski/launch-template', href: 'https://github.com/MAKaminski/launch-template' },
      { label: 'The Demand Test', href: 'https://ten-experiments.vercel.app' },
    ],
    tags: ['Next.js', 'PostHog', 'Supabase', 'Stripe', 'Validation'],
    logos: ['Next.js', 'PostHog', 'Supabase', 'Stripe'],
  },
];

export const getPaper = (slug: string): Paper | undefined => papers.find((p) => p.slug === slug);

/** Newest paper's date — feeds the /papers lastmod. */
export const latestPaperDate = (): string => papers[0]?.date ?? '';

// Exactly one paper per calendar date, same rule as articles.ts.
const seenPaperDates = new Map<string, string>();
for (const p of papers) {
  const prior = seenPaperDates.get(p.date);
  if (prior) throw new Error(`papers.ts: "${p.slug}" and "${prior}" share the date ${p.date}`);
  seenPaperDates.set(p.date, p.slug);
}
