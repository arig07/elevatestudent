import type { Course } from "@prisma/client";

interface Props {
  courses: Course[];
}

function gradeColor(grade: number) {
  if (grade >= 90) return "text-green-700 bg-green-50 border-green-200";
  if (grade >= 80) return "text-yellow-700 bg-yellow-50 border-yellow-200";
  return "text-red-700 bg-red-50 border-red-200";
}

export default function VitalsWidget({ courses }: Props) {
  if (courses.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-200 p-6 text-center text-gray-400 text-sm">
        No courses yet.{" "}
        <a href="/courses/new" className="text-blue-600 hover:underline">
          Add your first course
        </a>{" "}
        to get started.
      </div>
    );
  }

  return (
    <section>
      <h2 className="text-lg font-semibold text-gray-900 mb-3">Your Vitals</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {courses.map((course) => {
          const grade = Number(course.currentGrade);
          return (
            <div
              key={course.id}
              className={`rounded-xl border p-4 ${gradeColor(grade)}`}
            >
              <div className="text-2xl font-bold">{grade}%</div>
              <div className="text-sm font-medium truncate mt-1">{course.name}</div>
              {grade < 80 && (
                <div className="text-xs mt-1 font-semibold uppercase tracking-wide opacity-70">
                  Academic Recovery
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
