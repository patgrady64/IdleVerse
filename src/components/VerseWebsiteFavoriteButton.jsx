import VerseButton from './VerseButton.jsx';
import VerseIcon from './VerseIcon.jsx';

export default function VerseWebsiteFavoriteButton({ favorite, onClick, title, disabled = false }) {
  return <VerseButton className="iv-website-favorite" aria-label={`Favorite website: ${title}`} aria-pressed={favorite} title={favorite ? 'Remove from website favorites' : 'Save to website favorites'} disabled={disabled} onClick={onClick}>
    <VerseIcon name="star" size={18}/><span>{favorite ? 'Saved' : 'Save'}</span>
  </VerseButton>;
}
