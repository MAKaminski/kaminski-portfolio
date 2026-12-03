// PRERENDER CONTRACT — scripts/prerender.js slices this file between
//   `export const projects: Project[] =`  and  `export const getProject`
// and evaluates the slice as plain JavaScript. Inside the array literal:
//   no imports, no identifiers from other modules, no `as const`,
//   no enums / satisfies / type assertions, no template literals that
//   interpolate anything — plain string, number, boolean, array and
//   object literals only.
// Helpers and anything clever go BELOW the `export const getProject` sentinel.

export interface ProjectOutcome {
  /** The claim, carrying its unit. "1,245 static pages from 1,180 records" */
  metric: string;
  /** One sentence of context, so the number is never free-floating. */
  detail: string;
  /**
   * REQUIRED. Where a reader verifies the number: a /writing slug, a /clips
   * slug, a repository, a live URL, or a statutory cite.
   *
   * This field is the whole point of the type. An outcome with nowhere to
   * check it is the kind of claim this site was previously full of
   * ("300%+ ROI", "98%+ satisfaction") and it does not ship again.
   */
  source: string;
  /** Human label for the source link. */
  sourceLabel: string;
}

export interface ProjectArtifact {
  /** 'essay' | 'clip' | 'repo' | 'live' | 'doc' */
  kind: string;
  label: string;
  href: string;
}

/**
 * The company a case study was built for, when it is public. Leave it off for
 * anonymized work: the regulated-lender study must never name its employer.
 */
export interface ProjectCompany {
  name: string;
  href: string;
  /** Square mark under /images/logos, 64px (2x of its 32px box). */
  logo: string;
}

export interface Project {
  slug: string;
  title: string;
  /** One sentence, <=160 chars. Doubles as the meta description. */
  summary: string;
  /** ISO date the work shipped. Sorts the index; feeds datePublished. */
  date: string;
  /** 'flagship' | 'case-study' */
  tier: string;
  /** "Regulated consumer lending", "Market structure", "Knowledge graphs" */
  domain: string;
  /** First person, specific verbs. This is the field a reader scans for
   *  "what did HE actually do", as distinct from what the team did. */
  role: string;
  /** HTML. The situation, and why it was hard. */
  problem: string;
  /** The hard limits the solution had to live inside. */
  constraints: string[];
  /** Concrete artifacts that now exist. */
  whatShipped: string[];
  outcome: ProjectOutcome[];
  /** Set when the shareable outcome is still pending. Renders as an explicit
   *  "not yet shareable" note instead of an invented number. */
  outcomePending?: string;
  artifacts: ProjectArtifact[];
  stack: string[];
  image?: string;
  imageAlt?: string;
  company?: ProjectCompany;
  /** Stack marks for the /projects card, by name from src/data/articleLogos.ts. */
  logos?: string[];
  /** Author-controlled long-form HTML. Same contract as Article.body. */
  body: string;
}

