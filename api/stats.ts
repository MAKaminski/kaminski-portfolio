/**
 * GET /api/stats — audience numbers for every site and product card, read from
 * the personal PostHog project.
 *
 * Sites: human pageviews, unique human visitors, total time on site and bot
 * pageviews, keyed by host, over four windows (24 h, 30 d, 365 d, lifetime).
 * Our own traffic is excluded everywhere; see the classification note below. Products are GitHub repositories
 * with no site of their own, so their numbers are card impressions, unique
 * viewers and outbound clicks recorded on this portfolio.
 *
 * Needs POSTHOG_PERSONAL_API_KEY (scope query:read) and POSTHOG_PROJECT_ID. With
 * either missing the endpoint answers 503 { configured: false } and the pages
 * simply hide the numbers. Optional: POSTHOG_INTERNAL_IPS (see below). Responses are cached at the edge for 15 minutes so
 * PostHog is queried at most four times an hour regardless of traffic.
 */
import { rateLimit, type ApiRequest, type ApiResponse } from './_lib/http';

const PERIODS = ['day', 'month', 'year', 'all'] as const;
export type Period = (typeof PERIODS)[number];

/** Lifetime is bounded below so every query carries the time range PostHog requires. */
const EPOCH = '2025-01-01 00:00:00';

interface SiteRow {
  /** Human pageviews: bots and our own traffic excluded. */
  views: number;
  /** Unique human visitors. */
  visitors: number;
  seconds: number;
  /** Pageviews classified as bots, shown separately, never in views. */
  bots: number;
}
interface ProductRow {
  views: number;
  visitors: number;
  clicks: number;
}
type ByPeriod<T> = Record<Period, T>;

/*
 * Every pageview is classified once, as one of three kinds:
 *
 *   internal — us. A person who has ever carried `is_internal: true` (set on a
 *              browser by visiting any site with ?ph_internal=1; lace-luxx sets it
 *              for admin users), or a request from an IP in POSTHOG_INTERNAL_IPS.
 *              Excluded from every number.
 *   bot      — posthog-js tags known crawlers `$browser_type = 'bot'` when
 *              `opt_out_useragent_filter` is on; a bot-like user agent; or a
 *              browser more than ~2 years out of date. Chrome, Edge and Firefox
 *              ship a major version every 4 weeks (Chrome 120 on 2023-12-05), so
 *              a version below 96 + weeks/4 since then is ~24 releases stale.
 *              On 2026-12-01 that caught 3,192 single-page "direct" visits to
 *              genome-of-games, each from its own IP, claiming Chrome 118-120 or
 *              Firefox 120-121. Reported as `bots`, never as visitors.
 *   human    — everything else. `views` and `visitors` count only these.
 *
 * Preview deploys, localhost and the portfolio's *.vercel.app alias are dropped
 * before classification: only we visit them.
 */

/**
 * POSTHOG_INTERNAL_IPS: comma-separated. An entry ending in ':' or '.' is a
 * prefix (a home IPv6 /64, say). Kept in the environment, not this public repo.
 * Anything but hex digits, dots and colons is discarded, so the value cannot
 * inject SQL.
 */
export const internalIpCondition = (raw = process.env.POSTHOG_INTERNAL_IPS || ''): string => {
  const parts = raw
    .split(',')
    .map((s) => s.trim())
    .filter((s) => /^[0-9a-fA-F:.]+$/.test(s));
  if (!parts.length) return '0';
  return parts
    .map((p) =>
      /[:.]$/.test(p)
        ? `startsWith(coalesce(properties.$ip, ''), '${p}')`
        : `coalesce(properties.$ip, '') = '${p}'`,
    )
    .join(' OR ');
};

const PRODUCTION_HOST = `
  properties.$host NOT LIKE '%localhost%'
  AND properties.$host NOT LIKE '%-git-%'
  AND properties.$host NOT LIKE '%-makaminski1337.vercel.app'
  AND properties.$host != 'kaminski-portfolio-1337.vercel.app'`;

const INTERNAL_PERSONS = `
  SELECT DISTINCT person_id FROM events
  WHERE timestamp >= toDateTime('${EPOCH}')
    AND toString(properties.is_internal) = 'true'`;

