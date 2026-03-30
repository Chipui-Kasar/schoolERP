import { ArrowUpRight } from "lucide-react";
import type { DashboardMetric } from "@/lib/types";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";

interface MetricCardProps {
  metric: DashboardMetric;
}

export function MetricCard({ metric }: MetricCardProps) {
  return (
    <Card className="rounded-[28px]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <CardDescription>{metric.label}</CardDescription>
          <CardTitle className="mt-3 text-3xl">{metric.value}</CardTitle>
        </div>
        {metric.trend ? (
          <div className="flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent-strong)]">
            <ArrowUpRight className="h-3.5 w-3.5" />
            {metric.trend}
          </div>
        ) : null}
      </div>
      <p className="mt-4 text-sm leading-6 text-slate-600">{metric.helpText}</p>
    </Card>
  );
}
