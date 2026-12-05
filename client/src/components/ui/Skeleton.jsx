export default function Skeleton({ className = "h-4 w-full" }) {
  return (
    <div
      className={`animate-pulse rounded-input bg-line ${className}`}
      aria-hidden="true"
    />
  );
}