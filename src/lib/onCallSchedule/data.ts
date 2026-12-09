import roster from "./roster-2026.json";

export type MonthRoster = {
  monthNum: number;
  employees: string[];
  days: Record<string, string | null>;
  totals: Record<string, number>;
};

const MONTH_ORDER = [
  "ינואר",
  "פברואר",
  "מרץ",
  "אפריל",
  "מאי",
  "יוני",
  "יולי",
  "אוגוסט",
  "ספטמבר",
  "אוקטובר",
  "נובמבר",
  "דצמבר",
];

const DATA = roster as Record<string, MonthRoster>;

export function getAvailableMonths(): string[] {
  return MONTH_ORDER.filter((m) => m in DATA);
}

export function getAllMonths(): string[] {
  return MONTH_ORDER;
}

const EMPLOYEE_COLORS = [
  "text-sky-300",
  "text-emerald-300",
  "text-fuchsia-300",
  "text-violet-300",
  "text-rose-300",
  "text-lime-300",
  "text-cyan-300",
  "text-orange-300",
  "text-pink-300",
];

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash * 31 + value.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

export function getEmployeeColor(name: string): string {
  return EMPLOYEE_COLORS[hashString(name) % EMPLOYEE_COLORS.length];
}

export function getMonthRoster(month: string): MonthRoster | null {
  return DATA[month] ?? null;
}

export function getSortedDays(month: MonthRoster): [string, string | null][] {
  return Object.entries(month.days).sort(([a], [b]) => a.localeCompare(b));
}

export type CalendarCell = {
  date: string;
  dayNum: number;
  name: string | null;
  isWeekend: boolean;
  isFriday: boolean;
} | null;

const YEAR = 2026;

export function getCalendarWeeks(month: MonthRoster): CalendarCell[][] {
  const firstWeekday = new Date(YEAR, month.monthNum - 1, 1).getDay();
  const daysInMonth = new Date(YEAR, month.monthNum, 0).getDate();

  const cells: CalendarCell[] = [];
  for (let i = 0; i < firstWeekday; i++) cells.push(null);
  for (let day = 1; day <= daysInMonth; day++) {
    const iso = `${YEAR}-${String(month.monthNum).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const weekday = new Date(YEAR, month.monthNum - 1, day).getDay();
    cells.push({
      date: iso,
      dayNum: day,
      name: month.days[iso] ?? null,
      isWeekend: weekday === 5 || weekday === 6,
      isFriday: weekday === 5,
    });
  }
  while (cells.length % 7 !== 0) cells.push(null);

  const weeks: CalendarCell[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }
  return weeks;
}
