export default function VerseSectionHeading({ eyebrow, title, aside, id }) {
  return (
    <div className="iv-section-head">
      <div>{eyebrow && <p className="iv-kicker">{eyebrow}</p>}<h2 id={id}>{title}</h2></div>
      {aside != null && <span className="iv-count">{aside}</span>}
    </div>
  );
}
