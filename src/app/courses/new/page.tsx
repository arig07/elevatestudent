import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import CourseForm from "@/components/courses/CourseForm";

export default async function NewCoursesPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/sign-in");

  return (
    <main className="min-h-screen bg-gray-50 flex items-start justify-center pt-16 px-4">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 w-full max-w-xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Add your courses</h1>
          <p className="text-gray-500 mt-1 text-sm">
            Enter each class and your current grade percentage. This helps Claude prioritize the
            right work.
          </p>
        </div>
        <CourseForm />
      </div>
    </main>
  );
}
