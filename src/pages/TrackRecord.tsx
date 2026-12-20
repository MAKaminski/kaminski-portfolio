import React from 'react';
import SectionPage from '../components/SectionPage';
import Transactions from '../components/Transactions';
import Partners from '../components/Partners';
import { transactionTotals } from '../data/transactions';

const TrackRecord: React.FC = () => {
  const totals = transactionTotals();
  return (
    <SectionPage
      title="Track Record: Transactions & Sponsors | Michael Kaminski"
      description={`${totals.count} named transactions totalling $${totals.totalM.toLocaleString()}M, with the private equity sponsors and venture investors behind the companies.`}
      canonicalPath="/track-record"
      breadcrumbName="Track record"
      heading={<>Track <span className="accent">record</span></>}
      dek="The finance half: every named transaction, and the sponsors and investors on the other side of the table."
    >
      <Transactions />
      <Partners />
    </SectionPage>
  );
};

export default TrackRecord;
