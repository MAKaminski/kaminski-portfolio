import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, GitBranch } from 'lucide-react';
import {
  LINEAGE_ORIGIN,
  attentionRow,
  creditSpecialties,
  demoEvents,
  lineageUrl,
  transformerAdopters,
} from '../data/creditModels';
import { useSectionView } from '../hooks/useSectionView';
import { track } from '../utils/track';
import CountUp from './CountUp';

const W = 640;
const H = 300;
const BASE_Y = 214;
const STEP_MS = 2400;

/**
 * Scaled dot-product attention over six account events. Every few seconds the
 * query moves to the next event and the arcs re-weight. The weights are computed
 * by attentionRow(), so the picture is the formula above it, not an illustration.
 */
const AttentionDemo: React.FC = () => {
  const [query, setQuery] = useState(3);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || paused) return;
    const id = setInterval(() => setQuery((q) => (q + 1) % demoEvents.length), STEP_MS);
    return () => clearInterval(id);
  }, [paused]);

  const weights = useMemo(() => attentionRow(query), [query]);
  const xs = demoEvents.map((_, i) => 60 + (i * (W - 120)) / (demoEvents.length - 1));

  return (
    <div
      className="overflow-hidden rounded-2xl border border-white/10 bg-ink-800 shadow-[0_0_60px_rgba(255,245,0,0.06)]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-white/10 px-4 py-3 font-mono text-xs text-white/55">
        <span className="text-white/85">
          Attention(Q,K,V) = softmax(QK<sup>T</sup> / √d<sub>k</sub>) · V
        </span>
        <span className="ml-auto whitespace-nowrap">
          query: <span className="accent">{demoEvents[query].label}</span>
        </span>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="block w-full"
        role="img"
        aria-label={`Attention weights from the ${demoEvents[query].label} event to five other account events`}
      >
        {demoEvents.map((ev, i) => {
          if (i === query) return null;
          const w = weights[i];
          const x1 = xs[query];
          const x2 = xs[i];
          const lift = 40 + Math.abs(x2 - x1) * 0.42;
          return (
            <path
              key={ev.label}
              d={`M ${x1} ${BASE_Y - 16} Q ${(x1 + x2) / 2} ${BASE_Y - 16 - lift} ${x2} ${BASE_Y - 16}`}
              fill="none"
              stroke="#fff500"
              strokeLinecap="round"
              style={{
                strokeWidth: 1 + w * 16,
                opacity: 0.12 + w * 1.6,
                transition: 'stroke-width 700ms ease, opacity 700ms ease, d 700ms ease',
              }}
            />
          );
        })}
        {demoEvents.map((ev, i) => {
          const active = i === query;
          return (
            <g
              key={ev.label}
              transform={`translate(${xs[i]} ${BASE_Y})`}
              onClick={() => setQuery(i)}
              style={{ cursor: 'pointer' }}
            >
              <text
                y={-26}
                textAnchor="middle"
                fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                fontSize="13"
                fill={active ? '#fff500' : '#ffffff'}
                opacity={active ? 1 : 0.35 + weights[i] * 2}
                style={{ transition: 'opacity 700ms ease' }}
              >
                {active ? 'q' : `${(weights[i] * 100).toFixed(0)}%`}
              </text>
              <circle
                r={active ? 9 : 5 + weights[i] * 14}
                fill={active ? '#fff500' : '#ffffff'}
                opacity={active ? 1 : 0.3 + weights[i] * 1.8}
                style={{ transition: 'r 700ms ease, opacity 700ms ease' }}
              />
              <text y={30} textAnchor="middle" fontSize="14" fontWeight="600" fill={active ? '#fff500' : '#ffffff'}>
                {ev.label}
              </text>
              <text
                y={50}
                textAnchor="middle"
                fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                fontSize="12"
                fill="#ffffff"
                opacity="0.5"
              >
                {ev.amount}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="border-t border-white/10 px-4 py-3 text-xs text-white/45">
        Six account events, a toy 4-dimension embedding, weights computed in your browser. A
        gradient-boosted model sees these as hand-built aggregates; a transformer reads the sequence.
        Click any event to make it the query.
      </p>
    </div>
  );
};

const CreditModels: React.FC = () => {
  const ref = useSectionView<HTMLElement>('credit_models');
  return (
    <section ref={ref} id="credit" className="scroll-mt-20 border-y border-white/10" style={{ background: 'var(--bg)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/55">What I build now</p>
            <h2 className="display mt-2 text-4xl md:text-6xl text-white">
              Transformers for <span className="accent">credit</span> decisions
            </h2>
            <p className="mt-4 max-w-md text-white/60">
              Credit, payments and collections are sequences of events. Models that read the
              sequence are beating models that read a row of aggregates, and the lenders below
              have published by how much.
            </p>
            <dl className="mt-8 space-y-6">
              {creditSpecialties.map((s) => (
                <div key={s.key} className="border-l-2 border-accent/50 pl-4">
                  <dt className="text-lg font-bold text-white">{s.title}</dt>
                  <dd className="mt-1 text-sm leading-relaxed text-white/60">{s.body}</dd>
                </div>
              ))}
            </dl>
            <a
              href="https://calendly.com/kaminski1337/15min"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track('Calendar Link Clicked', { source: 'Credit models' })}
              className="btn-pill-accent mt-8 text-sm"
            >
              Talk through your portfolio <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>

          <div className="lg:col-span-7">
            <AttentionDemo />
          </div>
        </div>

        <div className="mt-14 flex flex-wrap items-end justify-between gap-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/55">
            Published results, in each publisher's own metric
          </p>
          <a
            href={LINEAGE_ORIGIN}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track('Lineage Link Clicked', { placement: 'credit_models_header' })}
            className="inline-flex items-center gap-1.5 text-sm text-white/60 hover:text-accent"
          >
            <GitBranch className="h-4 w-4" /> Trace any paper's ancestry in Lineage, my tool
          </a>
        </div>
        <ul className="mt-5 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {transformerAdopters.map((a) => (
            <li key={a.company} className="border-t-2 border-white/15 pt-4">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/60">{a.company}</p>
              <p className="display mt-3 text-5xl text-white">
                {a.prefix}
                <CountUp to={a.to} decimals={a.decimals} suffix={a.suffix} />
              </p>
              <p className="mt-2 text-sm text-white/75">{a.metric}</p>
              <p className="mt-2 text-sm text-white/50">{a.note}</p>
              <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                <a
                  href={a.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => track('Credit Source Clicked', { company: a.company })}
                  className="inline-flex items-center gap-1 font-semibold text-accent hover:underline"
                >
                  {a.sourceLabel} <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                {a.arxivId && (
                  <a
                    href={lineageUrl(a.arxivId)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => track('Lineage Link Clicked', { placement: 'credit_models', paper: a.arxivId })}
                    className="inline-flex items-center gap-1 text-white/60 hover:text-white"
                  >
                    <GitBranch className="h-3.5 w-3.5" /> Lineage
                  </a>
                )}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default CreditModels;
