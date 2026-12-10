import Link from "next/link";
import {
  getAllMonths,
  getAllYears,
  getAvailableMonths,
  getAvailableYears,
  getCalendarWeeks,
  getEmployeeColor,
  getMonthRoster,
} from "@/lib/onCallSchedule/data";

const WEEKDAY_HEADERS = [
  "ראשון",
  "שני",
  "שלישי",
  "רביעי",
  "חמישי",
  "שישי",
  "שבת",
];

export default async function OnCallPage({
  searchParams,
}: {
  searchParams: Promise<{ year?: string; month?: string }>;
}) {
  const years = getAllYears();
  const availableYears = getAvailableYears();
  const months = getAllMonths();
  const { year: yearParam, month: monthParam } = await searchParams;
  const year =
    yearParam && years.includes(yearParam)
      ? yearParam
      : availableYears[availableYears.length - 1];
  const availableMonths = getAvailableMonths(year);
  const month =
    monthParam && months.includes(monthParam)
      ? monthParam
      : availableMonths[availableMonths.length - 1];
  const roster = month ? getMonthRoster(year, month) : null;

  return (
    <div className="flex-1 bg-slate-950 p-4 text-white">
      <section className="mx-auto max-w-3xl rounded-xl border border-slate-800 bg-slate-900 p-4">
        <h1 className="mb-4 flex items-center gap-2 text-lg font-bold text-emerald-300">
          <span>📅</span> מי כונן
        </h1>

        {years.length > 1 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {years.map((y) => (
              <Link
                key={y}
                href={`/on-call?year=${encodeURIComponent(y)}`}
                className={`rounded-lg border px-3 py-1.5 text-sm font-bold transition-colors ${
                  y === year
                    ? "border-sky-600 bg-sky-900/50 text-sky-300"
                    : "border-slate-700 bg-slate-800 text-slate-300 hover:border-slate-500"
                }`}
              >
                {y}
              </Link>
            ))}
          </div>
        )}

        <div className="mb-4 flex flex-wrap gap-2">
          {months.map((m) => (
            <Link
              key={m}
              href={`/on-call?year=${encodeURIComponent(year)}&month=${encodeURIComponent(m)}`}
              className={`rounded-lg border px-3 py-1.5 text-sm font-bold transition-colors ${
                m === month
                  ? "border-emerald-600 bg-emerald-900/50 text-emerald-300"
                  : "border-slate-700 bg-slate-800 text-slate-300 hover:border-slate-500"
              }`}
            >
              {m}
            </Link>
          ))}
        </div>

        {!roster ? (
          <p className="p-6 text-center text-slate-400">אין נתונים לחודש זה</p>
        ) : (
          <>
            <div dir="rtl" className="overflow-x-auto rounded-lg border border-slate-800">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr>
                    {WEEKDAY_HEADERS.map((label, i) => (
                      <th
                        key={label}
                        className={`border border-slate-800 px-1 py-2 text-center font-bold ${
                          i >= 5
                            ? "bg-amber-900/40 text-amber-300"
                            : "bg-slate-800 text-slate-300"
                        }`}
                      >
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {getCalendarWeeks(roster).map((week, wi) => (
                    <tr key={wi}>
                      {week.map((cell, di) => (
                        <td
                          key={di}
                          className={`h-16 w-[14.28%] border p-1 align-top sm:h-20 ${
                            cell?.isToday
                              ? "border-2 border-sky-400"
                              : "border-slate-800"
                          } ${
                            cell?.isWeekend
                              ? "bg-amber-950/30"
                              : "bg-slate-900"
                          }`}
                        >
                          {cell && (
                            <div className="flex h-full flex-col">
                              <span
                                className={
                                  cell.isToday
                                    ? "flex h-5 w-5 items-center justify-center rounded-full bg-sky-400 text-xs font-bold text-slate-900"
                                    : "text-xs text-slate-500"
                                }
                              >
                                {cell.dayNum}
                              </span>
                              <span
                                className={`mt-1 text-xs font-bold leading-tight sm:text-sm ${
                                  cell.name
                                    ? cell.isFriday
                                      ? "text-amber-300"
                                      : getEmployeeColor(cell.name)
                                    : "text-slate-600"
                                }`}
                              >
                                {cell.name ?? "—"}
                              </span>
                            </div>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {Object.keys(roster.totals).length > 0 && (
              <div className="mt-4">
                <h2 className="mb-2 text-sm font-bold text-slate-300">
                  סה&quot;כ כוננויות לחודש
                </h2>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {Object.entries(roster.totals).map(([name, count]) => (
                    <div
                      key={name}
                      className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-800/60 px-3 py-2"
                    >
                      <span className={`font-bold ${getEmployeeColor(name)}`}>
                        {name}
                      </span>
                      <span className="font-bold text-slate-300">
                        {count}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
