// Native button semantics, focus, disabled state and arbitrary ARIA props.
export default function VerseButton({ children, className = '', type = 'button', ...props }) {
  return <button type={type} className={`iv-button ${className}`.trim()} {...props}>{children}</button>;
}
