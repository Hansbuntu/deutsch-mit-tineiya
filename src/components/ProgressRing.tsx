/**
 * A gauge ring. `value` fills in gold; the optional `secondary` (e.g. words
 * practised) shows as a lighter band underneath the words recalled in review.
 */
export function ProgressRing({
  value,
  max,
  secondary,
  size = 84,
}: {
  value: number;
  max: number;
  secondary?: number;
  size?: number;
}) {
  const stroke = 7;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const fractionOf = (n: number) => (max > 0 ? Math.min(n / max, 1) : 0);
  const label = secondary !== undefined ? `${value} of ${max} recalled in review, ${secondary} practised` : `${value} of ${max}`;

  const arc = (className: string, fraction: number) => (
    <circle
      className={className}
      cx={size / 2}
      cy={size / 2}
      r={radius}
      fill="none"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeDasharray={circumference}
      strokeDashoffset={circumference * (1 - fraction)}
    />
  );

  return (
    <svg className="ring" viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label}>
      <circle className="ring-track" cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={stroke} />
      {secondary !== undefined && secondary > 0 && arc('ring-secondary', Math.max(fractionOf(secondary), 0.015))}
      {value > 0 && arc('ring-fill', fractionOf(value))}
    </svg>
  );
}
