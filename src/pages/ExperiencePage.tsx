import React from 'react';
import SectionPage from '../components/SectionPage';
import Experience from '../components/Experience';
import Skills from '../components/Skills';

const ExperiencePage: React.FC = () => (
  <SectionPage
    title="Experience & Skills | Michael Kaminski"
    description="Role history with dates, from corporate finance at The Home Depot to agent infrastructure at a regulated lender, and the stack behind it."
    canonicalPath="/experience"
    breadcrumbName="Experience"
    heading={<>Work <span className="accent">history</span></>}
    dek="Every role with its dates, then the stack and the finance depth behind it."
  >
    <Experience />
    <Skills />
  </SectionPage>
);

export default ExperiencePage;
