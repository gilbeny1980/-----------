import { NextResponse } from "next/server";
import { assertAdmin } from "@/lib/role";
import { prisma } from "@/lib/prisma";

// One-time admin-triggered migration: creates the CalendarNote table in
// production (Turso). Safe to re-run - each statement is idempotent.
export async function GET() {
  try {
    await assertAdmin();
  } catch {
    return NextResponse.json({ error: "unauthorized" }, { status: 403 });
  }

  const results: { statement: string; ok: boolean; error?: string }[] = [];

  const statements = [
    `CREATE TABLE IF NOT EXISTS "CalendarNote" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "date" TEXT NOT NULL,
      "category" TEXT NOT NULL,
      "text" TEXT NOT NULL,
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE INDEX IF NOT EXISTS "CalendarNote_date_idx" ON "CalendarNote"("date")`,
  ];

  for (const statement of statements) {
    try {
      await prisma.$executeRawUnsafe(statement);
      results.push({ statement, ok: true });
    } catch (err) {
      results.push({
        statement,
        ok: false,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }

  return NextResponse.json({ results });
}
