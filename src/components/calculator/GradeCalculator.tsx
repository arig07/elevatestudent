"use client";

import { useState } from "react";

interface Course { id: string; name: string; currentGrade: number; }
interface Props { courses: Course[]; }

type Mode = "impact" | "needed";

export default function GradeCalculator({ courses }: Props) {
  const [mode, setMode] = useState<Mode>("impact");
  const [selectedCourse, setSelectedCourse] = useState(courses[0]?.id ?? "");
  const [weight, setWeight] = useState("");
  const [score, setScore] = useState("");
  const [target, setTarget] = useState("");

  const course = courses.find((c) => c.id === selectedCourse);
  const currentGrade = course?.currentGrade ?? 0;
  const w = parseFloat(weight) / 100;

  // Mode 1: What will I get?
  const projected = !isNaN(w) && !isNaN(parseFloat(score)) && w > 0 && w <= 1
    ? currentGrade * (1 - w) + parseFloat(score) * w
    : null;

  // Mode 2: What score do I need?
  const needed = !isNaN(w) && !isNaN(parseFloat(target)) && w > 0 && w <= 1
    ? (parseFloat(target) - currentGrade * (1 - w)) / w
    : null;

  function gradeColor(g: number) {
    if (g >= 90) return "text-green-600";
    if (g >= 80) return "text-yellow-600";
    if (g >= 70) return "text-orange-500";
    return "text-red-600";
  }

  function gradeLetter(g: number) {
    if (g >= 93) return "A";
    if (g >= 90) return "A−";
    if (g >= 87) return "B+";
    if (g >= 83) return "B";
    if (g >= 80) return "B−";
    if (g >= 77) return "C+";
    if (g >= 73) return "C";
    if (g >= 70) return "C−";
    if (g >= 60) return "D";
    return "F";
  }

  function delta(newGrade: number) {
    const diff = newGrade - currentGrade;
    return diff > 0 ? `+${diff.toFixed(1)}%` : `${diff.toFixed(1)}%`;
  }

  return (
    <div className="space-y-6">
      {/* Mode tabs */}
      <div className="bg-white rounded-2xl p-1.5 flex gap-1 border border-purple-100 shadow-sm w-fit">
        {([["impact", "📈 What will I get?"], ["needed", "🎯 What score do I need?"]] as const).map(([m, label]) => (
          <button key={m} onClick={() => setMode(m)}
            className={`px-5 py-2 rounded-xl text-sm font-bold transition-all ${mode === m ? "bg-purple-600 text-white shadow" : "text-gray-500 hover:text-gray-800"}`}>
            {label}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Inputs */}
        <div className="bg-white rounded-2xl border border-purple-100 shadow-sm p-6 space-y-5">
          {/* Course picker */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-purple-500 mb-2">Course</label>
            {courses.length > 0 ? (
              <select value={selectedCourse} onChange={(e) => setSelectedCourse(e.target.value)}
                className="w-full border border-purple-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400 bg-[#F5F3FF]">
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>{c.name} — {c.currentGrade}%</option>
                ))}
              </select>
            ) : (
              <p className="text-sm text-gray-400">No courses yet. <a href="/courses/new" className="text-purple-600 underline">Add them first.</a></p>
            )}
          </div>

          {/* Current grade display */}
          {course && (
            <div className="bg-[#F5F3FF] rounded-xl p-4 flex items-center justify-between">
              <span className="text-sm font-semibold text-gray-600">Current grade</span>
              <span className={`text-2xl font-extrabold ${gradeColor(currentGrade)}`}>
                {currentGrade}% <span className="text-base">({gradeLetter(currentGrade)})</span>
              </span>
            </div>
          )}

          {/* Assignment weight */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-purple-500 mb-2">
              This assignment is worth
            </label>
            <div className="relative">
              <input type="number" placeholder="20" value={weight} onChange={(e) => setWeight(e.target.value)}
                min="0" max="100" step="0.1"
                className="w-full border border-purple-200 rounded-xl px-3 py-2.5 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400 bg-[#F5F3FF]" />
              <span className="absolute right-3 top-2.5 text-gray-400 font-bold text-sm">%</span>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              e.g. if the final is 20% of your grade, enter 20. For a 100-pt assignment in a 500-pt course, enter 20.
            </p>
          </div>

          {/* Mode-specific input */}
          {mode === "impact" ? (
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-purple-500 mb-2">
                Score I expect to get
              </label>
              <div className="relative">
                <input type="number" placeholder="85" value={score} onChange={(e) => setScore(e.target.value)}
                  min="0" max="100" step="0.1"
                  className="w-full border border-purple-200 rounded-xl px-3 py-2.5 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400 bg-[#F5F3FF]" />
                <span className="absolute right-3 top-2.5 text-gray-400 font-bold text-sm">%</span>
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-purple-500 mb-2">
                Grade I want to end up with
              </label>
              <div className="relative">
                <input type="number" placeholder="90" value={target} onChange={(e) => setTarget(e.target.value)}
                  min="0" max="100" step="0.1"
                  className="w-full border border-purple-200 rounded-xl px-3 py-2.5 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400 bg-[#F5F3FF]" />
                <span className="absolute right-3 top-2.5 text-gray-400 font-bold text-sm">%</span>
              </div>
            </div>
          )}
        </div>

        {/* Result */}
        <div className="bg-white rounded-2xl border border-purple-100 shadow-sm p-6 flex flex-col justify-center items-center text-center space-y-4">
          {mode === "impact" ? (
            projected !== null ? (
              <>
                <p className="text-sm font-semibold text-gray-400">Your new grade will be</p>
                <div className={`text-6xl font-extrabold ${gradeColor(projected)}`}>
                  {projected.toFixed(1)}%
                </div>
                <div className={`text-xl font-bold ${gradeColor(projected)}`}>
                  {gradeLetter(projected)}
                </div>
                <div className={`text-sm font-semibold px-3 py-1 rounded-full ${projected >= currentGrade ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>
                  {delta(projected)} from current grade
                </div>
                {/* Grade bar */}
                <div className="w-full space-y-1">
                  <div className="w-full bg-gray-100 rounded-full h-3 relative">
                    <div className="bg-gray-300 h-3 rounded-full absolute" style={{ width: `${currentGrade}%` }} />
                    <div className={`h-3 rounded-full absolute transition-all ${projected >= currentGrade ? "bg-green-400" : "bg-red-400"}`}
                      style={{ width: `${Math.min(projected, 100)}%` }} />
                  </div>
                  <div className="flex justify-between text-xs text-gray-400">
                    <span>0%</span><span>50%</span><span>100%</span>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-gray-300 space-y-2">
                <div className="text-5xl">📊</div>
                <p className="text-sm">Fill in the fields to see your projected grade</p>
              </div>
            )
          ) : (
            needed !== null ? (
              <>
                <p className="text-sm font-semibold text-gray-400">You need at least</p>
                <div className={`text-6xl font-extrabold ${needed > 100 ? "text-red-600" : needed > 90 ? "text-orange-500" : "text-green-600"}`}>
                  {needed > 100 ? "100%+" : `${needed.toFixed(1)}%`}
                </div>
                <div className={`text-sm font-semibold px-3 py-1.5 rounded-xl ${needed > 100 ? "bg-red-50 text-red-700" : needed > 90 ? "bg-orange-50 text-orange-700" : "bg-green-50 text-green-700"}`}>
                  {needed > 100
                    ? "⚠️ Not mathematically possible — focus on extra credit or talk to your teacher."
                    : needed > 90
                    ? "Tough but doable — start early."
                    : "Achievable — stay consistent."}
                </div>
                <p className="text-xs text-gray-400">
                  to bring {course?.name} from {currentGrade}% → {target}%
                </p>
              </>
            ) : (
              <div className="text-gray-300 space-y-2">
                <div className="text-5xl">🎯</div>
                <p className="text-sm">Fill in the fields to see what you need</p>
              </div>
            )
          )}
        </div>
      </div>

      {/* Quick scenarios */}
      {mode === "impact" && course && weight && !isNaN(parseFloat(weight)) && (
        <div className="bg-white rounded-2xl border border-purple-100 shadow-sm p-6">
          <h3 className="font-extrabold text-gray-900 mb-4">Quick scenarios for {course.name}</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[100, 90, 80, 70].map((s) => {
              const g = currentGrade * (1 - w) + s * w;
              return (
                <div key={s} className={`rounded-xl p-3 text-center border ${gradeColor(g).replace("text-", "border-").replace("600", "200").replace("500", "200")} bg-[#F5F3FF]`}>
                  <div className="text-xs text-gray-400 font-semibold mb-1">Score: {s}%</div>
                  <div className={`text-xl font-extrabold ${gradeColor(g)}`}>{g.toFixed(1)}%</div>
                  <div className={`text-xs font-bold ${gradeColor(g)}`}>{gradeLetter(g)}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
