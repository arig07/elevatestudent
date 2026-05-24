import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import VitalsWidget from "@/components/dashboard/VitalsWidget";
import GenerateButton from "@/components/dashboard/GenerateButton";
import WeekView from "@/components/schedule/WeekView";
import TodayFocus from "@/components/dashboard/TodayFocus";
import TutorPanel from "@/components/tutor/TutorPanel";
import type { ScheduleBlock } from "@/types";

interface ParsedSchedule {
  blocks: ScheduleBlock[];
  weekSummary?: string;
  capacityWarning?: string | null;
}

function parseSchedule(raw: { blocks: string } | null): ParsedSchedule | null {
  if (!raw) return null;
  try { return { blocks: JSON.parse(raw.blocks) as ScheduleBlock[] }; }
  catch { return null; }
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

const DAYS = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/sign-in");

  const [courses, assignments, rawSchedule] = await Promise.all([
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

  const schedule = parseSchedule(rawSchedule);
  const today = DAYS[new Date().getDay()];
  const todayBlocks = schedule?.blocks.filter((b) => b.dayOfWeek === today) ?? [];
  const totalWeekMinutes = schedule?.blocks.reduce((s, b) => s + b.minutesScheduled, 0) ?? 0;
  const atRiskCourses = courses.filter((c) => Number(c.currentGrade) < 80);
  const dueSoon = assignments.filter((a) => {
    const days = (new Date(a.dueDate).getTime() - Date.now()) / 86400000;
    return days >= 0 && days <= 2;
  });

  return (
    <div className="min-h-screen bg-[#F5F3FF]">
      {/* Header */}
      <header className="bg-white border-b border-purple-100 px-8 py-4 sticky top-0 z-10 backdrop-blur">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-purple-600 rounded-xl flex items-center justify-center text-white text-lg">🎓</div>
            <div className="leading-none">
              <span className="font-extrabold text-gray-900 text-base">Elevate</span>
              <br /><span className="text-purple-600 font-semibold text-xs">Student</span>
            </div>
          </div>
          <nav className="hidden md:flex items-center gap-2">
            <a href="/grade-calculator" className="text-sm font-semibold text-gray-500 hover:text-purple-700 px-4 py-2 rounded-xl hover:bg-purple-50 transition-all">📊 Grade Calc</a>
            <a href="/courses/new" className="text-sm font-semibold text-gray-500 hover:text-purple-700 px-4 py-2 rounded-xl hover:bg-purple-50 transition-all">+ Course</a>
            <a href="/assignments/new" className="text-sm font-semibold text-white bg-purple-600 px-4 py-2 rounded-xl hover:bg-purple-700 transition-all shadow-md shadow-purple-200">+ Assignment</a>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 space-y-8">
        {/* Greeting row */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">
              {getGreeting()}, {session.user.name?.split(" ")[0]} 👋
            </h1>
            <p className="text-gray-400 mt-1 text-sm">
              {assignments.length === 0
                ? "No assignments yet — add some to get started."
                : `${assignments.length} assignment${assignments.length !== 1 ? "s" : ""} on your plate${dueSoon.length > 0 ? ` · ${dueSoon.length} due within 48h` : ""}`}
            </p>
          </div>
          <GenerateButton hasSchedule={!!schedule} />
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: "📋", label: "Assignments", value: assignments.length, sub: "active", color: "bg-purple-50 border-purple-100" },
            { icon: "⏱", label: "Scheduled", value: `${(totalWeekMinutes / 60).toFixed(1)}h`, sub: "this week", color: "bg-blue-50 border-blue-100" },
            { icon: "⚠️", label: "At risk", value: atRiskCourses.length, sub: "below 80%", color: atRiskCourses.length > 0 ? "bg-red-50 border-red-100" : "bg-green-50 border-green-100" },
            { icon: "🔥", label: "Due soon", value: dueSoon.length, sub: "within 48h", color: dueSoon.length > 0 ? "bg-orange-50 border-orange-100" : "bg-green-50 border-green-100" },
          ].map((stat) => (
            <div key={stat.label} className={`rounded-2xl border p-4 ${stat.color}`}>
              <div className="text-2xl mb-1">{stat.icon}</div>
              <div className="text-2xl font-extrabold text-gray-900">{stat.value}</div>
              <div className="text-xs font-semibold text-gray-500 mt-0.5">{stat.label}</div>
              <div className="text-xs text-gray-400">{stat.sub}</div>
            </div>
          ))}
        </div>

        {/* Today's Focus */}
        {schedule && (
          <TodayFocus
            todayBlocks={todayBlocks}
            assignments={assignments as any}
            today={today}
          />
        )}

        {/* Grade Vitals */}
        <VitalsWidget courses={courses} />

        {/* Weekly Schedule */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-extrabold text-gray-900">Weekly Schedule</h2>
              {schedule?.weekSummary && (
                <p className="text-sm text-gray-500 mt-0.5">{schedule.weekSummary}</p>
              )}
            </div>
          </div>
          <WeekView
            schedule={schedule?.blocks ?? null}
            assignments={assignments as any}
            capacityWarning={schedule?.capacityWarning}
          />
        </section>
      </main>

      <TutorPanel assignments={assignments as any} />
    </div>
  );
}
