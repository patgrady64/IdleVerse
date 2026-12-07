import VerseIcon from './VerseIcon.jsx';
import { Link } from 'react-router-dom';

export default function VerseWorldCard({ world, number, orbitAngle = 0, to, onSelect }) {
  return (
    <Link to={to} className={`iv-world-card iv-${world.color}`} onClick={() => onSelect(world)} aria-label={`Enter ${world.name}`}>
      <span className="iv-card-top"><span className="iv-card-icon"><VerseIcon name={world.icon} size={26} /></span><span className="iv-card-index">{String(number).padStart(2, '0')} / IV</span></span>
      <span className="iv-card-orbits" aria-hidden="true" style={{ '--iv-angle': `${orbitAngle}deg` }} />
      <span className="iv-card-name">{world.name}</span>
      <span className="iv-card-desc">{world.description}</span>
      <span className="iv-card-bottom"><span>{world.category}</span><VerseIcon name="arrow" size={19} /></span>
    </Link>
  );
}
