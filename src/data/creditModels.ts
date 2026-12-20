// PRERENDER CONTRACT — scripts/prerender.js slices this file between
//   `export const creditSpecialties: CreditSpecialty[] =`  and  `export const transformerAdopters`
//   `export const transformerAdopters: TransformerAdopter[] =`  and  `export const LINEAGE_ORIGIN`
// and evaluates each slice as plain JavaScript. Inside the array literals:
//   no imports, no identifiers from other modules, no `as const`,
//   no enums / satisfies / type assertions, no template literals that
//   interpolate anything — plain string and number literals only.
// Helpers and anything clever go BELOW the `export const LINEAGE_ORIGIN` sentinel.

/**
 * The home page's credit section. Two rules for this file:
 *
 * 1. No employer and no product names. The home page describes specialties;
 *    the employer and its products are named on /experience only.
 * 2. Every figure in `transformerAdopters` is the publisher's own number, copied
 *    from the linked source on 2026-12-20, with the metric it was reported in.
 *    They are different metrics on different baselines and are never charted on
 *    one scale.
 */
export interface CreditSpecialty {
  key: string;
  title: string;
  body: string;
}

export interface TransformerAdopter {
  company: string;
  /** The number as published, for CountUp: prefix + to + suffix. */
  prefix: string;
  to: number;
  decimals: number;
  suffix: string;
  /** What the number measures, in the publisher's metric. */
  metric: string;
  /** One line on the model and the task. */
  note: string;
  sourceLabel: string;
  sourceUrl: string;
  /** arXiv id when the source is an arXiv paper; drives the Lineage link. */
  arxivId: string;
}

export const creditSpecialties: CreditSpecialty[] = [
  {
    key: "underwriting",
    title: "Underwriting lift",
    body: "A transformer trained on the lender's own applications and payment history, run as a second look beside the incumbent gradient-boosted model. Measured in AUC, then in approvals and dollars.",
  },
  {
    key: "sar",
    title: "SAR investigations",
    body: "Agents that work a suspicious activity case from alert to drafted narrative, with the evidence trail attached. The analyst reviews and files.",
  },
  {
    key: "cross-sell",
    title: "Digital cross-sell",
    body: "Next-best-action models that read the same event sequence and rank the next product or lending offer for each customer.",
  },
];

export const transformerAdopters: TransformerAdopter[] = [
  {
    company: "Chime",
    prefix: "+13–",
    to: 35,
    decimals: 0,
    suffix: "%",
    metric: "relative PR-AUC over production gradient-boosted trees",
    note: "One transformer over raw events replaced hand-built features in four production models, lending default among them.",
    sourceLabel: "Chime engineering",
    sourceUrl: "https://www.chime.com/newsroom/from-tabular-to-transformers-event-sequence-models-for-financial-intelligence/",
    arxivId: "",
  },
  {
    company: "Revolut",
    prefix: "+",
    to: 12.4,
    decimals: 1,
    suffix: "%",
    metric: "ROC-AUC on credit scoring (PR-AUC +130.2%)",
    note: "PRAGMA, a foundation model pre-trained on 26 million user histories and 24 billion banking events.",
    sourceLabel: "arXiv 2604.08649",
    sourceUrl: "https://arxiv.org/abs/2604.08649",
    arxivId: "2604.08649",
  },
  {
    company: "Nubank",
    prefix: "+",
    to: 1.25,
    decimals: 2,
    suffix: "%",
    metric: "relative AUC on credit default",
    note: "nuFormer, deployed to every customer in one market. The paper calls the lift three times a typical model launch.",
    sourceLabel: "arXiv 2507.23267",
    sourceUrl: "https://arxiv.org/abs/2507.23267",
    arxivId: "2507.23267",
  },
  {
    company: "Stripe",
    prefix: "59 → ",
    to: 97,
    decimals: 0,
    suffix: "%",
    metric: "card-testing attacks detected for large users",
    note: "A payments foundation model that embeds every transaction; fraud, not credit, but the same architecture.",
    sourceLabel: "Analytics India Magazine",
    sourceUrl: "https://analyticsindiamag.com/global-tech/how-stripe-used-ai-to-boost-fraud-detection-from-59-97-overnight/",
    arxivId: "",
  },
];

export const LINEAGE_ORIGIN = 'https://lineage-graph.vercel.app';

/** The same paper in Lineage: swap arxiv.org for the Lineage host. */
export const lineageUrl = (arxivId: string) => `${LINEAGE_ORIGIN}/abs/${arxivId}`;

/**
 * The attention demo's toy sequence. `e` is a 4-dimension embedding chosen by
 * hand so related events sit close together: [income, obligation, stress, size].
 * The weights on screen are computed from these in the browser, not drawn.
 */
export interface DemoEvent {
  label: string;
  amount: string;
  e: [number, number, number, number];
}

export const demoEvents: DemoEvent[] = [
  { label: 'payroll', amount: '+2,400', e: [1.6, 0.1, -0.6, 0.9] },
  { label: 'rent', amount: '−1,450', e: [0.2, 1.5, 0.1, 0.8] },
  { label: 'card', amount: '−82', e: [0.1, 0.4, 0.3, -0.7] },
  { label: 'late fee', amount: '−35', e: [-0.5, 0.6, 1.7, -0.8] },
  { label: 'overdraft', amount: '−12', e: [-0.7, 0.3, 1.6, -0.9] },
  { label: 'paydown', amount: '−600', e: [0.9, 1.1, -0.9, 0.5] },
];

/** softmax(q·k / √d) for one query row: scaled dot-product attention. */
export const attentionRow = (query: number, events: DemoEvent[] = demoEvents): number[] => {
  const d = events[query].e.length;
  const scores = events.map((k) => k.e.reduce((s, v, i) => s + v * events[query].e[i], 0) / Math.sqrt(d));
  const max = Math.max(...scores);
  const exps = scores.map((s) => Math.exp(s - max));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((x) => x / sum);
};
