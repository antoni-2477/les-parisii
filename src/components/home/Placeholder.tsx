import { cn } from "@/lib/utils";

export function Placeholder({ label, className, dark }: { label: string; className?: string; dark?: boolean }) {
  return (
    <div
      role="img"
      aria-label={label}
      className={cn(
        "flex items-center justify-center caption text-xs",
        dark ? "bg-placeholder-dark text-muted-foreground" : "bg-placeholder text-muted-foreground",
        className,
      )}
    >
      {label}
    </div>
  );
}

export function Monogram({ className }: { className?: string }) {
  return (
    <span className={cn("font-serif font-medium leading-none tracking-tighter", className)} aria-hidden>
      ÆR
    </span>
  );
}
