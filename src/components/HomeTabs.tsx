import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { articles } from '../data/articles';
import { projects } from '../data/projects';
import { jobTimeline } from '../data/experience';
import { transactionTotals } from '../data/transactions';
import { useSectionView } from '../hooks/useSectionView';
import { track } from '../utils/track';

/**
 * What used to be five stacked home-page sections, as one row of tabs. Each
 * figure is derived from the data file its page renders, so the number on the
 * tab and the number on the page cannot disagree.
 */
const HomeTabs: React.FC = () => {
  const ref = useSectionView<HTMLElement>('home_tabs');
  const totals = transactionTotals();
  const tabs = [
    { name: 'Experience', href: '/experience', figure: String(jobTimeline.length), unit: 'roles, with dates' },
    {
      name: 'Track record',
      href: '/track-record',
      figure: `$${(Math.floor(totals.totalM / 100) / 10).toFixed(1)}B`,
      unit: `${totals.count} named transactions`,
    },
    { name: 'Projects', href: '/projects', figure: String(projects.length), unit: 'case studies' },
    { name: 'Writing', href: '/writing', figure: String(articles.length), unit: 'field notes' },
  ];
  return (
    <section ref={ref} id="more" className="scroll-mt-20" style={{ background: 'var(--bg)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {tabs.map((t) => (
            <li key={t.href}>
              <Link
                to={t.href}
                onClick={() => track('Home Tab Clicked', { tab: t.name })}
                className="group block border-t-2 border-white/15 pt-4 transition-colors hover:border-accent"
              >
                <span className="flex items-center justify-between text-sm font-semibold uppercase tracking-[0.2em] text-white/60 group-hover:text-white">
                  {t.name}
                  <ArrowUpRight className="h-4 w-4 text-accent transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
                <span className="display mt-3 block text-5xl text-white group-hover:text-accent">{t.figure}</span>
                <span className="mt-2 block text-sm text-white/55">{t.unit}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default HomeTabs;
