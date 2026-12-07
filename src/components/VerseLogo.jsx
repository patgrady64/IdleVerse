export default function VerseLogo({ size = 44 }) {
  return <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true" focusable="false">
    <rect x="1" y="1" width="62" height="62" rx="19" fill="#17152d" stroke="#66529e" />
    <circle cx="32" cy="32" r="19" stroke="#7866bd" strokeOpacity=".45" />
    <ellipse cx="32" cy="32" rx="27" ry="10" transform="rotate(-37 32 32)" stroke="#baabff" strokeWidth="1.5" />
    <ellipse cx="32" cy="32" rx="27" ry="10" transform="rotate(37 32 32)" stroke="#7869e5" strokeWidth="1.5" />
    <path d="M32 17 36 28 47 32 36 36 32 47 28 36 17 32 28 28Z" fill="#e4ddff" />
    <circle cx="12" cy="17" r="2" fill="#78e6e1" /><circle cx="51" cy="48" r="2" fill="#fff" />
  </svg>;
}
