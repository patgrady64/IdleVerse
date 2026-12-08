import VerseIcon from './VerseIcon.jsx';
import { readSupportUrl } from '../services/cloud/publicConfig.js';

export default function VerseSupportLink() {
  const url = readSupportUrl();
  if (!url) return null;
  return <a className="iv-support-link" href={url} target="_blank" rel="noopener noreferrer"><VerseIcon name="coffee" size={19} /><span>Buy me a coffee</span><span className="iv-support-external" aria-hidden="true">↗</span></a>;
}
