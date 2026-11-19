export default function FormField({ label, className = '', ...inputProps }) {
  return <label className={`reusable-field ${className}`.trim()}>{label}<input {...inputProps} /></label>;
}
