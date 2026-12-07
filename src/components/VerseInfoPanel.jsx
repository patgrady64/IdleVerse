export default function VerseInfoPanel({ title, children }) {
  return <div className="iv-info-panel"><strong>{title}</strong><div>{children}</div></div>;
}
