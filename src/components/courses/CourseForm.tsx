"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ScreenshotUploader from "@/components/upload/ScreenshotUploader";

export default function CourseForm() {
  const router = useRouter();
  const [rows, setRows] = useState([{ name: "", currentGrade: "" }]);
  const [saving, setSaving] = useState(false);
  const [mode, setMode] = useState<"manual" | "screenshot">("manual");

  function updateRow(i: number, field: "name" | "currentGrade", value: string) {
    setRows((r) => r.map((row, idx) => (idx === i ? { ...row, [field]: value } : row)));
  }

  function handleParsed(data: { courses?: { name: string; currentGrade: number }[] }) {
    if (data.courses?.length) {
      setRows(data.courses.map((c) => ({ name: c.name, currentGrade: String(c.currentGrade) })));
      setMode("manual"); // switch to manual so user can review
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await Promise.all(
        rows.filter((r) => r.name && r.currentGrade).map((r) =>
          fetch("/api/courses", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: r.name, currentGrade: parseFloat(r.currentGrade) }),
          })
        )
      );
      router.push("/assignments/new");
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
          <ScreenshotUploader mode="courses" onParsed={handleParsed} />
          <p className="text-xs text-gray-400 text-center">
            After parsing, you&apos;ll be able to review and edit the detected courses.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-3">
            {rows.map((row, i) => (
              <div key={i} className="flex gap-3 items-center">
                <input type="text" placeholder="Course name (e.g. AP World History)" value={row.name}
                  onChange={(e) => updateRow(i, "name", e.target.value)}
                  className="flex-1 border border-purple-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400 bg-[#F5F3FF]" required />
                <input type="number" placeholder="Grade %" value={row.currentGrade}
                  onChange={(e) => updateRow(i, "currentGrade", e.target.value)}
                  min="0" max="100" step="0.1"
                  className="w-24 border border-purple-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400 bg-[#F5F3FF]" required />
                {rows.length > 1 && (
                  <button type="button" onClick={() => setRows((r) => r.filter((_, idx) => idx !== i))}
                    className="text-gray-300 hover:text-red-400 text-lg font-bold w-7 flex-shrink-0">×</button>
                )}
              </div>
            ))}
          </div>
          <button type="button" onClick={() => setRows((r) => [...r, { name: "", currentGrade: "" }])}
            className="text-sm text-purple-600 font-semibold hover:underline">
            + Add another course
          </button>
          <button type="submit" disabled={saving}
            className="w-full bg-purple-600 text-white font-bold py-3 rounded-2xl hover:bg-purple-700 transition-colors disabled:opacity-50 shadow-lg shadow-purple-200">
            {saving ? "Saving..." : "Save & Continue →"}
          </button>
        </form>
      )}
    </div>
  );
}
