export type ChristianHoliday = {
  date: string;
  label: string;
};

export function getChristianHolidaysForMonth(
  year: number,
  monthNum: number,
): ChristianHoliday[] {
  if (monthNum !== 12) return [];
  return [{ date: `${year}-12-25`, label: "חג המולד" }];
}
