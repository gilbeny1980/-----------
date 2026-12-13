import roster from "./roster.json";

export type MonthRoster = {
  monthNum: number;
  year: number;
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

const DATA = roster as Record<string, Record<string, MonthRoster>>;

export function getAvailableYears(): string[] {
  return Object.keys(DATA).sort();
}

const MIN_YEAR = 2026;
const YEARS_AHEAD = 3;

export function getAllYears(): string[] {
  const available = getAvailableYears().map(Number);
  const currentYear = new Date().getFullYear();
  const latest = Math.max(MIN_YEAR, currentYear, ...available) + YEARS_AHEAD;
  const years: string[] = [];
  for (let y = MIN_YEAR; y <= latest; y++) years.push(String(y));
  return years;
}

export function getAvailableMonths(year: string): string[] {
  const months = DATA[year] ?? {};
  return MONTH_ORDER.filter((m) => m in months);
}

export function getAllMonths(): string[] {
  return MONTH_ORDER;
}

export function getMonthNum(month: string): number {
  return MONTH_ORDER.indexOf(month) + 1;
}

export function getMonthNameByNum(num: number): string {
  return MONTH_ORDER[num - 1];
}

export function getOnCallForDate(dateIso: string): string | null {
  const [year, monthStr] = dateIso.split("-");
  const monthName = getMonthNameByNum(Number(monthStr));
  const roster = getMonthRoster(year, monthName);
  return roster?.days[dateIso] ?? null;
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

export const CALENDAR_NOTE_CATEGORIES = [
  { id: "on_call", label: "כונן", icon: "📞" },
  { id: "training", label: "הדרכה", icon: "🎓" },
  { id: "location", label: "מיקום", icon: "📍" },
  { id: "birthday", label: "יום הולדת", icon: "🎂" },
  { id: "vacation", label: "חופשה", icon: "🏖️" },
  { id: "other", label: "אחר", icon: "📝" },
] as const;

export function getCategoryMeta(id: string) {
  return (
    CALENDAR_NOTE_CATEGORIES.find((c) => c.id === id) ??
    CALENDAR_NOTE_CATEGORIES[CALENDAR_NOTE_CATEGORIES.length - 1]
  );
}

export const WEEKEND_SHIFT_LABELS = [
  "שישי בוקר",
  "שישי 12:00-19:00",
  "שישי-שבת 19:00-07:00",
  "שבת 07:00-19:00",
] as const;

export function getWeekdayNum(dateIso: string): number {
  const [y, m, d] = dateIso.split("-").map(Number);
  return new Date(y, m - 1, d).getDay();
}

export function isWeekendDate(dateIso: string): boolean {
  const day = getWeekdayNum(dateIso);
  return day === 5 || day === 6;
}

export function getMonthRoster(year: string, month: string): MonthRoster | null {
  return DATA[year]?.[month] ?? null;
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
  isToday: boolean;
} | null;

const ISRAEL_TIME_ZONE = "Asia/Jerusalem";

export function getTodayIso(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: ISRAEL_TIME_ZONE }).format(
    new Date(),
  );
}

export function getCalendarWeeks(month: MonthRoster): CalendarCell[][] {
  const firstWeekday = new Date(month.year, month.monthNum - 1, 1).getDay();
  const daysInMonth = new Date(month.year, month.monthNum, 0).getDate();
  const todayIso = getTodayIso();

  const cells: CalendarCell[] = [];
  for (let i = 0; i < firstWeekday; i++) cells.push(null);
  for (let day = 1; day <= daysInMonth; day++) {
    const iso = `${month.year}-${String(month.monthNum).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const weekday = new Date(month.year, month.monthNum - 1, day).getDay();
    cells.push({
      date: iso,
      dayNum: day,
      name: month.days[iso] ?? null,
      isWeekend: weekday === 5 || weekday === 6,
      isFriday: weekday === 5,
      isToday: iso === todayIso,
    });
  }
  while (cells.length % 7 !== 0) cells.push(null);

  const weeks: CalendarCell[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }
  return weeks;
}
