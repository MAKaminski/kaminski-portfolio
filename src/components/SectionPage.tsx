import React from 'react';
import Seo from './Seo';
import Header from './Header';
import Footer from './Footer';
import Contact from './Contact';

interface Props {
  title: string;
  description: string;
  canonicalPath: string;
  breadcrumbName: string;
  /** Page heading. Omit when the first section renders its own h1. */
  heading?: React.ReactNode;
  dek?: string;
  children: React.ReactNode;
}

/**
 * The shell for a page made of home-page sections (Experience, Skills,
 * Transactions, Partners, OpenSource). These used to stack on "/", below a hero
 * most sessions never scrolled past; each group now has its own tab and URL and
 * reuses the section components unchanged.
 */
const SectionPage: React.FC<Props> = ({ title, description, canonicalPath, breadcrumbName, heading, dek, children }) => (
  <div className="min-h-screen bg-ink-900">
    <Seo title={title} description={description} canonicalPath={canonicalPath} breadcrumbName={breadcrumbName} />
    <Header />
    <main>
      {heading && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-2">
          <h1 className="display text-5xl md:text-7xl text-white">{heading}</h1>
          {dek && <p className="mt-4 max-w-2xl text-lg text-white/60">{dek}</p>}
        </div>
      )}
      {children}
      <Contact />
    </main>
    <Footer />
  </div>
);

export default SectionPage;
