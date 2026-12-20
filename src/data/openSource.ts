// PRERENDER CONTRACT — scripts/prerender.js slices this file between
//   `export const ossOrgs: OssOrg[] =`    and  `export const ossPulls`
//   `export const ossPulls: OssPull[] =`  and  `export const ossSnapshotDate`
// and evaluates each slice as plain JavaScript. Inside the array literals:
//   no imports, no identifiers from other modules, no `as const`,
//   no enums / satisfies / type assertions, no template literals that
//   interpolate anything — plain string and number literals only.
// Helpers and anything clever go BELOW the `export const ossSnapshotDate` sentinel.

/**
 * Upstream open-source work: pull requests opened as github.com/MAKaminski on
 * repositories owned by someone else. This file is the snapshot the page renders
 * first and the prerendered HTML carries; /api/oss refreshes it from GitHub at
 * runtime (see OpenSource.tsx), so a newly merged PR shows up without a deploy.
 *
 * Every row is a real PR with a working URL. Nothing here is typed from memory:
 * the snapshot was taken from GitHub's search API on the date below.
 */
export interface OssOrg {
  /** GitHub owner login, exactly as it appears in the repo path. */
  login: string;
  /** Display name. */
  name: string;
  /**
   * 'org' shows the owner's GitHub avatar; 'maintainer' is a personal account,
   * whose avatar is a photo of a person, so it gets a monogram instead.
   */
  kind: 'org' | 'maintainer';
  /** One line on what the repo is, for the hover title and the prerender. */
  note: string;
}

export interface OssPull {
  /** owner/name */
  repo: string;
  number: number;
  title: string;
  url: string;
  status: 'merged' | 'open';
  /** ISO date the PR merged; empty while it is in review. */
  mergedAt: string;
}

export const ossOrgs: OssOrg[] = [
  {
    login: "bloomberg",
    name: "Bloomberg",
    kind: "org",
    note: "causal-ts: causal discovery for time series",
  },
  {
    login: "capitalone",
    name: "Capital One",
    kind: "org",
    note: "datacompy and DataProfiler: data comparison and profiling",
  },
  {
    login: "moov-io",
    name: "Moov",
    kind: "org",
    note: "watchman: sanctions and watchlist screening",
  },
  {
    login: "guillermo-navas-palencia",
    name: "OptBinning",
    kind: "maintainer",
    note: "optbinning: optimal binning and credit scorecards",
  },
  {
    login: "NVIDIA-NeMo",
    name: "NVIDIA NeMo",
    kind: "org",
    note: "Automodel: model fine-tuning toolkit",
  },
];

export const ossPulls: OssPull[] = [
  {
    repo: "capitalone/datacompy",
    number: 631,
    title: "feat(polars): accept PyArrow tables and DuckDB results in PolarsCompare",
    url: "https://github.com/capitalone/datacompy/pull/631",
    status: "merged",
    mergedAt: "2026-12-14",
  },
  {
    repo: "guillermo-navas-palencia/optbinning",
    number: 456,
    title: "Add scorecard tutorial on reading lift as approval and bad rate",
    url: "https://github.com/guillermo-navas-palencia/optbinning/pull/456",
    status: "merged",
    mergedAt: "2026-12-10",
  },
  {
    repo: "bloomberg/causal-ts",
    number: 269,
    title: "feat(cli): add discover --knowledge for a JSON background-knowledge file (#262)",
    url: "https://github.com/bloomberg/causal-ts/pull/269",
    status: "merged",
    mergedAt: "2026-12-08",
  },
  {
    repo: "moov-io/watchman",
    number: 1114,
    title: "feat(geocoding): add U.S. Census Geocoder provider",
    url: "https://github.com/moov-io/watchman/pull/1114",
    status: "merged",
    mergedAt: "2026-12-08",
  },
  {
    repo: "capitalone/DataProfiler",
    number: 1243,
    title: "fix: load saved profiles with a restricted unpickler (#1238)",
    url: "https://github.com/capitalone/DataProfiler/pull/1243",
    status: "open",
    mergedAt: "",
  },
  {
    repo: "NVIDIA-NeMo/Automodel",
    number: 5361,
    title: "fix(step5): compute _score_regions offsets in int64",
    url: "https://github.com/NVIDIA-NeMo/Automodel/pull/5361",
    status: "open",
    mergedAt: "",
  },
  {
    repo: "bloomberg/causal-ts",
    number: 280,
    title: "fix(cli): write edge_marks.npy for every discover run and give each --json edge its mark (#276)",
    url: "https://github.com/bloomberg/causal-ts/pull/280",
    status: "open",
    mergedAt: "",
  },
];

export const ossSnapshotDate = '2026-12-20';

export const OSS_AUTHOR = 'MAKaminski';

/**
 * Owners that are Michael's own accounts and companies. PRs there are not
 * upstream contributions and never count.
 */
export const OSS_OWN_OWNERS = ['makaminski', 'modularequity', 'knowvus'];

/**
 * The headline number is merged PRs once there are this many. Below it the
 * headline is every upstream PR (merged plus in review) and the merged count
 * sits beside it, so the page never leads with a small number or hides it.
 */
export const OSS_MERGED_HEADLINE_MIN = 10;

export const ownerOf = (repo: string) => repo.split('/')[0];

export const orgFor = (repo: string, orgs: OssOrg[] = ossOrgs): OssOrg => {
  const login = ownerOf(repo);
  return (
    orgs.find((o) => o.login.toLowerCase() === login.toLowerCase()) ?? {
      login,
      name: login,
      kind: 'org',
      note: repo,
    }
  );
};

export interface OssTotals {
  merged: number;
  open: number;
  total: number;
  repos: number;
  /** The number the section leads with, and what it counts. */
  headline: number;
  headlineLabel: string;
}

export const ossTotals = (pulls: OssPull[] = ossPulls): OssTotals => {
  const merged = pulls.filter((p) => p.status === 'merged').length;
  const open = pulls.length - merged;
  const lead = merged >= OSS_MERGED_HEADLINE_MIN;
  return {
    merged,
    open,
    total: pulls.length,
    repos: new Set(pulls.map((p) => p.repo)).size,
    headline: lead ? merged : pulls.length,
    headlineLabel: lead ? 'PRs merged to main upstream' : 'upstream pull requests',
  };
};

/** Merged first (newest first), then PRs still in review. */
export const sortPulls = (pulls: OssPull[]): OssPull[] =>
  [...pulls].sort(
    (a, b) =>
      Number(b.status === 'merged') - Number(a.status === 'merged') ||
      b.mergedAt.localeCompare(a.mergedAt) ||
      b.number - a.number,
  );
