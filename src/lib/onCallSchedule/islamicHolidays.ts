import moment from "moment-hijri";

export type IslamicHoliday = {
  date: string;
  label: string;
};

// [hijriMonth (1-12), hijriDay, label]
const ISLAMIC_HOLIDAY_DEFS: [number, number, string][] = [
  [9, 1, "תחילת חודש הרמדאן"],
  [10, 1, "עיד אל-פיטר"],
  [12, 10, "עיד אל-אדחא"],
  [1, 1, "ראש השנה ההיג'רית"],
];

const cache = new Map<number, IslamicHoliday[]>();

export function getIslamicHolidaysForYear(year: number): IslamicHoliday[] {
  const cached = cache.get(year);
  if (cached) return cached;

  const results: IslamicHoliday[] = [];
  const start = moment(`${year}-01-01`, "YYYY-MM-DD");
  const daysInYear = start.isLeapYear() ? 366 : 365;

  for (let i = 0; i < daysInYear; i++) {
    const d = start.clone().add(i, "days");
    const hijriMonth = d.iMonth() + 1;
    const hijriDay = d.iDate();
    const def = ISLAMIC_HOLIDAY_DEFS.find(
      ([m, day]) => m === hijriMonth && day === hijriDay,
    );
    if (def) {
      const iso = `${d.year()}-${String(d.month() + 1).padStart(2, "0")}-${String(d.date()).padStart(2, "0")}`;
      results.push({ date: iso, label: def[2] });
    }
  }

  cache.set(year, results);
  return results;
}

export function getIslamicHolidaysForMonth(
  year: number,
  monthNum: number,
): IslamicHoliday[] {
  const prefix = `${year}-${String(monthNum).padStart(2, "0")}`;
  return getIslamicHolidaysForYear(year).filter((h) =>
    h.date.startsWith(prefix),
  );
}
