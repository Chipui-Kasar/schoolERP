"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TrendPoint } from "@/lib/types";

interface TrendChartProps {
  data: TrendPoint[];
}

export function TrendChart({ data }: TrendChartProps) {
  return (
    <div className="h-[320px] w-full">
      <ResponsiveContainer>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(15, 23, 42, 0.08)" />
          <XAxis dataKey="label" stroke="#64748b" tickLine={false} axisLine={false} />
          <YAxis stroke="#64748b" tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{
              borderRadius: 18,
              border: "1px solid rgba(15, 23, 42, 0.08)",
              background: "rgba(255,255,255,0.92)",
              boxShadow: "0 20px 60px rgba(15, 23, 42, 0.12)",
            }}
          />
          <Legend />
          <Line
            dataKey="attendance"
            name="Attendance %"
            stroke="#0c7c74"
            strokeWidth={3}
            type="monotone"
          />
          <Line
            dataKey="feeCollection"
            name="Fee collection"
            stroke="#b66a0a"
            strokeWidth={3}
            type="monotone"
          />
          <Line
            dataKey="admissions"
            name="Admissions"
            stroke="#102033"
            strokeWidth={3}
            type="monotone"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