export const kindExpr = (ipCondition: string) => `
  multiIf(
    person_id IN (${INTERNAL_PERSONS}) OR toString(properties.is_internal) = 'true' OR (${ipCondition}),
    'internal',
    coalesce(properties.$browser_type, '') = 'bot'
      OR match(lower(coalesce(properties.$raw_user_agent, '')), 'bot|crawl|spider|headless|lighthouse|slurp')
      OR (properties.$browser IN ('Chrome', 'Microsoft Edge', 'Firefox')
          AND toInt(properties.$browser_version) < 96 + intDiv(dateDiff('day', toDateTime('2023-12-05'), timestamp), 28)),
    'bot',
    'human'
  )`;

export const siteSql = (ipCondition: string) => `
SELECT
  host,
  countIf(kind = 'human' AND timestamp >= now() - INTERVAL 1 DAY) AS d_views,
  uniqIf(person_id, kind = 'human' AND timestamp >= now() - INTERVAL 1 DAY) AS d_visitors,
  countIf(kind = 'bot' AND timestamp >= now() - INTERVAL 1 DAY) AS d_bots,
  countIf(kind = 'human' AND timestamp >= now() - INTERVAL 30 DAY) AS m_views,
  uniqIf(person_id, kind = 'human' AND timestamp >= now() - INTERVAL 30 DAY) AS m_visitors,
  countIf(kind = 'bot' AND timestamp >= now() - INTERVAL 30 DAY) AS m_bots,
  countIf(kind = 'human' AND timestamp >= now() - INTERVAL 365 DAY) AS y_views,
  uniqIf(person_id, kind = 'human' AND timestamp >= now() - INTERVAL 365 DAY) AS y_visitors,
  countIf(kind = 'bot' AND timestamp >= now() - INTERVAL 365 DAY) AS y_bots,
  countIf(kind = 'human') AS all_views,
  uniqIf(person_id, kind = 'human') AS all_visitors,
  countIf(kind = 'bot') AS all_bots
FROM (
  SELECT
    replaceRegexpOne(properties.$host, '^www\\\\.', '') AS host,
    person_id,
    timestamp,
    ${kindExpr(ipCondition)} AS kind
  FROM events
  WHERE event = '$pageview'
    AND timestamp >= toDateTime('${EPOCH}')
    AND ${PRODUCTION_HOST}
)
GROUP BY host
LIMIT 300`;

/** Time on site, from human sessions only: a session counts if any of its pageviews was human. */
export const timeSql = (ipCondition: string) => `
SELECT
  replaceRegexpOne($entry_hostname, '^www\\\\.', '') AS host,
  sumIf($session_duration, $start_timestamp >= now() - INTERVAL 1 DAY) AS d_seconds,
  sumIf($session_duration, $start_timestamp >= now() - INTERVAL 30 DAY) AS m_seconds,
  sumIf($session_duration, $start_timestamp >= now() - INTERVAL 365 DAY) AS y_seconds,
  sum($session_duration) AS all_seconds
FROM sessions
WHERE $start_timestamp >= toDateTime('${EPOCH}')
  AND $entry_hostname != ''
  AND session_id IN (
    SELECT $session_id FROM events
    WHERE event = '$pageview'
      AND timestamp >= toDateTime('${EPOCH}')
      AND ${PRODUCTION_HOST}
      AND ${kindExpr(ipCondition)} = 'human'
  )
GROUP BY host
LIMIT 300`;

/** Card impressions and clicks on this portfolio, humans only (same classification). */
export const productSql = (ipCondition: string) => `
SELECT
  properties.name AS name,
  countIf(event = 'Product Card Viewed' AND timestamp >= now() - INTERVAL 1 DAY) AS d_views,
  uniqIf(person_id, event = 'Product Card Viewed' AND timestamp >= now() - INTERVAL 1 DAY) AS d_visitors,
  countIf(event = 'Product Card Clicked' AND timestamp >= now() - INTERVAL 1 DAY) AS d_clicks,
  countIf(event = 'Product Card Viewed' AND timestamp >= now() - INTERVAL 30 DAY) AS m_views,
  uniqIf(person_id, event = 'Product Card Viewed' AND timestamp >= now() - INTERVAL 30 DAY) AS m_visitors,
  countIf(event = 'Product Card Clicked' AND timestamp >= now() - INTERVAL 30 DAY) AS m_clicks,
  countIf(event = 'Product Card Viewed' AND timestamp >= now() - INTERVAL 365 DAY) AS y_views,
  uniqIf(person_id, event = 'Product Card Viewed' AND timestamp >= now() - INTERVAL 365 DAY) AS y_visitors,
  countIf(event = 'Product Card Clicked' AND timestamp >= now() - INTERVAL 365 DAY) AS y_clicks,
  countIf(event = 'Product Card Viewed') AS all_views,
  uniqIf(person_id, event = 'Product Card Viewed') AS all_visitors,
  countIf(event = 'Product Card Clicked') AS all_clicks
FROM events
WHERE event IN ('Product Card Viewed', 'Product Card Clicked')
  AND timestamp >= toDateTime('${EPOCH}')
  AND properties.name != ''
  AND ${kindExpr(ipCondition)} = 'human'
GROUP BY name
LIMIT 100`;

