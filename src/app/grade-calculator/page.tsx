import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import GradeCalculator from "@/components/calculator/GradeCalculator";
import Link from "next/link";

export default async function GradeCalculatorPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/sign-in");

  const courses = await prisma.course.findMany({
    where: { userId: session.user.id },
    orderBy: { name: "asc" },
  });

  return (
    <div className="min-h-screen bg-[#F5F3FF]">
      <header className="bg-white border-b border-purple-100 px-8 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="w-9 h-9 bg-purple-600 rounded-xl flex items-center justify-center text-white text-lg">🎓</div>
            <div className="leading-none">
              <span className="font-extrabold text-gray-900 text-base">Elevate</span>
              <br />
              <span className="text-purple-600 font-semibold text-xs">Student</span>
            </div>
          </Link>
          <Link href="/dashboard" className="text-sm font-semibold text-purple-600 hover:underline">
            ← Back to dashboard
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-8 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900">Grade Calculator</h1>
          <p className="text-gray-400 mt-1">See exactly how each assignment will move your grade — before you submit it.</p>
        </div>
        <GradeCalculator courses={courses.map(c => ({ id: c.id, name: c.name, currentGrade: Number(c.currentGrade) }))} />
      </main>
    </div>
  );
}
