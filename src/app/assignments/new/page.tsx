import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AssignmentForm from "@/components/assignments/AssignmentForm";

export default async function NewAssignmentsPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/sign-in");

  const courses = await prisma.course.findMany({
    where: { userId: session.user.id },
    orderBy: { name: "asc" },
  });

  if (courses.length === 0) redirect("/courses/new");

  return (
    <main className="min-h-screen bg-gray-50 flex items-start justify-center pt-16 px-4">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 w-full max-w-xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Add your assignments</h1>
          <p className="text-gray-500 mt-1 text-sm">
            What&apos;s due this week? Add everything — Claude will figure out the order.
          </p>
        </div>
        <AssignmentForm courses={courses} />
      </div>
    </main>
  );
}
