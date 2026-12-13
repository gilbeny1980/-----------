"use client";

import { useState, useTransition } from "react";
import {
  addCalendarNote,
  deleteCalendarNote,
  type CalendarNote,
} from "@/app/actions";
import {
  CALENDAR_NOTE_CATEGORIES,
  WEEKEND_SHIFT_LABELS,
  getCategoryMeta,
  getEmployeeColor,
  isWeekendDate,
  type CalendarCell,
} from "@/lib/onCallSchedule/data";
import type { Holiday } from "@/lib/onCallSchedule/holidays";

const WEEKDAY_HEADERS = [
  "ראשון",
  "שני",
  "שלישי",
  "רביעי",
  "חמישי",
  "שישי",
  "שבת",
];

type Birthday = { date: string; name: string };

function formatIsoDate(iso: string): string {
  const [year, month, day] = iso.split("-");
  return `${day}/${month}/${year}`;
}

export function CalendarGrid({
  weeks,
  notes: initialNotes,
  holidays,
  birthdays,
  admin,
  autoEdit = false,
  employeeNames,
}: {
  weeks: CalendarCell[][];
  notes: CalendarNote[];
  holidays: Holiday[];
  birthdays: Birthday[];
  admin: boolean;
  autoEdit?: boolean;
  employeeNames: string[];
}) {
  const [notes, setNotes] = useState(initialNotes);
  const [selected, setSelected] = useState<string | null>(() => {
    const todayCell = weeks.flat().find((c) => c?.isToday);
    return todayCell ? todayCell.date : null;
  });
  const [editMode, setEditMode] = useState(() => admin && autoEdit);
  const [category, setCategory] = useState<string>(
    CALENDAR_NOTE_CATEGORIES[0].id,
  );
  const [text, setText] = useState("");
  const [details, setDetails] = useState("");
  const [shift, setShift] = useState<string>(WEEKEND_SHIFT_LABELS[0]);
  const [isPending, startTransition] = useTransition();

  const showShiftSelect =
    category === "on_call" && selected !== null && isWeekendDate(selected);

  const notesByDate = new Map<string, CalendarNote[]>();
  for (const n of notes) {
    const arr = notesByDate.get(n.date) ?? [];
    arr.push(n);
    notesByDate.set(n.date, arr);
  }

  const holidaysByDate = new Map<string, Holiday[]>();
  for (const h of holidays) {
    const arr = holidaysByDate.get(h.date) ?? [];
    arr.push(h);
    holidaysByDate.set(h.date, arr);
  }

  const birthdaysByDate = new Map<string, Birthday[]>();
  for (const b of birthdays) {
    const arr = birthdaysByDate.get(b.date) ?? [];
    arr.push(b);
    birthdaysByDate.set(b.date, arr);
  }

  function selectDay(date: string) {
    setSelected((prev) => (prev === date ? null : date));
    setEditMode(false);
    setText("");
    setDetails("");
  }

  function handleAdd() {
    if (!selected || !text.trim()) return;
    const date = selected;
    const chosenCategory = category;
    const chosenText = text.trim();
    const chosenDetails = showShiftSelect ? shift : details.trim();
    startTransition(async () => {
      const result = await addCalendarNote(
        date,
        chosenCategory,
        chosenText,
        chosenDetails,
      );
      if ("note" in result) {
        setNotes((prev) => [...prev, result.note]);
        setText("");
        setDetails("");
      }
    });
  }

  function handleDelete(id: string) {
    startTransition(async () => {
      await deleteCalendarNote(id);
      setNotes((prev) => prev.filter((n) => n.id !== id));
    });
  }

  const selectedNotes = selected ? (notesByDate.get(selected) ?? []) : [];
  const selectedHolidays = selected ? (holidaysByDate.get(selected) ?? []) : [];
  const selectedBirthdays = selected ? (birthdaysByDate.get(selected) ?? []) : [];

  return (
    <>
      <div
        dir="ltr"
        className="overflow-x-auto rounded-lg border border-slate-800 [overscroll-behavior-x:contain]"
      >
        <table className="w-full table-fixed border-collapse text-sm">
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
            {weeks.map((week, wi) => (
              <tr key={wi}>
                {week.map((cell, di) => {
                  const dayNotes = cell ? (notesByDate.get(cell.date) ?? []) : [];
                  const dayHolidays = cell
                    ? (holidaysByDate.get(cell.date) ?? [])
                    : [];
                  const dayBirthdays = cell
                    ? (birthdaysByDate.get(cell.date) ?? [])
                    : [];
                  const badges = [
                    ...dayHolidays.map((h) => h.label),
                    ...dayBirthdays.map(() => "🎂"),
                    ...dayNotes
                      .filter((n) => n.category !== "on_call")
                      .map((n) => getCategoryMeta(n.category).icon),
                  ];
                  const isSelected = cell?.date === selected;
                  return (
                    <td
                      key={di}
                      onClick={() => cell && selectDay(cell.date)}
                      className={`h-20 w-[14.28%] border p-1 align-top sm:h-24 ${
                        cell ? "cursor-pointer" : ""
                      } ${
                        isSelected
                          ? "border-2 border-fuchsia-400"
                          : dayHolidays.length > 0
                            ? "border-2 border-violet-500"
                            : "border-slate-800"
                      } ${
                        cell?.isToday
                          ? "bg-sky-700/40"
                          : cell?.isWeekend
                            ? "bg-amber-950/30"
                            : "bg-slate-900"
                      }`}
                    >
                      {cell && (
                        <div className="flex h-full flex-col items-center text-center">
                          <span
                            className={
                              cell.isToday
                                ? "text-xs font-bold text-sky-200"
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
                          {badges.length > 0 && (
                            <span className="mt-auto w-full truncate text-xs leading-tight text-violet-300 sm:text-sm">
                              {badges.slice(0, 2).join(" · ")}
                            </span>
                          )}
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="mt-3 rounded-lg border border-slate-700 bg-slate-800/60 p-3">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-200">
              {formatIsoDate(selected)}
            </h3>
            <div className="flex items-center gap-1">
              {admin && (
                <button
                  type="button"
                  onClick={() => setEditMode((v) => !v)}
                  aria-label="עריכה"
                  className="rounded px-2 py-1 text-slate-400 hover:bg-slate-700 hover:text-white"
                >
                  ⋮
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="סגירה"
                className="rounded px-2 py-1 text-slate-400 hover:bg-slate-700 hover:text-white"
              >
                ✕
              </button>
            </div>
          </div>

          {selectedHolidays.length === 0 &&
            selectedBirthdays.length === 0 &&
            selectedNotes.length === 0 && (
              <p className="text-xs text-slate-500">אין פרטים ליום זה</p>
            )}

          {(selectedHolidays.length > 0 || selectedBirthdays.length > 0) && (
            <ul className="mb-1 space-y-1">
              {selectedHolidays.map((h) => (
                <li
                  key={h.label}
                  className="rounded bg-violet-950/50 px-2 py-1 text-xs text-violet-300"
                >
                  {h.label}
                </li>
              ))}
              {selectedBirthdays.map((b) => (
                <li
                  key={b.name}
                  className="rounded bg-slate-900/60 px-2 py-1 text-xs"
                >
                  🎂 יום הולדת: {b.name}
                </li>
              ))}
            </ul>
          )}

          {selectedNotes.length > 0 && (
            <ul className="space-y-1">
              {selectedNotes.map((n) => {
                const meta = getCategoryMeta(n.category);
                const isWeekendShift =
                  n.category === "on_call" &&
                  n.details &&
                  (WEEKEND_SHIFT_LABELS as readonly string[]).includes(
                    n.details,
                  );
                return (
                  <li
                    key={n.id}
                    className={`flex items-center justify-between gap-2 rounded px-2 py-1 text-xs ${
                      n.category === "on_call"
                        ? "bg-sky-950/50 text-sky-300"
                        : "bg-slate-900/60"
                    }`}
                  >
                    <span>
                      <span className="font-bold">
                        {meta.icon}{" "}
                        {isWeekendShift ? n.details : meta.label}: {n.text}
                      </span>
                      {n.details && !isWeekendShift && (
                        <span className="mt-0.5 block text-[10px] text-slate-400">
                          {n.details}
                        </span>
                      )}
                    </span>
                    {admin && editMode && (
                      <button
                        type="button"
                        onClick={() => handleDelete(n.id)}
                        className="shrink-0 text-red-400 hover:text-red-300"
                      >
                        מחיקה
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          {admin && editMode && (
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="rounded border border-slate-600 bg-slate-900 px-2 py-1 text-xs text-slate-200"
              >
                {CALENDAR_NOTE_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.icon} {c.label}
                  </option>
                ))}
              </select>
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={
                  category === "on_call"
                    ? "שם העובד הכונן"
                    : category === "birthday"
                      ? "שם העובד"
                      : "שם האירוע"
                }
                list="employee-names-inline"
                className="min-w-[120px] flex-1 rounded border border-slate-600 bg-slate-900 px-2 py-1 text-xs text-slate-200"
              />
              <datalist id="employee-names-inline">
                {employeeNames.map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>
              {showShiftSelect ? (
                <select
                  value={shift}
                  onChange={(e) => setShift(e.target.value)}
                  className="min-w-[140px] flex-1 rounded border border-slate-600 bg-slate-900 px-2 py-1 text-xs text-slate-200"
                >
                  {WEEKEND_SHIFT_LABELS.map((label) => (
                    <option key={label} value={label}>
                      {label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="מיקום / שעה (לא חובה)"
                  className="min-w-[140px] flex-1 rounded border border-slate-600 bg-slate-900 px-2 py-1 text-xs text-slate-200"
                />
              )}
              <button
                type="button"
                onClick={handleAdd}
                disabled={isPending || !text.trim()}
                className="rounded bg-emerald-700 px-3 py-1 text-xs font-bold text-white hover:bg-emerald-600 disabled:opacity-50"
              >
                הוספה
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
