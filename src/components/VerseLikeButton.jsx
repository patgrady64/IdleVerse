import VerseButton from './VerseButton.jsx';
import VerseIcon from './VerseIcon.jsx';

// The dedicated feedback style must not inherit the theme's generic secondary-button palette.
// Stable accessible toggle name; visible state is also expressed without color.
export default function VerseLikeButton({ liked, onClick, label = 'Like activity', className = '' }) {
  return <VerseButton className={`iv-like-button ${className}`.trim()} aria-label={label} aria-pressed={liked} title={liked ? 'Liked — click to remove like' : 'Like activity'} onClick={onClick}>
    <VerseIcon name="thumbs-up" size={18} />
    <span>{liked ? 'Liked' : 'Like'}</span>
  </VerseButton>;
}
