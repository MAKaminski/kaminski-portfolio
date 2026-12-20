import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, GitMerge, GitPullRequest } from 'lucide-react';
import {
  OSS_AUTHOR,
  orgFor,
  ossOrgs,
  ossPulls,
  ossSnapshotDate,
  ossTotals,
  ownerOf,
  sortPulls,
  type OssOrg,
  type OssPull,
} from '../data/openSource';
import { useSectionView } from '../hooks/useSectionView';
import { track } from '../utils/track';
import CountUp from './CountUp';

const PROFILE_PRS = `https://github.com/pulls?q=is%3Apr+author%3A${OSS_AUTHOR}+-user%3A${OSS_AUTHOR}`;

/** Rows the home page shows before "all N" links to /open-source. */
const HOME_ROWS = 6;

/**
 * Snapshot first, then /api/oss. The live answer replaces the snapshot only when
 * it is at least as long: a truncated or rate-limited response must never make
 * the page show fewer contributions than the build it shipped with.
 */
const useLivePulls = (): { pulls: OssPull[]; asOf: string; live: boolean } => {
  const [state, setState] = useState({ pulls: ossPulls, asOf: ossSnapshotDate, live: false });
  useEffect(() => {
    let cancelled = false;
    fetch('/api/oss')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((body: { pulls?: OssPull[]; fetchedAt?: string }) => {
        if (cancelled || !Array.isArray(body.pulls) || body.pulls.length < ossPulls.length) return;
        setState({ pulls: body.pulls, asOf: (body.fetchedAt ?? '').slice(0, 10) || ossSnapshotDate, live: true });
      })
      .catch(() => {
        /* The snapshot is already on screen. */
      });
    return () => {
      cancelled = true;
    };
  }, []);
  return state;
};

/** The owner's GitHub avatar for organizations; a monogram for personal accounts. */
const OrgMark: React.FC<{ org: OssOrg; size?: number }> = ({ org, size = 36 }) =>
  org.kind === 'org' ? (
    <img
      src={`https://github.com/${org.login}.png?size=${size * 2}`}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      className="rounded-lg bg-white/10"
    />
  ) : (
    <span
      aria-hidden="true"
      style={{ width: size, height: size }}
      className="grid place-items-center rounded-lg bg-white/10 font-mono text-sm font-bold text-white/80"
    >
      {org.name.slice(0, 2).toUpperCase()}
    </span>
  );

interface Props {
  /** 'home' is the compact section under the hero; 'page' is /open-source with every row. */
  placement: 'home' | 'page';
}

