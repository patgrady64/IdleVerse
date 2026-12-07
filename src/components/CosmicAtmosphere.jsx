// Stable positions avoid random layout changes on re-render. Decorative only.
const stars = Array.from({ length: 32 }, (_, index) => ({
  id: index,
  left: `${5 + ((index * 29 + 11) % 92)}%`,
  top: `${6 + ((index * 37 + 5) % 88)}%`,
  size: `${index % 4 === 0 ? 4 : index % 3 === 0 ? 3 : 2}px`,
  bright: index % 4 === 0,
  duration: `${2.4 + (index % 6) * 0.48}s`,
  delay: `${-(index * 1.37)}s`,
}));

export default function CosmicAtmosphere() {
  return (
    <div className="iv-atmosphere" aria-hidden="true">
      <span className="iv-nebula" />
      {stars.map(star => (
        <span key={star.id} className={star.bright ? 'iv-star iv-star-bright' : 'iv-star'} style={{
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
