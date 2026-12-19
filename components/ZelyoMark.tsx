export default function ZelyoMark({
  light = false,
  className = "w-9 h-9",
}: {
  light?: boolean;
  className?: string;
}) {
  const tile = light ? "#FAF8F5" : "#18181B";
  const mark = light ? "#18181B" : "#FAF8F5";
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="16" fill={tile} />
      <path
        d="M19 21H44L19 43H40"
        fill="none"
        stroke={mark}
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="47" cy="43" r="3.5" fill={mark} />
    </svg>
  );
}