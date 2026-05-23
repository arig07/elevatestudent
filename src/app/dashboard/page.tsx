import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import VitalsWidget from "@/components/dashboard/VitalsWidget";
import WeekView from "@/components/schedule/WeekView";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/sign-in");

  const [courses, assignments, schedule] = await Promise.all([
    prisma.course.findMany({ where: { userId: session.user.id }, orderBy: { name: "asc" } }),
    prisma.assignment.findMany({
      where: { userId: session.user.id, completed: false },
      include: { course: true },
      orderBy: { dueDate: "asc" },
    }),
    prisma.schedule.findFirst({
      where: { userId: session.user.id },
      orderBy: { generatedAt: "desc" },
    }),
  ]);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">ElevateStudent</h1>
        <div className="flex items-center gap-3">
          <a href="/courses/new" className="text-sm text-blue-600 hover:underline">
            + Add course
          </a>
          <a href="/assignments/new" className="text-sm text-blue-600 hover:underline">
            + Add assignment
          </a>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-8">
        <VitalsWidget courses={courses} />

        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">This Week</h2>
            <form action="/api/schedule/generate" method="POST">
              <button
                type="submit"
                className="bg-blue-600 text-white font-semibold px-5 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm"
              >
                {schedule ? "Regenerate" : "Generate My Week"}
              </button>
            </form>
          </div>
          <WeekView
            schedule={schedule ? (schedule.blocks as any) : null}
            assignments={assignments as any}
            weekSummary={(schedule as any)?.weekSummary}
            capacityWarning={(schedule as any)?.capacityWarning}
          />
        </section>
      </main>
    </div>
  );
}
