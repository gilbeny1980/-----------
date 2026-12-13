import Link from "next/link";
import { prisma } from "@/lib/prisma";
import {
  getAllMonths,
  getAllYears,
  getAvailableMonths,
  getCalendarWeeks,
  getEmployeeColor,
  getMonthNum,
  getMonthRoster,
  type MonthRoster,
} from "@/lib/onCallSchedule/data";
import { getIsraeliHolidaysForMonth } from "@/lib/onCallSchedule/holidays";
import { getIslamicHolidaysForMonth } from "@/lib/onCallSchedule/islamicHolidays";
import { getCalendarNotesForMonth } from "@/app/actions";
import { isAdmin } from "@/lib/role";
import { CalendarGrid } from "./CalendarGrid";

export const dynamic = "force-dynamic";

export default async function OnCallPage({
  searchParams,
}: {
  searchParams: Promise<{ year?: string; month?: string; edit?: string }>;
}) {
  const years = getAllYears();
  const months = getAllMonths();
  const { year: yearParam, month: monthParam, edit } = await searchParams;
  const now = new Date();
  const currentMonthName = months[now.getMonth()];

  const year =
    yearParam && years.includes(yearParam) ? yearParam : String(now.getFullYear());
  const availableMonths = getAvailableMonths(year);
  const month =
    monthParam && months.includes(monthParam)
      ? monthParam
      : availableMonths.length > 0
        ? availableMonths[availableMonths.length - 1]
        : year === String(now.getFullYear())
          ? currentMonthName
          : months[0];

  const monthNum = getMonthNum(month);
  const roster: MonthRoster =
    getMonthRoster(year, month) ??
    ({
      monthNum,
      year: Number(year),
      employees: [],
      days: {},
      totals: {},
    } satisfies MonthRoster);
  const hasRosterData = Object.keys(roster.days).length > 0;

  const admin = await isAdmin();
  const yearMonth = `${year}-${String(monthNum).padStart(2, "0")}`;
  const notes = await getCalendarNotesForMonth(yearMonth);
  const hasAnyOnCallData =
    hasRosterData || notes.some((n) => n.category === "on_call");

  // Admin-entered "כונן" notes override (or fill in) the on-call name for
  // that day, taking precedence over the spreadsheet-derived roster.
  const mergedDays = { ...roster.days };
  for (const note of notes) {
    if (note.category === "on_call") {
      mergedDays[note.date] = note.text;
    }
  }
  const effectiveRoster: MonthRoster = { ...roster, days: mergedDays };

  // Computed from what's actually shown on the calendar (not the
  // spreadsheet's own separate summary tables), so the count always
  // matches a name you can actually find on the grid. Saturdays are
  // excluded - they're a separate duty (whoever's weekly block happens
  // to span a Saturday isn't who's actually on call that day).
  const computedTotals: Record<string, number> = {};
  for (const [date, name] of Object.entries(mergedDays)) {
    if (!name) continue;
    const [y, m, d] = date.split("-").map(Number);
    const isSaturday = new Date(y, m - 1, d).getDay() === 6;
    if (isSaturday) continue;
    computedTotals[name] = (computedTotals[name] ?? 0) + 1;
  }

  const holidays = [
    ...getIsraeliHolidaysForMonth(Number(year), monthNum),
    ...getIslamicHolidaysForMonth(Number(year), monthNum),
  ];

  const electricians = await prisma.electrician.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
  });
  const birthdays = electricians
    .filter((e) => e.birthDate && e.birthDate.getMonth() + 1 === monthNum)
    .map((e) => ({
      date: `${year}-${String(monthNum).padStart(2, "0")}-${String(e.birthDate!.getDate()).padStart(2, "0")}`,
      name: e.name,
    }));
  const employeeNames = electricians.map((e) => e.name);

  return (
    <div className="flex-1 bg-slate-950 p-4 text-white">
      <section className="mx-auto max-w-3xl rounded-xl border border-slate-800 bg-slate-900 p-4">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h1 className="flex items-center gap-2 text-lg font-bold text-emerald-300">
            <span>📅</span> לוח שנה חשמליה
          </h1>
          <Link
            href="/"
            className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-sm font-bold text-slate-300 hover:border-slate-500"
          >
            חזרה למסך הבית
          </Link>
        </div>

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

        <div dir="ltr" className="mb-4 flex flex-wrap justify-end gap-2">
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

        {!hasAnyOnCallData && (
          <p className="mb-3 text-xs text-slate-500">
            אין עדיין נתוני כוננות לחודש זה - מוצגים חגים וימי הולדת בלבד
          </p>
        )}

        <CalendarGrid
          weeks={getCalendarWeeks(effectiveRoster)}
          notes={notes}
          holidays={holidays}
          birthdays={birthdays}
          admin={admin}
          autoEdit={edit === "1"}
          employeeNames={employeeNames}
        />

        {Object.keys(computedTotals).length > 0 && (
          <div className="mt-4">
            <h2 className="mb-2 text-sm font-bold text-slate-300">
              סה&quot;כ כוננויות לחודש
            </h2>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {Object.entries(computedTotals).map(([name, count]) => (
                <div
                  key={name}
                  className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-800/60 px-3 py-2"
                >
                  <span className={`font-bold ${getEmployeeColor(name)}`}>
                    {name}
                  </span>
                  <span className="font-bold text-slate-300">{count}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
