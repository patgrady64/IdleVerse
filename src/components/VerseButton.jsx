// Bare preserves existing feature styles. Other variants are for shared controls.
export default function VerseButton({ children, className = '', type = 'button', variant = 'bare', ...props }) {
  const variantClass = ['primary', 'secondary', 'ghost'].includes(variant) ? `iv-button--${variant}` : '';
  return <button type={type} className={['iv-button', variantClass, className].filter(Boolean).join(' ')} {...props}>{children}</button>;
}
