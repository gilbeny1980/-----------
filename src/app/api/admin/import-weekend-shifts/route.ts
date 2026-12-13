import { NextResponse } from "next/server";
import { assertAdmin } from "@/lib/role";
import { prisma } from "@/lib/prisma";
import seed from "@/lib/onCallSchedule/weekendShiftsSeed.json";

// One-time admin-triggered import: seeds the real weekend-shift
// assignments extracted from the spreadsheet (Oct/Nov/Dec) into
// CalendarNote, since the calendar previously only showed one
// flattened name per Friday/Saturday. Safe to re-run - skips any
// (date, text, details) combination that already exists.
export async function GET() {
  try {
    await assertAdmin();
  } catch {
    return NextResponse.json({ error: "unauthorized" }, { status: 403 });
  }

  let inserted = 0;
  let skipped = 0;

  for (const entry of seed as { date: string; shift: string; name: string }[]) {
    const existing = await prisma.calendarNote.findFirst({
      where: {
        date: entry.date,
        category: "on_call",
        text: entry.name,
        details: entry.shift,
      },
    });
    if (existing) {
      skipped++;
      continue;
    }
    await prisma.calendarNote.create({
      data: {
        date: entry.date,
        category: "on_call",
        text: entry.name,
        details: entry.shift,
      },
    });
    inserted++;
  }

  return NextResponse.json({ inserted, skipped, total: seed.length });
}
