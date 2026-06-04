"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Course } from "@prisma/client";
import ScreenshotUploader from "@/components/upload/ScreenshotUploader";

interface Props { courses: Course[]; }
interface Row { title: string; courseId: string; dueDate: string; estimatedMinutes: string; pointsPossible: string; }
const emptyRow = (): Row => ({ title: "", courseId: "", dueDate: "", estimatedMinutes: "", pointsPossible: "100" });

export default function AssignmentForm({ courses }: Props) {
  const router = useRouter();
  const [rows, setRows] = useState<Row[]>([emptyRow()]);
  const [saving, setSaving] = useState(false);
  const [mode, setMode] = useState<"manual" | "screenshot">("manual");

  function updateRow(i: number, field: keyof Row, value: string) {
    setRows((r) => r.map((row, idx) => (idx === i ? { ...row, [field]: value } : row)));
  }

  function handleParsed(data: { assignments?: { title: string; courseName: string; dueDate: string; estimatedMinutes: number; pointsPossible: number }[] }) {
    if (!data.assignments?.length) return;

    const parsed = data.assignments.map((a) => {
      // Try to match courseName to an existing course
      const matched = courses.find((c) =>
        c.name.toLowerCase().includes(a.courseName.toLowerCase()) ||
        a.courseName.toLowerCase().includes(c.name.toLowerCase())
      );
      return {
        title: a.title,
        courseId: matched?.id ?? courses[0]?.id ?? "",
        dueDate: a.dueDate,
        estimatedMinutes: String(a.estimatedMinutes),
        pointsPossible: String(a.pointsPossible),
      };
    });

    setRows(parsed);
    setMode("manual");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await Promise.all(
        rows.filter((r) => r.title && r.courseId && r.dueDate && r.estimatedMinutes).map((r) =>
          fetch("/api/assignments", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              title: r.title, courseId: r.courseId, dueDate: r.dueDate,
              estimatedMinutes: parseInt(r.estimatedMinutes),
              pointsPossible: parseInt(r.pointsPossible),
            }),
          })
        )
      );
      router.push("/dashboard");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Toggle */}
      <div className="bg-[#F5F3FF] rounded-2xl p-1 flex gap-1 w-fit border border-purple-100">
        {([["manual", "✏️ Enter manually"], ["screenshot", "📸 Upload screenshot"]] as const).map(([m, label]) => (
          <button key={m} type="button" onClick={() => setMode(m)}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${mode === m ? "bg-white text-purple-700 shadow border border-purple-100" : "text-gray-400 hover:text-gray-700"}`}>
            {label}
          </button>
        ))}
      </div>

      {mode === "screenshot" ? (
        <div className="space-y-3">
          <ScreenshotUploader mode="assignments" onParsed={handleParsed} />
          <p className="text-xs text-gray-400 text-center">
            Upload a screenshot of Canvas, Google Classroom, or any assignment list.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {rows.map((row, i) => (
            <div key={i} className="border border-purple-100 rounded-2xl p-4 space-y-3 bg-[#F5F3FF] relative">
              {rows.length > 1 && (
                <button type="button" onClick={() => setRows((r) => r.filter((_, idx) => idx !== i))}
                  className="absolute top-3 right-3 text-gray-300 hover:text-red-400 text-lg font-bold">×</button>
              )}
              <input type="text" placeholder="Assignment title" value={row.title}
                onChange={(e) => updateRow(i, "title", e.target.value)}
                className="w-full border border-purple-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400 bg-white" required />
              <div className="grid grid-cols-2 gap-3">
                <select value={row.courseId} onChange={(e) => updateRow(i, "courseId", e.target.value)}
                  className="border border-purple-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400 bg-white" required>
                  <option value="">Select course</option>
                  {courses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <input type="date" value={row.dueDate} onChange={(e) => updateRow(i, "dueDate", e.target.value)}
                  className="border border-purple-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400 bg-white" required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1">Est. minutes</label>
                  <input type="number" placeholder="90" value={row.estimatedMinutes}
                    onChange={(e) => updateRow(i, "estimatedMinutes", e.target.value)} min="5"
                    className="w-full border border-purple-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400 bg-white" required />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1">Points possible</label>
                  <input type="number" placeholder="100" value={row.pointsPossible}
                    onChange={(e) => updateRow(i, "pointsPossible", e.target.value)} min="1"
                    className="w-full border border-purple-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400 bg-white" />
                </div>
              </div>
            </div>
          ))}
          <button type="button" onClick={() => setRows((r) => [...r, emptyRow()])}
            className="text-sm text-purple-600 font-semibold hover:underline">
            + Add another assignment
          </button>
          <button type="submit" disabled={saving}
            className="w-full bg-purple-600 text-white font-bold py-3.5 rounded-2xl hover:bg-purple-700 transition-colors disabled:opacity-50 shadow-lg shadow-purple-200 text-base">
            {saving ? "Saving..." : "✦ Generate My Week →"}
          </button>
        </form>
      )}
    </div>
  );
}
