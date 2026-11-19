export default function Card({ className = '', children, ...props }) {
  return <section className={`reusable-card ${className}`.trim()} {...props}>{children}</section>;
}
