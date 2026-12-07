// Stable positions avoid random layout changes on re-render. Decorative only.
const stars = Array.from({ length: 24 }, (_, index) => ({
  id: index,
  left: `${7 + ((index * 29 + 11) % 87)}%`,
  top: `${7 + ((index * 37 + 5) % 82)}%`,
  size: `${index % 7 === 0 ? 3 : index % 3 === 0 ? 2 : 1}px`,
  duration: `${4 + (index % 6)}s`,
  delay: `${-(index * 1.37)}s`,
}));

export default function CosmicAtmosphere() {
  return (
    <div className="iv-atmosphere" aria-hidden="true">
      <span className="iv-nebula" />
      {stars.map(star => (
        <span key={star.id} className="iv-star" style={{
          left: star.left, top: star.top,
          '--iv-star-size': star.size,
          '--iv-star-duration': star.duration,
          '--iv-star-delay': star.delay,
        }} />
      ))}
      <span className="iv-particle iv-particle-one" />
      <span className="iv-particle iv-particle-two" />
      <span className="iv-particle iv-particle-three" />
    </div>
  );
}
