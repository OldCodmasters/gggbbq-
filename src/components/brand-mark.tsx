import { cn } from "@/lib/cn";

export function BrandMark({ className, subtitle }: { className?: string; subtitle?: string }) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="relative h-10 w-10 rounded-xl bg-ember text-black flex items-center justify-center text-xl shadow-lg shadow-ember/30">
        🔥
      </div>
      <div className="leading-[0.9]">
        <div className="font-display text-[18px] sm:text-[20px] tracking-wide text-ink">
          Grilling Grib Grub
        </div>
        <div className="font-display text-[22px] sm:text-[26px] tracking-wider text-ember -mt-0.5">
          BBQ
          {subtitle && (
            <span className="ml-2 text-[10px] tracking-[0.2em] uppercase text-ink-soft font-sans">
              {subtitle}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
