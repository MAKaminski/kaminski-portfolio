import React from 'react';
import SectionPage from '../components/SectionPage';
import OpenSource from '../components/OpenSource';
import { ossTotals } from '../data/openSource';

const OpenSourcePage: React.FC = () => {
  const t = ossTotals();
  return (
    <SectionPage
      title="Open Source Contributions | Michael Kaminski"
      description={`${t.total} upstream pull requests across ${t.repos} repositories, ${t.merged} merged to main, including Bloomberg, Capital One and Moov. Every one links to the PR.`}
      canonicalPath="/open-source"
      breadcrumbName="Open source"
    >
      <OpenSource placement="page" />
    </SectionPage>
  );
};

export default OpenSourcePage;
