import logoAsset from "@/assets/logo-parisii.png.asset.json";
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

export function Logo({ className }: { className?: string }) {
  return <img src={logoAsset.url} alt="Les Parisii" className={cn("w-auto", className)} />;
}
