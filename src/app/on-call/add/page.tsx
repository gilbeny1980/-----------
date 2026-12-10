import { prisma } from "@/lib/prisma";
import { getTodayIso } from "@/lib/onCallSchedule/data";
import { AddEventForm } from "./AddEventForm";

export const dynamic = "force-dynamic";

export default async function AddCalendarEventPage() {
  const electricians = await prisma.electrician.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
  });

  return (
    <div className="flex-1 bg-slate-950 p-4 text-white">
      <section className="mx-auto max-w-md rounded-xl border border-slate-800 bg-slate-900 p-4">
        <h1 className="mb-4 flex items-center gap-2 text-lg font-bold text-emerald-300">
          <span>➕</span> הוספת אירוע ללוח שנה
        </h1>
        <AddEventForm
          defaultDate={getTodayIso()}
          employeeNames={electricians.map((e) => e.name)}
        />
      </section>
    </div>
  );
}
