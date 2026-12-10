import { HebrewCalendar } from "@hebcal/core";

export type Holiday = {
  date: string;
  label: string;
};

const HOLIDAY_DEFS: { test: RegExp; label: string }[] = [
  { test: /^Rosh Hashana/, label: "ראש השנה" },
  { test: /^Yom Kippur$/, label: "יום כיפור" },
  { test: /^Sukkot/, label: "סוכות" },
  { test: /^Shmini Atzeret/, label: "שמחת תורה" },
  { test: /^Chanukah/, label: "חנוכה" },
  { test: /^Tu BiShvat/, label: 'ט"ו בשבט' },
  { test: /^Purim$|^Shushan Purim/, label: "פורים" },
  { test: /^Pesach (I|II|III|IV|V|VI|VII)\b/, label: "פסח" },
  { test: /^Yom HaShoah/, label: "יום השואה" },
  { test: /^Yom HaZikaron/, label: "יום הזיכרון" },
  { test: /^Yom HaAtzma/, label: "יום העצמאות" },
  { test: /^Lag BaOmer/, label: 'ל"ג בעומר' },
  { test: /^Yom Yerushalayim/, label: "יום ירושלים" },
  { test: /^Shavuot/, label: "שבועות" },
  { test: /^Tish'a B'Av/, label: "תשעה באב" },
];

const cache = new Map<number, Holiday[]>();

export function getIsraeliHolidaysForYear(year: number): Holiday[] {
  const cached = cache.get(year);
  if (cached) return cached;

  const events = HebrewCalendar.calendar({
    year,
    isHebrewYear: false,
    il: true,
    candlelighting: false,
    sedrot: false,
    omer: false,
    noMinorFast: true,
    noRoshChodesh: true,
    noSpecialShabbat: true,
    noModern: false,
  });

  const results: Holiday[] = [];
  for (const ev of events) {
    const desc = ev.getDesc();
    if (desc.startsWith("Erev ")) continue;
    const def = HOLIDAY_DEFS.find((d) => d.test.test(desc));
    if (!def) continue;
    const date = ev.getDate().greg();
    const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    results.push({ date: iso, label: def.label });
  }

  cache.set(year, results);
  return results;
}

export function getIsraeliHolidaysForMonth(
  year: number,
  monthNum: number,
): Holiday[] {
  const prefix = `${year}-${String(monthNum).padStart(2, "0")}`;
  return getIsraeliHolidaysForYear(year).filter((h) =>
    h.date.startsWith(prefix),
  );
}
