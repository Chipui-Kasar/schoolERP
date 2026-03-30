import Link from "next/link";
import { cn } from "@/lib/utils";
import type { DashboardRange } from "@/lib/types";

const ranges: DashboardRange[] = ["daily", "weekly", "monthly", "yearly"];

interface DashboardFiltersProps {
  range: DashboardRange;
}

export function DashboardFilters({ range }: DashboardFiltersProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {ranges.map((item) => (
        <Link
          key={item}
          className={cn(
            "rounded-full px-4 py-2 text-sm font-semibold capitalize transition",
            item === range
              ? "bg-slate-950 text-white"
              : "border border-[var(--border)] bg-white/75 text-slate-700 hover:bg-white",
          )}
          href={`/dashboard?range=${item}`}
        >
          {item}
        </Link>
      ))}
    </div>
  );
}
