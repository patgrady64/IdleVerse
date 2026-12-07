import { Suspense } from 'react';
import VerseLoading from './VerseLoading.jsx';

export default function VersePageSuspense({ worldName, children }) {
  return <Suspense fallback={
    <section className="iv-page-loading" aria-label="World loading">
      <p className="iv-kicker">ESTABLISHING CONNECTION</p>
      <VerseLoading label={`Loading ${worldName}…`} />
      <p>Your next adventure is on its way.</p>
      <div className="iv-page-loading-skeleton" aria-hidden="true"><span /><span /><span /></div>
    </section>
  }>{children}</Suspense>;
}
