import { NextResponse } from "next/server";
import { assertAdmin } from "@/lib/role";
import { prisma } from "@/lib/prisma";

// One-time admin-triggered migration: adds the CalendarNote.details column
// in production (Turso). Safe to re-run.
export async function GET() {
  try {
    await assertAdmin();
  } catch {
    return NextResponse.json({ error: "unauthorized" }, { status: 403 });
  }

  try {
    await prisma.$executeRawUnsafe(
      `ALTER TABLE "CalendarNote" ADD COLUMN "details" TEXT`,
    );
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    });
  }
}