const PREFIX: Record<Period, string> = { day: 'd', month: 'm', year: 'y', all: 'all' };

async function hogql(query: string): Promise<Record<string, unknown>[]> {
  const host = process.env.POSTHOG_API_HOST || 'https://us.posthog.com';
  const project = process.env.POSTHOG_PROJECT_ID;
  const key = process.env.POSTHOG_PERSONAL_API_KEY;
  const r = await fetch(`${host}/api/projects/${project}/query`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
    body: JSON.stringify({ query: { kind: 'HogQLQuery', query } }),
  });
  if (!r.ok) throw new Error(`PostHog ${r.status}`);
  const data = (await r.json()) as { columns: string[]; results: unknown[][] };
  return data.results.map((row) => Object.fromEntries(data.columns.map((c, i) => [c, row[i]])));
}

const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : Number(v) || 0);

const emptySite = (): ByPeriod<SiteRow> => ({
  day: { views: 0, visitors: 0, seconds: 0, bots: 0 },
  month: { views: 0, visitors: 0, seconds: 0, bots: 0 },
  year: { views: 0, visitors: 0, seconds: 0, bots: 0 },
  all: { views: 0, visitors: 0, seconds: 0, bots: 0 },
});
const emptyProduct = (): ByPeriod<ProductRow> => ({
  day: { views: 0, visitors: 0, clicks: 0 },
  month: { views: 0, visitors: 0, clicks: 0 },
  year: { views: 0, visitors: 0, clicks: 0 },
  all: { views: 0, visitors: 0, clicks: 0 },
});

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  if (!process.env.POSTHOG_PERSONAL_API_KEY || !process.env.POSTHOG_PROJECT_ID) {
    res.setHeader('Cache-Control', 's-maxage=300');
    res.status(503).json({ configured: false });
    return;
  }
  if (!rateLimit(req, 30, 60_000)) {
    res.status(429).json({ error: 'rate_limited' });
    return;
  }

  try {
    const ip = internalIpCondition();
    const [siteRows, timeRows, productRows] = await Promise.all([
      hogql(siteSql(ip)),
      hogql(timeSql(ip)),
      hogql(productSql(ip)),
    ]);

    const sites: Record<string, ByPeriod<SiteRow>> = {};
    for (const row of siteRows) {
      const host = String(row.host || '');
      if (!host) continue;
      const s = (sites[host] ||= emptySite());
      for (const p of PERIODS) {
        s[p].views += num(row[`${PREFIX[p]}_views`]);
        s[p].visitors += num(row[`${PREFIX[p]}_visitors`]);
        s[p].bots += num(row[`${PREFIX[p]}_bots`]);
      }
    }
    for (const row of timeRows) {
      const host = String(row.host || '');
      if (!host) continue;
      const s = (sites[host] ||= emptySite());
      for (const p of PERIODS) s[p].seconds += num(row[`${PREFIX[p]}_seconds`]);
    }

    const products: Record<string, ByPeriod<ProductRow>> = {};
    for (const row of productRows) {
      const name = String(row.name || '');
      if (!name) continue;
      const s = (products[name] ||= emptyProduct());
      for (const p of PERIODS) {
        s[p].views += num(row[`${PREFIX[p]}_views`]);
        s[p].visitors += num(row[`${PREFIX[p]}_visitors`]);
        s[p].clicks += num(row[`${PREFIX[p]}_clicks`]);
      }
    }

    res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=3600');
    res.status(200).json({ configured: true, generatedAt: new Date().toISOString(), sites, products });
  } catch (err) {
    res.setHeader('Cache-Control', 's-maxage=120');
    res.status(502).json({ configured: true, error: (err as Error).message });
  }
}
