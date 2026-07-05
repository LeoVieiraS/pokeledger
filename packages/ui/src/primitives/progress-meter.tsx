import { cn } from "../cn";

export interface ProgressMeterProps {
  value: number;
  max: number;
  label?: string;
  className?: string;
}

export function ProgressMeter({ value, max, label, className }: ProgressMeterProps) {
  const percentage = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;

  return (
    <div className={cn("w-full", className)}>
      <div
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={label}
        className="h-2.5 w-full overflow-hidden rounded-full bg-poke-red-100 dark:bg-poke-ink-800"
      >
        <div
          className="h-full rounded-full bg-poke-red-500 transition-[width]"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
