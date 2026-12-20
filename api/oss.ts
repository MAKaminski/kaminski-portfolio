/**
 * GET /api/oss — upstream pull requests by github.com/MAKaminski, live from
 * GitHub's search API. The open-source section renders its committed snapshot
 * (src/data/openSource.ts) first and swaps this in when it answers, so a PR that
 * merges today is on the site within the hour without a deploy.
 *
 * Only PRs on repositories owned by someone else count, and only merged or
 * still-open ones: a PR closed without merging is not a contribution.
 *
 * GITHUB_TOKEN is optional. Without it GitHub allows 10 search requests a minute
 * per IP, and the edge cache below means this function makes at most one an hour.
 * On any failure it answers 502 and the page keeps its snapshot.
 */
import { rateLimit, type ApiRequest, type ApiResponse } from './_lib/http';
import { OSS_AUTHOR, OSS_OWN_OWNERS, type OssPull } from '../src/data/openSource';

interface SearchItem {
  number: number;
  title: string;
  html_url: string;
  state: string;
  repository_url: string;
  pull_request?: { merged_at?: string | null };
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method && req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  if (!rateLimit(req, 30, 60_000)) {
    res.status(429).json({ error: 'Slow down a moment and try again.' });
    return;
  }

  try {
    const q = encodeURIComponent(`author:${OSS_AUTHOR} type:pr -user:${OSS_AUTHOR}`);
    const headers: Record<string, string> = {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'michael-kaminski.io',
    };
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

    const r = await fetch(`https://api.github.com/search/issues?q=${q}&per_page=100&sort=created&order=desc`, {
      headers,
      signal: AbortSignal.timeout(4000),
    });
    if (!r.ok) throw new Error(`github ${r.status}`);
    const body = (await r.json()) as { items?: SearchItem[] };

    const pulls: OssPull[] = (body.items ?? [])
      .map((it) => {
        const repo = it.repository_url.replace('https://api.github.com/repos/', '');
        const mergedAt = it.pull_request?.merged_at ?? '';
        const status: OssPull['status'] | null = mergedAt ? 'merged' : it.state === 'open' ? 'open' : null;
        return status
          ? { repo, number: it.number, title: it.title, url: it.html_url, status, mergedAt: mergedAt.slice(0, 10) }
          : null;
      })
      .filter((p): p is OssPull => p !== null)
      .filter((p) => !OSS_OWN_OWNERS.includes(p.repo.split('/')[0].toLowerCase()));

    res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
    res.status(200).json({ pulls, fetchedAt: new Date().toISOString() });
  } catch (err) {
    res.status(502).json({ error: 'GitHub is not answering; the page keeps its snapshot.' });
  }
}
