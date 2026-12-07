// For real asynchronous operations in future worlds; no artificial loading delay.
export default function VerseLoading({ label = 'Loading activity…' }) {
  return (
    <div className="iv-loading" role="status">
      <span className="iv-loading-orbit" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
