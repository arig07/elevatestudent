import type { Course } from "@prisma/client";

interface Props { courses: Course[]; }

function gradeStyle(grade: number) {
  if (grade >= 90) return { bar: "bg-green-400", text: "text-green-700", bg: "bg-green-50 border-green-100", ring: "ring-green-200", label: "A", emoji: "🟢" };
  if (grade >= 80) return { bar: "bg-blue-400",  text: "text-blue-700",  bg: "bg-blue-50 border-blue-100",   ring: "ring-blue-200",  label: "B", emoji: "🔵" };
  if (grade >= 70) return { bar: "bg-yellow-400",text: "text-yellow-700",bg: "bg-yellow-50 border-yellow-100",ring: "ring-yellow-200",label: "C", emoji: "🟡" };
  if (grade >= 60) return { bar: "bg-orange-400",text: "text-orange-700",bg: "bg-orange-50 border-orange-100",ring: "ring-orange-200",label: "D", emoji: "🟠" };
  return             { bar: "bg-red-400",   text: "text-red-700",   bg: "bg-red-50 border-red-100",     ring: "ring-red-200",   label: "F", emoji: "🔴" };
}

export default function VitalsWidget({ courses }: Props) {
  if (courses.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-dashed border-purple-200 p-8 text-center">
        <div className="text-4xl mb-3">📚</div>
        <p className="font-extrabold text-gray-700">No courses yet</p>
        <p className="text-gray-400 text-sm mt-1">
          <a href="/courses/new" className="text-purple-600 font-semibold hover:underline">Add your courses →</a>
        </p>
      </div>
    );
  }

  const avg = courses.reduce((s, c) => s + Number(c.currentGrade), 0) / courses.length;

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-extrabold text-gray-900">Grade Vitals</h2>
        <div className="text-sm text-gray-400 font-semibold">GPA avg: <span className="text-gray-700 font-extrabold">{avg.toFixed(1)}%</span></div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
        {courses.map((course) => {
          const grade = Number(course.currentGrade);
          const s = gradeStyle(grade);
          return (
            <div key={course.id} className={`bg-white rounded-2xl border p-4 space-y-3 hover:shadow-md transition-shadow ${s.bg}`}>
              {/* Grade circle */}
              <div className="flex items-start justify-between">
                <div className={`text-2xl font-extrabold ${s.text}`}>{grade}%</div>
                <span className={`text-xs font-extrabold px-2 py-1 rounded-xl bg-white border ${s.text}`}>
                  {s.label}
                </span>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                <div className={`h-2 rounded-full transition-all ${s.bar}`} style={{ width: `${grade}%` }} />
              </div>

              <p className="text-xs font-bold text-gray-700 truncate leading-tight">{course.name}</p>

              {grade < 80 && (
                <div className={`text-xs font-bold px-2 py-1 rounded-lg text-center ${s.text} bg-white border ${s.text.replace("text-","border-")}`}>
                  {s.emoji} Needs attention
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
