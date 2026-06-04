import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import CourseForm from "@/components/courses/CourseForm";

export default async function NewCoursesPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/sign-in");

  return (
    <div className="min-h-screen bg-[#F5F3FF] flex flex-col">
      <header className="bg-white border-b border-purple-100 px-8 py-4">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 bg-purple-600 rounded-xl flex items-center justify-center text-white text-lg">🎓</div>
          <div className="leading-none">
            <span className="font-extrabold text-gray-900 text-base">Elevate</span>
            <br />
            <span className="text-purple-600 font-semibold text-xs">Student</span>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-start justify-center pt-16 px-4">
        <div className="bg-white rounded-3xl shadow-xl shadow-purple-100 border border-purple-50 p-8 w-full max-w-lg space-y-6">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-purple-500 mb-2">Step 1 of 2</div>
            <h1 className="text-2xl font-extrabold text-gray-900">Add your courses</h1>
            <p className="text-gray-400 mt-1 text-sm">Enter each class and your current grade. Claude uses this to protect your most at-risk grades.</p>
          </div>
          <CourseForm />
        </div>
      </main>
    </div>
  );
}
