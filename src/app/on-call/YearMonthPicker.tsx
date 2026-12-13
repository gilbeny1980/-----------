"use client";

import { useRouter } from "next/navigation";

export function YearMonthPicker({
  years,
  months,
  year,
  month,
}: {
  years: string[];
  months: string[];
  year: string;
  month: string;
}) {
  const router = useRouter();

  function go(nextYear: string, nextMonth: string) {
    router.push(
      `/on-call?year=${encodeURIComponent(nextYear)}&month=${encodeURIComponent(nextMonth)}`,
    );
  }

  return (
    <div className="mb-4 flex gap-2">
      <select
        value={year}
        onChange={(e) => go(e.target.value, month)}
        className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-sm font-bold text-slate-200"
      >
        {years.map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
      </select>
      <select
        value={month}
        onChange={(e) => go(year, e.target.value)}
        className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-sm font-bold text-slate-200"
      >
        {months.map((m) => (
          <option key={m} value={m}>
            {m}
          </option>
        ))}
      </select>
    </div>
  );
}