export const projects: Project[] = [
  {
    slug: 'lineage',
    title: 'Lineage — git log --graph for Research Papers',
    summary:
      'Swap arxiv.org for lineage-graph.vercel.app in any paper link and see the idea branches that merged into it, who they came from, and what each one owns.',
    date: '2026-12-03',
    tier: 'case-study',
    domain: 'Research tools · Citation graphs',
    role:
      'I set the idea (a paper as a commit history), the scoring rules, the rule that no model sits on the request path, and the storage and cost limits. The app, CLI, tests and the tour video were built with Claude Code against that contract.',
    problem: `
<p>We started by reading up on memory as a model (MeMo, arXiv 2605.15156) and kept asking the
same question about every paper: where did this idea actually come from? A reference list answers
that badly. It is flat, alphabetical or numbered, and gives a 1993 textbook the same line as the
paper the method is built on.</p>
<p>Citation data already says more than that. Semantic Scholar marks which references are
influential and which are cited for methodology, and which references cite each other. Put those
together and the references stop being a list and become branches of ideas merging over time,
which is exactly what <code>git log --graph</code> draws for code.</p>`,
    constraints: [
      'No AI model on the request path: every number on screen is a rule step a reader can recompute.',
      'Free to run on one Vercel Hobby project with no database.',
      'Semantic Scholar allows about one request per second, so each paper is scraped once and stored, never re-scraped on every view.',
      'A brand-new paper must still work the moment someone pastes its link.',
    ],
    whatShipped: [
      'A web app: paste an arXiv link (or swap the host in the URL) for log --graph, blame and stakes views, with a replay that grows the graph year by year.',
      'Author timelines: type a researcher\'s name and get every work on one timeline; each arXiv paper opens its own lineage.',
      'Scrape-once storage (one private Vercel Blob object per paper) behind a one-day CDN cache, and an OpenAlex fallback for papers Semantic Scholar has not parsed yet.',
      'A CLI with the same commands as the ⌘K palette, generated from one command registry.',
      'A one-minute narrated tour video on the homepage, recorded from the live site by a script in the repo.',
    ],
    outcome: [
      {
        metric: '223 ms for a stored paper vs 5,320 ms for its first scrape',
        detail:
          'Measured 2026-12-02 on the same paper. After the first view the graph is rebuilt from storage by rules in about 5 ms, with zero upstream calls.',
        source: 'https://github.com/MAKaminski/lineage/blob/main/ARCHITECTURE.md',
        sourceLabel: 'Operating envelope',
      },
      {
        metric: '0 model calls; 124 of 124 unit tests passing',
        detail:
          'Points = 1 + 2 if influential + 1 if cited for methodology; a branch\'s stake is its share of the points. The tests cover each rule step, both API clients and the API contract.',
        source: 'https://lineage-graph.vercel.app/about',
        sourceLabel: 'Method, with the arithmetic',
      },
      {
        metric: 'Attention Is All You Need: 41 references, 5 branches, one owns 61%',
        detail:
          'The neural machine translation branch holds 61.4% of the paper\'s influence points, and the paper\'s concentration index (HHI) is 0.41.',
        source: 'https://lineage-graph.vercel.app/abs/1706.03762?tab=stakes',
        sourceLabel: 'Open the stakes view',
      },
    ],
    outcomePending:
      'Usage is not reported yet: author timelines and the tour shipped on 2026-12-03.',
    artifacts: [
      { kind: 'live', label: 'lineage-graph.vercel.app', href: 'https://lineage-graph.vercel.app' },
      { kind: 'live', label: 'Watch the one-minute tour', href: 'https://lineage-graph.vercel.app/#tour' },
      { kind: 'repo', label: 'MAKaminski/lineage', href: 'https://github.com/MAKaminski/lineage' },
      { kind: 'doc', label: 'Architecture: ERD, sequences, envelope', href: 'https://github.com/MAKaminski/lineage/blob/main/ARCHITECTURE.md' },
    ],
    stack: ['TypeScript', 'Next.js', 'Vercel Blob', 'Semantic Scholar API', 'OpenAlex', 'Playwright', 'Vitest'],
    image: '/images/projects/lineage-graph.webp',
    imageAlt:
      'Lineage showing Attention Is All You Need as a git graph: five coloured idea branches merging into the paper, with a stats row and the selected reference on the right.',
    logos: ['TypeScript', 'Next.js', 'Claude Code'],
    body: `
<h2>Try it</h2>
<p>Change <code>arxiv.org</code> to <code>lineage-graph.vercel.app</code> in any paper link, or open
<a href="https://lineage-graph.vercel.app/abs/1706.03762">Attention Is All You Need</a> and press
<kbd>r</kbd> to replay its history. For a person, try
<a href="https://lineage-graph.vercel.app/author/A5103024730">Ashish Vaswani</a>: 60 works from 2006
to 2026, 27 of them on arXiv, each one a click away from its own lineage.</p>

<h2>Where the numbers come from</h2>
<p>Two Semantic Scholar calls per new paper: the references (with citing sentences, citation type
and the influential flag), then which of those references cite each other. Each reference's parent
is the most recent earlier reference it cites, and the parent chains are the branches. Blame credits
each reference's points to its authors and prints the formula next to every name. When Semantic
Scholar has a paper but no references, they come from OpenAlex instead.</p>

<h2>Fun stuff for scholar geeks</h2>
<p>It is free and open source. Paste the paper you are reading this week and see what went into
making it.</p>`,
  },

  {
    slug: 'compliance-reviewed-agent',
    title: 'A Compliance-Reviewed AI Agent in Regulated Lending',
    summary:
      'Took an AI agent capability from prototype through security, legal, and compliance review into production at a regulated consumer lender.',
    date: '2026-08-16',
    tier: 'flagship',
    domain: 'Regulated consumer lending',
    role:
      'I owned the agent capability end to end: the architecture, the tool surface the model was allowed to call, the evidence design that got it through legal and compliance review, and the approval gates on irreversible actions. Engineering built alongside me; the review strategy, the retention decision, and the control design were mine.',
    problem: `
<p>An AI agent that touches a consumer-lending decision is not a model problem. It is an
evidence problem. The organisation can be entirely satisfied that the agent works and
still be unable to ship it, because nobody can produce the artifact a regulator would ask
for eighteen months later.</p>
<p>The moving target made it worse. On May 12, 2025 the CFPB withdrew 67 guidance
documents in a single Federal Register notice &mdash; 8 policy statements, 7 interpretive
rules, 13 advisory opinions, and 39 others. Two of them were the circulars telling lenders
how adverse-action notices had to work when a complex algorithm made the decision. Not one
word of the underlying duty changed: ECOA still requires a statement of specific reasons,
and Regulation B still defines what "specific" means.</p>`,
    constraints: [
      'Guidance is the most volatile layer in the stack and the easiest to mistake for the requirement — the design had to hold when guidance was withdrawn underneath it.',
      'Every agent decision needs a reason string traceable to the component that actually made the decision, not a plausible reconstruction generated after the fact.',
      'Trace retention had to survive the full adverse-action dispute window, not the 30-day default most agent logging ships with.',
      'Irreversible actions could not be model-discretionary.',
      'Review had to satisfy three separate functions — security, legal, and compliance — each with its own definition of sufficient evidence.',
    ],
    whatShipped: [
      'An agent capability running in production inside a regulated consumer lender.',
      'A tool surface designed so the model can only take actions the control design permits, with human approval gates on everything irreversible.',
      'A trace and retention design built to a 120-day floor derived from the statutory dispute window rather than from logging defaults.',
      'An eval harness that treats every instruction-file edit as a deploy requiring evidence.',
      'The written record that carried the capability through security, legal, and compliance review.',
    ],
    outcome: [
      {
        metric: '120-day trace retention floor',
        detail:
          'Derived from the adverse-action dispute window rather than from a logging default. Most agent logging ships at 30 days, which expires before the evidence is ever requested.',
        source: '/writing/shipping-an-ai-agent-through-compliance-review',
        sourceLabel: 'Read the full write-up',
      },
      {
        metric: '67 guidance documents withdrawn, zero design changes required',
        detail:
          'Building against the statute rather than against guidance meant the May 2025 CFPB withdrawal — which removed both circulars covering algorithmic adverse-action notices — did not invalidate the control design.',
        source: '/writing/shipping-an-ai-agent-through-compliance-review',
        sourceLabel: 'Read the full write-up',
      },
      {
        metric: 'An approval path where there had not been one',
        detail:
          'The capability now has a documented route through security, legal and compliance review that a later one can follow. Before this, no agent capability at the company had been through all three.',
        source: '/writing/shipping-an-ai-agent-through-compliance-review',
        sourceLabel: 'How the review was framed',
      },
      {
        metric: 'Reasons emitted by the deciding component, not reconstructed',
        detail:
          'A reason string generated after the fact by a model that did not make the decision is a plausible narrative, not a statement of specific reasons. The tool surface carries the reason out of the component that actually decided.',
        source: '/writing/shipping-an-ai-agent-through-compliance-review',
        sourceLabel: 'Why the reason string has to come from the decision',
      },
      {
        metric: 'Irreversible actions moved behind a human gate',
        detail:
          'Anything the agent cannot undo is not model-discretionary. That is a design property of the tool surface rather than a policy asking the model to behave.',
        source: '/writing/shipping-an-ai-agent-through-compliance-review',
        sourceLabel: 'Read the full write-up',
      },
    ],
    // TODO(michael): the adoption and impact numbers are the one thing this page
    // cannot source from anything already published. To close it, supply:
    //   1. what the agent actually does, in one sentence that clears disclosure
    //   2. when it went live, and over what period it has been running
    //   3. rollout scope — internal users, teams, or volume, if shareable
    //   4. any measured result (review time, handle time, error rate, deflection)
    //   5. which review groups signed off, by function rather than by name
    // Until then this renders as an explicit gap, not an invented number.
    outcomePending:
      'Deployment figures — rollout scope, volume and measured operational results — will be added here as they clear publication review. Everything above is publishable now.',
    artifacts: [
      {
        kind: 'essay',
        label: 'Shipping an AI Agent Through Compliance Review in Regulated Lending',
        href: '/writing/shipping-an-ai-agent-through-compliance-review',
      },
      {
        kind: 'essay',
        label: 'Statistical Gating for Agent Instruction Changes',
        href: '/writing/statistical-gating-for-agent-instruction-changes',
      },
      {
        kind: 'doc',
        label: 'ECOA / Regulation B — statement of specific reasons',
        href: 'https://www.consumerfinance.gov/rules-policy/regulations/1002/9/',
      },
    ],
    stack: ['Python', 'TypeScript', 'Model Context Protocol', 'PostgreSQL', 'Eval harness'],
    logos: ['Python', 'TypeScript', 'MCP', 'PostgreSQL'],
    image: '/images/essays/fig1-retention-floor.png',
    imageAlt:
      'Chart of the trace retention floor: a 30-day default log expiring well before the 120-day adverse-action dispute window closes.',
    body: `
<h2>By the numbers</h2>
<p>Retention floor: 120 days. Logging default it replaces: 30 days. Guidance documents
withdrawn on 12 May 2025: 67 — 8 policy statements, 7 interpretive rules, 13 advisory
opinions and 39 others. Circulars covering algorithmic adverse-action notices in that
withdrawal: 2. Design changes required as a result: 0. Review functions that had to sign
off: 3 — security, legal and compliance.</p>

<h2>Guidance is the layer that moves. Write against the layer that doesn't.</h2>
<p>The single most useful rule from this work: design the agent against the statute and
against the evidence it will have to produce. Guidance is the most volatile layer in the
stack and the easiest one to mistake for the requirement.</p>

<h2>The review is an evidence problem, not a model problem</h2>
<p>Security, legal, and compliance were not asking whether the model was good. They were
asking what artifact exists, where it lives, how long it survives, and who can produce it
under request. Reframing the work around that question is what moved it.</p>

<h2>The reason string has to come from the thing that made the decision</h2>
<p>A reason generated after the fact by a model that did not make the decision is not a
statement of specific reasons. It is a plausible narrative. The tool surface had to carry
the reason out of the deciding component itself.</p>

<h2>Counting is a compliance control</h2>
<p>Wherever a control depends on a count, the count is where the bug will be. That is not
a maxim &mdash; it is the failure I went looking for and found.</p>
<figure>
<img src="/images/essays/fig2-counter-bug.png" width="920" height="520" loading="lazy"
     alt="The counter bug: a control whose threshold depends on a count, and the off-by-one that let events past it.">
<figcaption>The counting defect, drawn out. A control that depends on a count inherits every
bug in that count &mdash; and the count is rarely the thing anyone reviews.</figcaption>
</figure>

<p><em>The organisation is described here as "a regulated consumer lender" throughout.
The design decisions are mine to discuss; the deployment specifics are not.</em></p>`,
  },

  {
    slug: 'goodwill-mcp',
    title: 'goodwill-mcp — Log a Donation From a Receipt Photo, Get Form 8283 Rows at Year End',
    summary:
      'An open-source MCP server: Claude reads the receipt and item photos, deterministic rules price the items and roll the year into Form 8283 Section A rows.',
    date: '2026-11-11',
    tier: 'case-study',
    domain: 'Personal finance · MCP tools',
    role:
      'I set the scope (four tools, no model calls in the server), the tax rules the code enforces, and the line between what the model reads and what code decides. The server, tests and release pipeline were built with Claude Code against that contract in one session.',
    problem: `
<p>Noncash donations are where a lot of people leave deductions on the table or claim them badly.
The charity's receipt carries no dollar value, so the donor sets fair market value, keeps the
paper trail and, once the year's noncash total passes $500, files Form 8283. The free tool many
people used for this was retired, and the habit that replaced it is a shoebox of receipts.</p>
<p>The $500 figure is also widely misread as a per-receipt cap. On Form 8283 it only decides
whether three columns are required, and similar items are grouped for the whole year, so capping
each receipt gives up deduction without saving any paperwork. The line that does bite is $5,000
per group of similar items, where a qualified appraisal becomes mandatory.</p>`,
    constraints: [
      'The server makes no model calls. Claude reads the photos; pricing, thresholds and Form 8283 grouping are pure functions.',
      'It reports fair market value donated, never tax saved: noncash gifts only help itemizers.',
      'Items below good used condition are left out, because the IRS disallows them.',
      'Everything stays on the user\'s machine: one SQLite file and a folder of receipt photos.',
      'Not affiliated with Goodwill Industries; prices come from the ranges Goodwill publishes, with the source in the file.',
    ],
    whatShipped: [
      'Four MCP tools from one registry: intake_open, donation_create, donation_update, donation_report. The same commands run on a CLI with --json.',
      'A SQLite ledger with eight linked tables, a receipt-photo archive keyed by SHA-256 and an append-only revision history.',
      'Form 8283 Section A rows grouped by similar items, $500 and $5,000 flags with a $4,000 early warning, and paste-ready text for a charity\'s donor portal.',
      'A one-click .mcpb bundle for Claude Desktop, a tag-driven release workflow to npm, and CI on Linux and macOS.',
    ],
    outcome: [
      {
        metric: '13 of 13 end-to-end tests passing, including the MCP server over stdio',
        detail:
          'The suite drives the real CLI and server: HEIC rejection, condition rules, duplicate receipts, the guide ceiling, Form 8283 grouping, the appraisal warning and voiding.',
        source: 'https://github.com/MAKaminski/goodwill-mcp/blob/main/test/cli.test.mjs',
        sourceLabel: 'Test suite',
      },
      {
        metric: '$0 server cost; about $0.044 per logged donation in model tokens (estimate)',
        detail:
          'Three photos at roughly 1,600 tokens each plus 2,200 of prompt, two model calls, priced at Sonnet rates with the second call cached. The server itself runs no model.',
        source: 'https://github.com/MAKaminski/goodwill-mcp/blob/main/docs/PROPOSAL.md',
        sourceLabel: 'Proposal, cost section',
      },
      {
        metric: 'One Form 8283 line for a whole year of clothing',
        detail:
          'Two donations, 462 items, three kinds of clothing roll into a single Section A row with date contributed "Various" and method "Thrift shop value".',
        source: 'https://github.com/MAKaminski/goodwill-mcp#what-it-looks-like',
        sourceLabel: 'README sample output',
      },
    ],
    outcomePending:
      'Downloads and installs are not reported yet: v0.1.0 shipped on 2026-11-11.',
    artifacts: [
      { kind: 'repo', label: 'MAKaminski/goodwill-mcp', href: 'https://github.com/MAKaminski/goodwill-mcp' },
      { kind: 'live', label: 'Download v0.1.0 for Claude Desktop', href: 'https://github.com/MAKaminski/goodwill-mcp/releases/latest' },
      { kind: 'doc', label: 'Architecture: sequence, layers, ERD', href: 'https://github.com/MAKaminski/goodwill-mcp/blob/main/ARCHITECTURE.md' },
    ],
    stack: ['TypeScript', 'Node.js', 'MCP SDK', 'SQLite', 'Zod', 'GitHub Actions'],
    logos: ['TypeScript', 'Claude'],
    body: `
<h2>By the numbers</h2>
<p>Tools: 4. CLI commands: 6. Tables: 8. Price-guide categories: 49. End-to-end tests: 13.
Server cost per donation: $0. Model cost per donation: about $0.044 on Sonnet (estimate).
Form 8283 trigger: noncash total over $500 for the year. Appraisal trigger: one group of similar
items over $5,000 for the year.</p>

<h2>Where the model stops and code starts</h2>
<p>Claude is good at reading a crumpled receipt and counting blouses in a photo. It should not be
the thing that decides whether a line crosses $5,000. So the split is hard: the host model fills a
typed draft, and the server validates every field, prices from a versioned guide, refuses a value
above the guide's high end without a written reason, and computes every threshold. A wrong model
read becomes a validation error, not a wrong tax form.</p>

<h2>Install</h2>
<p>Claude Desktop: download the .mcpb from the latest release and double-click it. Claude Code or
any other MCP client: clone the repository and follow the README. Drop the receipt and item photos
in a folder and say "log my drop-off."</p>`,
  },

  {
    slug: 'trade-site-generator',
    title: 'Sites That Differ by Data, Not Code — a Generator for Trade-Business Websites',
    summary:
      'A private template and generator that builds, deploys and verifies a lead-gen website for a trade business from one intake file, with quality gates that refuse a dishonest or thin site.',
    date: '2026-09-21',
    tier: 'case-study',
    domain: 'Small-business web · generators',
    role:
      'I owned the contract (what five minutes means), the decision records, the media policy, the fabrication rules in the schema, and the verification step that decides when a deploy is allowed to call itself live. The kit, the gates and the two client sites were built with an agent; the rules it builds against are mine.',
    problem: `
<p>A small trade business needs a website that says what it sells, where it works, takes a lead and
can be found. Built as a project, every site carries the full cost of a project, so most of them
freeze on the day the agency invoice clears. The way out is to make sites differ by data, not by
code: one kit renders every site, one validated file describes each business, and a fix to the kit
reaches every client at once.</p>
<p>The hard part is not the rendering. It is that a generator is tempted to invent the trust content
a real site has (reviews, licence numbers, hours, addresses), and that a thin site is worse than no
site once it is measured against a competitor.</p>`,
    constraints: [
      'The generator never fabricates trust content. Reviews and credentials require client-supplied provenance, in the schema, not in a style guide.',
      'Live means verified: every sitemap URL serving 200, no internal link redirecting, and a tokenless lead proven blocked before the scaffold reports success.',
      'Client data reaches the client repository only. The template never carries a database id, an image pack or a site file.',
      'A gate failing on one site is a kit finding, not a per-site waiver.',
    ],
    whatShipped: [
      'A private GitHub template (Astro on Cloudflare Workers with D1 for leads) with nine section components, token-only theming and CSS-first motion.',
      'Six fixtures (lighting, roofing, HVAC, restaurant software, real estate, full) and per-trade image-pack prompts with alt text.',
      'Scaffold and destroy scripts, a structured intake schema, a client-site harvester, a six-category SEO scorer with a reference comparison, and a site CLI.',
      'Quality gates: schema and copy lint, content depth, prose links, axe, overflow, no-JS, reduced motion, focus ring, JS budget, CLS, CTA above the fold, visitor-first UI, local Worker end-to-end, and live verify.',
      'Two client sites generated on 2026-09-21 and 2026-09-22.',
    ],
    outcome: [
      {
        metric: '46.5 s from template to verified live site',
        detail:
          'Database 2.2 s, bot-check widget 0.3 s, build 1.3 s, repository from template 17.6 s, deploy 11.2 s, verify 13.8 s. Measured 2026-09-21.',
        source: '/docs/papers/sites-that-differ-by-data-not-code.pdf',
        sourceLabel: 'White paper, section 3',
      },
      {
        metric: '21% → parity-plus on content depth',
        detail:
          'The first launched site had 1,613 words against a 7,722-word reference and was destroyed the same day. Rewritten fixtures carry 10,000 to 12,000 words and score 92+ where the reference scores 75.9.',
        source: '/docs/papers/sites-that-differ-by-data-not-code.pdf',
        sourceLabel: 'White paper, section 4',
      },
      {
        metric: 'Image generation sized to the budget: 43 s hero, 15.2 s everything else',
        detail:
          'Four settings measured on 2026-09-21; all judged usable by eye. Nine images run in parallel with harvesting and writing, so the critical path is 200 to 260 s.',
        source: '/docs/papers/sites-that-differ-by-data-not-code.pdf',
        sourceLabel: 'White paper, section 3',
      },
    ],
    outcomePending:
      'Lead volume from the generated client sites is not yet reported; both sites are days old. The full five-minute run including content generation for a new business is measured for the deploy half only.',
    artifacts: [
      { kind: 'doc', label: 'White paper: Sites That Differ by Data, Not Code (PDF)', href: '/docs/papers/sites-that-differ-by-data-not-code.pdf' },
      { kind: 'essay', label: 'Field note: the statute rewrote the product', href: '/writing/the-statute-rewrote-the-product' },
    ],
    stack: ['Astro', 'TypeScript', 'Cloudflare Workers', 'D1', 'Turnstile', 'Vitest', 'Playwright'],
    logos: ['TypeScript', 'Cloudflare'],
    image: '/images/papers/fig-time-budget.png',
    imageAlt: 'Bar chart of the five-minute contract by step, measured steps in dark grey and estimates in gold.',
    body: `
<h2>By the numbers</h2>
<p>Template to verified live site: 46.5 s. Template repository created and 101 files pushed: 5.2 s.
Local end-to-end (real Worker, local D1, no account): 3.5 s. First site's content vs the reference:
1,613 vs 7,722 words. Rewritten fixtures: 10,000 to 12,000 words, 45 to 66 validated prose links,
score 92+ vs the reference's 75.9. Image generation: 43.1 s for the hero at 1376×768, 15.2 s for
each of eight others at 1024×576 quantized. Decision records: 12.</p>

<h2>The rule in the schema</h2>
<p>Trust content requires provenance. A reviews page renders only when client-supplied reviews
exist. Unsupplied hours, addresses and coordinates are omitted from the page and from the JSON-LD,
never inferred. The copy linter refuses specific warranty, insurance and licence claims. Sites
launch honest but thinner until the client supplies the real thing.</p>

<h2>What the first live deploys got wrong</h2>
<p>Every internal link took a 307, because directory-style output made the platform redirect and
the canonical pointed at a redirecting URL. Pages returned 404 briefly while the home page was up,
because assets reach the edge seconds apart. The lead endpoint accepted unverified leads for the
width of one deploy step, because the bot-check secret was set after the code shipped. Each is now
a gate: slashless URLs with a test that fails on any redirecting link, a verify step that polls
every sitemap URL, and a secret that ships in the same Worker version as the code with a fail-closed
endpoint.</p>`,
  },

  {
    slug: 'transparent-maintenance-os',
    title: 'Transparent Maintenance OS — One Database, an Agent Desk, and Nothing Ever Deleted',
    summary:
      'The internal operating system for a six-person maintenance company: one Postgres database, a static page, twelve serverless functions, and an agent that works its own task queue twice a day.',
    date: '2026-09-18',
    tier: 'case-study',
    domain: 'Operations · agent-in-the-loop',
    company: { name: 'Transparent Maintenance', href: 'https://www.transparentmaintenance.com', logo: '/images/logos/transparent-maintenance.webp' },
    role:
      'I designed the operating model (a task is done once, a process repeats and spawns tasks, a role owns processes), the hub-not-mesh architecture, the agent desk and its hand-over rule, and the attribution design. Thirty decision records are mine; the code was built with agents against them.',
    problem: `
<p>A small services company accumulates tools faster than people: a CRM, a field-service system, a
calendar, a chat platform, an ad platform. Each is wired to the next by an automation nobody
remembers, and the question "who owes what, by when" has no single answer.</p>
<p>The constraint that shaped the answer was cost. The system had to be a thin, zero-hosting layer
over one database, which forced a rule that turned out to be the design: no tool ever talks to
another tool. They talk to the database.</p>`,
    constraints: [
      'Nothing is ever deleted. Soft delete from the UI; every change since 2026-09-11 is in the audit log with before and after values.',
      'The free hosting plan allows twelve serverless functions, and all twelve are in use.',
      'The agent desk never sends email, touches sequences, deletes, or writes to the field-service system, the calendar or the chat platform.',
      'A claim the company makes to a prospect on a call is gated by a column that defaults to false.',
    ],
    whatShipped: [
      'Roles, processes and tasks with a daily spawn job that is idempotent by construction.',
      'Read-only mirrors of the CRM, the field-service system and the ad platform, raw first and typed when read.',
      'Outlook calendar blocks for every dated task, and a real fortnight view that says so when the calendar cannot be read.',
      'A Growth tab: reactivation ranked by recovery, pipeline clocks, an events ledger with drive times, a scorecard against plan, and a weekly report card frozen on Mondays.',
      'The Claude desk: a scheduled routine that works Claude-owned tasks at 9:00 and 14:00 ET, answers into notes, opens pull requests, and hands tasks to the person who holds the system it cannot reach.',
      'A licences panel with per-row renewal windows and a voice gate for the outbound calling agent.',
    ],
    outcome: [
      {
        metric: 'A 62 KB query string, a 400, and a tab that went down',
        detail:
          '2,493 accounts on the board × 24-character ids in one filter. Fixed by paging the mirror in memory, and separately by making the optional lookup unable to fail the page it decorates.',
        source: '/docs/papers/one-database-many-connectors.pdf',
        sourceLabel: 'White paper, section 4',
      },
      {
        metric: 'Attribution by identity: 0 of 585 jobs had a lead source, 72% of customers have a phone',
        detail:
          'Ad leads match on the last ten digits of the phone first, then email. Cost metrics are null until their denominator exists, and the funnel names the rung that is holding.',
        source: '/docs/papers/one-database-many-connectors.pdf',
        sourceLabel: 'White paper, section 5',
      },
      {
        metric: '9 of 10 agent-owned tasks were parked where nobody looks',
        detail:
          'The desk now reassigns a task to the person who holds the last system in the chain, with the click path in the notes. "Blocked" means waiting on another task again.',
        source: '/docs/papers/one-database-many-connectors.pdf',
        sourceLabel: 'White paper, section 6',
      },
    ],
    outcomePending:
      'Revenue, client names, grades and licence numbers are in the system and not published. Paid-advertising lead volume is a funnel with null cost metrics as of 2026-09-14.',
    artifacts: [
      { kind: 'doc', label: 'White paper: One Database, Many Connectors (PDF)', href: '/docs/papers/one-database-many-connectors.pdf' },
      { kind: 'live', label: 'Transparent Permits (public product from the same company)', href: 'https://transparent-permits.vercel.app' },
      { kind: 'repo', label: 'TM Voice (the calling agent)', href: 'https://github.com/MAKaminski/tm-voice' },
    ],
    stack: ['Supabase', 'PostgreSQL', 'Vercel Functions', 'TypeScript', 'Microsoft Graph', 'Discord', 'Vercel AI Gateway'],
    logos: ['Supabase', 'PostgreSQL', 'Vercel', 'TypeScript'],
    image: '/images/papers/fig-identity.png',
    imageAlt: 'Bar chart: 0 percent of jobs carry a lead source, 72 percent of customers carry a phone, 13 percent carry an email.',
    body: `
<h2>By the numbers</h2>
<p>Accounts on the pipeline board: 2,493. Customers in the field-service mirror: 14,719. Completed
jobs with a lead source over twelve months: 0 of 585. Customers with a phone: 72%; with an email:
13%. Serverless functions: 12 of 12. Audit log: every change since 2026-09-11. Decision records: 30.
Agent desk runs: twice a day, six days a week.</p>

<h2>Hub, never mesh</h2>
<p>The database holds the operating model and a merged copy of what every other system knows.
Interfaces act on it, connected systems are mirrored into it, connectors move data and hold none.
A client's owner follows the CRM until someone changes it on the internal board, and then the board
owns it; one column settles the argument.</p>

<h2>A snapshot is not a move</h2>
<p>The weekly report card graded A on day one because the scorecard counted the nine snapshot rows
written when stage history began as wins. The first history row per account is a baseline, and a
moves column carries that rule into the table. Same data, zero clients won since plan start.</p>`,
  },

  {
    slug: 'genome-of-games',
    title: 'The Genome of Games — One Knowledge Base, Four Surfaces',
    summary:
      'A build that publishes 1,180 records four ways — static pages, an interactive graph, a search index, and an MCP server — in 0.39 seconds with zero dependencies.',
    date: '2026-08-23',
    tier: 'case-study',
    domain: 'Knowledge graphs · agent-facing infrastructure',
    company: { name: 'The Genome of Games', href: 'https://genome-of-games.vercel.app', logo: '/images/logos/genome-of-games.webp' },
    role:
      'I designed and built the whole pipeline: the source ontology, the build, all four output surfaces, and the MCP tool design. The decision worth copying — having the MCP server import a build artifact rather than query the site — is the one I would defend hardest.',
    problem: `
<p>A structured knowledge base that has to serve both a search engine and a model usually
ends up serving them from different code paths, and the two drift. The crawler sees one
answer, the agent gets another, and nobody notices until someone compares them
side by side.</p>
<p>The Genome of Games is an ontology of video game mechanics — 168 mechanics, 618 games,
394 companies, 4,366 recorded links, spanning 1962 to 2025. What the records describe does
not matter. The shape of the problem shows up anywhere one knowledge base has to answer to
more than one kind of consumer.</p>`,
    constraints: [
      'An agent and a crawler must never be able to return different answers for the same record.',
      'The build had to stay dependency-free and fast enough to run on every commit.',
      'Agents cannot afford a second hop — a tool response that returns a stub is a failed call, not a partial one.',
    ],
    whatShipped: [
      '1,245 static HTML pages for crawlers and humans.',
      'An interactive canvas graph of the full ontology.',
      'A 129,037-byte search index powering the site’s own search.',
      'An 8-tool Model Context Protocol server that statically imports the build artifact rather than querying the site.',
    ],
    outcome: [
      {
        metric: '1,180 records → four surfaces in 0.39 seconds',
        detail:
          'One command, zero npm dependencies, writing all four outputs from six hand-edited JSON files.',
        source: '/writing/one-knowledge-base-four-surfaces',
        sourceLabel: 'Read the full write-up',
      },
      {
        metric: '12.7× read-surface expansion',
        detail:
          '1,312,577 bytes of source becomes 16,644,215 bytes of generated read surface — and every byte of it is disposable.',
        source: '/writing/one-knowledge-base-four-surfaces',
        sourceLabel: 'Read the full write-up',
      },
      {
        metric: '7,492 links of drift on the one surface the build does not own',
        detail:
          'The measured cost of the failure mode the architecture was designed to prevent, observed on the single surface left outside it.',
        source: '/writing/one-knowledge-base-four-surfaces',
        sourceLabel: 'Read the full write-up',
      },
    ],
    artifacts: [
      {
        kind: 'live',
        label: 'genome-of-games.vercel.app',
        href: 'https://genome-of-games.vercel.app',
      },
      { kind: 'repo', label: 'Source on GitHub', href: 'https://github.com/MAKaminski/genome-of-games' },
      {
        kind: 'essay',
        label: 'One Knowledge Base, Four Surfaces',
        href: '/writing/one-knowledge-base-four-surfaces',
      },
    ],
    stack: ['Node.js', 'Model Context Protocol', 'Static site generation', 'Canvas'],
    logos: ['Node.js', 'MCP'],
    image: '/images/projects/genome-four-surfaces.svg',
    imageAlt:
      'One build writes four surfaces: six hand-edited JSON files become 1,245 static pages for crawlers, an interactive graph for humans, a 129,037-byte search index, and an 8-tool MCP server for agents — in 0.39 seconds with zero dependencies.',
    body: `
<h2>By the numbers</h2>
<p>Build time: 0.39 seconds. npm dependencies: 0. Source records: 1,180. Source files: 6
hand-edited JSON, 1,312,577 bytes. Generated read surface: 16,644,215 bytes, a 12.7×
expansion. Static HTML pages: 1,245. Search index: 129,037 bytes. MCP tools: 8. Ontology:
168 mechanics, 618 games, 394 companies, 4,366 recorded links, 1962 to 2025. Drift on the
one surface the build does not own: 7,492 links.</p>

<h2>The decision that sounds like a downgrade</h2>
<p>The MCP server does not query the site and does not read the source data. It statically
imports a 1.9 MB index that the build wrote. There is exactly one place where slugs,
lineage, and adoption edges get joined, so an agent and a crawler cannot come back with
different answers.</p>

<h2>Tool design for a consumer with no second hop</h2>
<p>A human who gets a stub clicks through. An agent that gets a stub has burned a call. So
each tool returns the whole useful object, and the tool descriptions spend their token
budget on when to call the tool rather than on what the tool contains.</p>`,
  },

  {
    slug: 'dealer-gamma-pipeline',
    title: 'A Dealer-Gamma Pipeline That Moved on Zero Trades',
    summary:
      'A dealer-gamma pipeline that recomputes option-chain levels every fifteen minutes — and the append-only write that caught it moving levels on a closed market.',
    date: '2026-08-17',
    tier: 'case-study',
    domain: 'Market structure · data pipelines',
    role:
      'I built the pipeline and the study it writes, and I found the defect. The fix was not a code change so much as an instrumentation decision: the system was already wrong, and the only reason it became visible is that I stopped letting it overwrite its own evidence.',
    problem: `
<p>The pipeline recomputes call wall, put wall, and gamma flip off the live option chain
and writes a thinkScript study the chart reloads. The first version did exactly one write:
compute, overwrite, reload.</p>
<p>It looked correct for weeks. An overwritten file has no history to argue with. The
study fires an alert when price crosses the gamma flip — so if the flip is silently
re-estimating while price stands still, the alert is firing on its own arithmetic, and
none of it is reconstructable after the fact.</p>`,
    constraints: [
      'The levels feed an alert, so a silent re-estimate is indistinguishable from a real crossing.',
      'The original design destroyed the only evidence that could have shown the problem.',
      'Any fix had to run inside the existing fifteen-minute cadence without adding a dependency.',
    ],
    whatShipped: [
      'A dealer-gamma pipeline running 33 times a day across seven underlyings at a fifteen-minute cadence.',
      'A generated thinkScript study the chart reloads in place.',
      'A per-symbol append-only CSV written alongside the study — the change that made the defect visible.',
    ],
    outcome: [
      {
        metric: 'Gamma flip walked 718.3 → 722.2 with spot pinned at 717.12',
        detail:
          'Eight consecutive writes on a closed market: put wall 710 → 700, net GEX 598 → 626 → 611, and not a single share traded. The chain re-fit and the levels moved on their own.',
        source: '/clips#levels-that-move-when-nothing-trades',
        sourceLabel: 'Watch the clip and read the transcript',
      },
      {
        metric: '33 runs per day across 7 underlyings',
        detail:
          'The cadence that made the drift frequent enough to catch once there was an append-only record to catch it in.',
        source: '/clips#levels-that-move-when-nothing-trades',
        sourceLabel: 'Watch the clip and read the transcript',
      },
    ],
    artifacts: [
      {
        kind: 'clip',
        label: 'Zero trades, and the level still moved',
        href: '/clips#levels-that-move-when-nothing-trades',
      },
    ],
    stack: ['Python', 'thinkScript', 'Option-chain data', 'CSV'],
    logos: ['Python', 'Schwab thinkorswim'],
    image: '/videos/levels-that-move-when-nothing-trades-poster.jpg',
    imageAlt:
      'Poster frame from the field clip: the QQQ gamma flip walking upward across consecutive writes while spot price stays fixed.',
    body: `
<h2>By the numbers</h2>
<p>Runs per day: 33. Underlyings: 7. Cadence: every 15 minutes. Consecutive writes over
which the levels moved: 8. Spot price across all 8: 717.12, unchanged. Gamma flip: 718.3 →
719.5 → 720.0 → 722.2, a 3.9-point walk. Put wall: 710 → 700. Net GEX: 598 → 626 → 611.
Shares traded in that window: 0.</p>

<h2>The fix was one more write</h2>
<p>Not a rewrite &mdash; an addition. A per-symbol append-only CSV next to the study. The
computation did not change at all. What changed is that the system could no longer destroy
the record of what it had done, and eight rows later the defect was obvious.</p>

<h2>Why this generalises</h2>
<p>Any process that overwrites its own output is a process whose failures are
unreconstructable by construction. That is worth more than the specific finding: the bug
had been running for weeks in a system I looked at daily.</p>`,
  },
];

export const getProject = (slug: string): Project | undefined =>
  projects.find((p) => p.slug === slug);

/**
 * Flagship first, then newest. Ordering by date alone buried the
 * compliance-reviewed agent — the single strongest hiring signal on the
 * site — three cards down.
 */
export const projectsByDate = (): Project[] =>
  projects
    .slice()
    .sort(
      (a, b) =>
        Number(b.tier === 'flagship') - Number(a.tier === 'flagship') ||
        b.date.localeCompare(a.date)
    );
