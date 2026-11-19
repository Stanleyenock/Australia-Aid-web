import { Link } from 'react-router-dom';
export function Brand({ inverse = false }) {
  return (
    <Link
      className={`brand${inverse ? " brand--inverse" : ""}`}
      to="/"
      aria-label="AusAid home"
    >
      <img
        src="/ausaid-logo.png"
        alt=""
        width="42"
        height="42"
        fetchPriority="high"
      />
      <span>AusAid</span>
    </Link>
  );
}

export default Brand;
