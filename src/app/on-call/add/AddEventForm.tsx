"use client";

import { useState } from "react";
import Link from "next/link";
import { addCalendarNote } from "@/app/actions";
import {
  CALENDAR_NOTE_CATEGORIES,
  WEEKEND_SHIFT_LABELS,
  getMonthNameByNum,
  isWeekendDate,
} from "@/lib/onCallSchedule/data";

export function AddEventForm({
  defaultDate,
  employeeNames,
}: {
  defaultDate: string;
  employeeNames: string[];
}) {
  const [date, setDate] = useState(defaultDate);
  const [category, setCategory] = useState<string>("on_call");
  const [text, setText] = useState("");
  const [details, setDetails] = useState("");
  const [shift, setShift] = useState<string>(WEEKEND_SHIFT_LABELS[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(
    null,
  );

  const textPlaceholder =
    category === "on_call"
      ? "שם העובד הכונן"
      : category === "birthday"
        ? "שם העובד"
        : "שם האירוע";

  const [year, month] = date.split("-");
  const viewHref = `/on-call?year=${year}&month=${encodeURIComponent(getMonthNameByNum(Number(month)))}`;
  const showShiftSelect = category === "on_call" && isWeekendDate(date);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    setIsSubmitting(true);
    setMessage(null);
    const result = await addCalendarNote(
      date,
      category,
      text.trim(),
      showShiftSelect ? shift : details.trim(),
    );
    setIsSubmitting(false);
    if ("error" in result) {
      setMessage({ type: "error", text: result.error });
      return;
    }
    setMessage({ type: "ok", text: "נוסף בהצלחה" });
    setText("");
    setDetails("");
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label className="mb-1 block text-xs text-slate-400">תאריך</label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
          className="w-full rounded border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-slate-100 [color-scheme:dark]"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs text-slate-400">סוג</label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full rounded border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-slate-100"
        >
          {CALENDAR_NOTE_CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.icon} {c.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-xs text-slate-400">
          {textPlaceholder}
        </label>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={textPlaceholder}
          list="employee-names"
          required
          className="w-full rounded border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-slate-100"
        />
        <datalist id="employee-names">
          {employeeNames.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
      </div>

      {showShiftSelect ? (
        <div>
          <label className="mb-1 block text-xs text-slate-400">משמרת</label>
          <select
            value={shift}
            onChange={(e) => setShift(e.target.value)}
            className="w-full rounded border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-slate-100"
          >
            {WEEKEND_SHIFT_LABELS.map((label) => (
              <option key={label} value={label}>
                {label}
              </option>
            ))}
          </select>
        </div>
      ) : (
        <div>
          <label className="mb-1 block text-xs text-slate-400">
            פרטים נוספים - מיקום / שעה (לא חובה)
          </label>
          <input
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="לדוגמה: חדר ישיבות הנדסה, 14:00"
            className="w-full rounded border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-slate-100"
          />
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting || !text.trim()}
        className="w-full rounded-lg bg-emerald-700 px-4 py-2 font-bold text-white hover:bg-emerald-600 disabled:opacity-50"
      >
        {isSubmitting ? "מוסיף..." : "הוספה"}
      </button>

      {message && (
        <p
          className={`text-sm ${
            message.type === "ok" ? "text-emerald-400" : "text-red-400"
          }`}
        >
          {message.type === "ok" ? "✓ " : ""}
          {message.text}
        </p>
      )}

      <Link
        href={viewHref}
        className="block text-center text-sm text-sky-400 hover:text-sky-300"
      >
        צפייה בלוח השנה
      </Link>
    </form>
  );
}