const OpenSource: React.FC<Props> = ({ placement }) => {
  const ref = useSectionView<HTMLElement>('open_source');
  const { pulls: all, asOf, live } = useLivePulls();
  const [owner, setOwner] = useState<string | null>(null);

  const totals = ossTotals(all);
  const sorted = useMemo(() => sortPulls(all), [all]);

  // One chip per owner, in the order of first appearance: merged owners lead.
  const owners = useMemo(() => {
    const seen = new Map<string, { org: OssOrg; merged: number; open: number }>();
    for (const p of sorted) {
      const key = ownerOf(p.repo).toLowerCase();
      const row = seen.get(key) ?? { org: orgFor(p.repo, ossOrgs), merged: 0, open: 0 };
      row[p.status === 'merged' ? 'merged' : 'open'] += 1;
      seen.set(key, row);
    }
    return Array.from(seen.values());
  }, [sorted]);

  const filtered = owner ? sorted.filter((p) => ownerOf(p.repo).toLowerCase() === owner) : sorted;
  const rows = placement === 'home' && !owner ? filtered.slice(0, HOME_ROWS) : filtered;
  const hidden = filtered.length - rows.length;

  const pick = (login: string | null) => {
    setOwner(login);
    track('OSS Org Filtered', { org: login ?? 'all', placement });
  };

  const ownerLogin = owner ? owners.find((o) => o.org.login.toLowerCase() === owner)?.org.login ?? owner : null;
  const command = ownerLogin
    ? `gh search prs --author ${OSS_AUTHOR} --owner ${ownerLogin}`
    : `gh search prs --author ${OSS_AUTHOR} -- -user:${OSS_AUTHOR}`;

  const Heading = placement === 'page' ? 'h1' : 'h2';

  return (
    <section
      ref={ref}
      id="open-source"
      className={`scroll-mt-20 border-y border-white/10 ${placement === 'page' ? 'pt-28' : ''}`}
      style={{ background: 'var(--bg)' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: the claim, the count, the owners */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/55">Open source</p>
            <Heading className="display mt-2 text-4xl md:text-6xl text-white">
              Merged to <span className="accent">main</span>, upstream
            </Heading>
            <p className="mt-4 max-w-md text-white/60">
              Pull requests into other teams' repositories: credit scorecards, data comparison,
              sanctions screening, causal discovery. Every line on the right opens the PR.
            </p>

            <div className="mt-8 flex items-end gap-6">
              <div>
                <div className="display accent text-6xl md:text-7xl">
                  <CountUp to={totals.headline} />
                </div>
                <div className="mt-2 text-sm text-white/65">{totals.headlineLabel}</div>
              </div>
              <div className="pb-1 text-sm leading-relaxed text-white/60">
                <span className="font-semibold text-white">{totals.merged}</span> merged to main
                <br />
                <span className="font-semibold text-white">{totals.open}</span> in review
                <br />
                <span className="font-semibold text-white">{totals.repos}</span> repositories
              </div>
            </div>

            <p className="mt-9 text-xs font-semibold uppercase tracking-[0.2em] text-white/55">
              Filter by maintainer
            </p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {owners.map(({ org, merged, open }) => {
                const key = org.login.toLowerCase();
                const active = owner === key;
                return (
                  <li key={key}>
                    <button
                      type="button"
                      onClick={() => pick(active ? null : key)}
                      aria-pressed={active}
                      title={org.note}
                      className={`flex items-center gap-3 rounded-2xl border px-3 py-2 text-left transition-all duration-200 hover:-translate-y-0.5 ${
                        active
                          ? 'border-accent bg-accent/[0.1]'
                          : 'border-white/10 bg-white/[0.03] hover:border-accent/60'
                      } ${merged ? '' : 'opacity-70'}`}
                    >
                      <OrgMark org={org} />
                      <span>
                        <span className="block text-sm font-semibold text-white">{org.name}</span>
                        <span className="block text-xs text-white/55">
                          {merged ? `${merged} merged` : 'in review'}
                          {merged && open ? ` · ${open} in review` : ''}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className="mt-4 max-w-md text-xs text-white/40">
              Independent contributions to public repositories. Marks are each project's GitHub
              avatar; no affiliation or endorsement is implied.
            </p>
          </div>

          {/* Right: the terminal. Every row is a link to the PR. */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-ink-800 shadow-[0_0_60px_rgba(255,245,0,0.06)]">
              <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
                <span className="h-3 w-3 rounded-full bg-white/20" />
                <span className="h-3 w-3 rounded-full bg-white/20" />
                <span className="h-3 w-3 rounded-full bg-accent" />
                <span className="ml-3 hidden truncate font-mono text-xs text-white/45 sm:inline">
                  upstream — {filtered.length} pull request{filtered.length === 1 ? '' : 's'}
                </span>
                <span className="ml-auto flex items-center gap-1.5 whitespace-nowrap font-mono text-[11px] text-white/45">
                  <span className={`h-1.5 w-1.5 rounded-full ${live ? 'bg-accent' : 'bg-white/30'}`} />
                  {live ? 'live from GitHub' : `snapshot ${asOf}`}
                </span>
              </div>

              <div className="px-4 py-4 font-mono text-[13px] leading-relaxed">
                <p className="break-all text-white/80">
                  <span className="accent">$</span> {command}
                </p>
                <ol className="mt-3 space-y-1">
                  {rows.map((p) => {
                    const merged = p.status === 'merged';
                    const Icon = merged ? GitMerge : GitPullRequest;
                    return (
                      <li key={p.url}>
                        <a
                          href={p.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() =>
                            track('OSS PR Clicked', { repo: p.repo, number: p.number, status: p.status, placement })
                          }
                          className="group/row grid grid-cols-[auto_1fr] sm:grid-cols-[auto_1fr_auto] items-start gap-x-3 rounded-lg px-2 py-1.5 -mx-2 transition-colors hover:bg-white/[0.06] focus-visible:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                        >
                          <span
                            className={`mt-0.5 inline-flex items-center gap-1.5 ${merged ? 'text-accent' : 'text-white/45'}`}
                          >
                            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                            <span className="w-[3.4rem]">{merged ? 'merged' : 'review'}</span>
                          </span>
                          <span className="min-w-0">
                            <span className="break-all text-white group-hover/row:text-accent">
                              {p.repo}
                              <span className="text-white/50">#{p.number}</span>
                            </span>
                            <span className="block truncate text-white/55" title={p.title}>
                              {p.title}
                            </span>
                            <span className="block text-white/40 sm:hidden">
                              {merged ? `${p.mergedAt} → main` : 'open'}
                            </span>
                          </span>
                          <span className="mt-0.5 hidden items-center gap-2 whitespace-nowrap text-white/40 sm:flex">
                            {merged ? (
                              <>
                                <time dateTime={p.mergedAt}>{p.mergedAt}</time>
                                <span className="hidden sm:inline">→ main</span>
                              </>
                            ) : (
                              <span>open</span>
                            )}
                            <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition group-hover/row:opacity-100" aria-hidden="true" />
                          </span>
                        </a>
                      </li>
                    );
                  })}
                </ol>
                <p className="mt-3 text-white/80">
                  <span className="accent">$</span>{' '}
                  <span className="inline-block h-4 w-2 translate-y-0.5 animate-pulse bg-accent motion-reduce:animate-none" />
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
              {placement === 'home' && (
                <Link
                  to="/open-source"
                  onClick={() => track('OSS See All Clicked', { hidden })}
                  className="inline-flex items-center gap-1 font-semibold text-accent hover:underline"
                >
                  {hidden > 0 ? `All ${filtered.length} pull requests` : 'Open-source page'}
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              )}
              <a
                href={PROFILE_PRS}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track('OSS GitHub Clicked', { placement })}
                className="inline-flex items-center gap-1 text-white/60 hover:text-white"
              >
                Same list on GitHub <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default OpenSource;
