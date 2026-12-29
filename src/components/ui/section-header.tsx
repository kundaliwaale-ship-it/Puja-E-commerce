import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  className?: string;
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  className,
}: SectionHeaderProps) {
  return (
    <div className={cn("space-y-1.5 sm:space-y-3", className)}>
      {eyebrow ? (
        <p className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-saffron sm:gap-2.5 sm:text-[11px]">
          <span className="h-px w-5 bg-saffron sm:w-6" aria-hidden="true" />
          {eyebrow}
        </p>
      ) : null}
      <h2 className="font-display text-[1.75rem] font-medium leading-[1.12] tracking-[-0.02em] text-foreground sm:text-[2.6rem] sm:leading-[1.1]">
        {title}
      </h2>
      {description ? (
        <p className="max-w-2xl text-[13px] leading-snug text-secondary sm:text-base sm:leading-relaxed">
          {description}
        </p>
      ) : null}
    </div>
  );
}
