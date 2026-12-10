import { HebrewCalendar } from "@hebcal/core";

export type Holiday = {
  date: string;
  label: string;
  icon: string;
};

const HOLIDAY_DEFS: { test: RegExp; label: string; icon: string }[] = [
  { test: /^Rosh Hashana/, label: "ראש השנה", icon: "🍎" },
  { test: /^Yom Kippur$/, label: "יום כיפור", icon: "🕊️" },
  { test: /^Sukkot/, label: "סוכות", icon: "🌿" },
  { test: /^Shmini Atzeret/, label: "שמחת תורה", icon: "📜" },
  { test: /^Chanukah/, label: "חנוכה", icon: "🕎" },
  { test: /^Tu BiShvat/, label: 'ט"ו בשבט', icon: "🌳" },
  { test: /^Purim$|^Shushan Purim/, label: "פורים", icon: "🎭" },
  { test: /^Pesach (I|II|III|IV|V|VI|VII)\b/, label: "פסח", icon: "🍷" },
  { test: /^Yom HaShoah/, label: "יום השואה", icon: "🕯️" },
  { test: /^Yom HaZikaron/, label: "יום הזיכרון", icon: "🕯️" },
  { test: /^Yom HaAtzma/, label: "יום העצמאות", icon: "🇮🇱" },
  { test: /^Lag BaOmer/, label: 'ל"ג בעומר', icon: "🔥" },
  { test: /^Yom Yerushalayim/, label: "יום ירושלים", icon: "🏛️" },
  { test: /^Shavuot/, label: "שבועות", icon: "🌾" },
  { test: /^Tish'a B'Av/, label: "תשעה באב", icon: "🕯️" },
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
    results.push({ date: iso, label: def.label, icon: def.icon });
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
