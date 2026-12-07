import '../styles/idleverse.css';

export default function IdleVerseApp() {
  return (
    <main className="iv-root" aria-labelledby="iv-title">
      <section className="iv-welcome">
        <div className="iv-mark" aria-hidden="true">
          <svg viewBox="0 0 80 80" width="88" height="88">
            <g fill="none" stroke="currentColor" strokeWidth="1.7">
              <ellipse cx="40" cy="40" rx="32" ry="14" transform="rotate(-35 40 40)" />
              <ellipse cx="40" cy="40" rx="32" ry="14" transform="rotate(35 40 40)" />
            </g>
            <path d="M40 23 44 36 57 40 44 44 40 57 36 44 23 40 36 36Z" fill="#e0d6ff" />
          </svg>
        </div>
        <p className="iv-eyebrow">PGDEVHOUSE / PHASE 00</p>
        <h1 id="iv-title">Idle<span>Verse</span></h1>
        <p className="iv-tagline">A universe of possibilities.</p>
        <div className="iv-status"><span aria-hidden="true" /> Project foundation ready</div>
        <p className="iv-note">Explore. Play. Learn. Create. Relax.</p>
      </section>
      <footer className="iv-footer">A PGDevHouse creation · v0.0.1</footer>
    </main>
  );
}
