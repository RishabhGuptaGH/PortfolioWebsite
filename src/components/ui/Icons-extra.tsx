export { ArrowRightIcon } from "@/components/ui/Icons";

export function ArrowDownRightPlaceholder({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M7 7 17 17" />
      <path d="M17 7v10H7" />
    </svg>
  );
}
