"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Course } from "@prisma/client";

interface Props {
  courses: Course[];
}

interface Row {
  title: string;
  courseId: string;
  dueDate: string;
  estimatedMinutes: string;
  pointsPossible: string;
}

function emptyRow(): Row {
  return { title: "", courseId: "", dueDate: "", estimatedMinutes: "", pointsPossible: "100" };
}

export default function AssignmentForm({ courses }: Props) {
  const router = useRouter();
  const [rows, setRows] = useState<Row[]>([emptyRow()]);
  const [saving, setSaving] = useState(false);

  function updateRow(i: number, field: keyof Row, value: string) {
    setRows((r) => r.map((row, idx) => (idx === i ? { ...row, [field]: value } : row)));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await Promise.all(
        rows
          .filter((r) => r.title && r.courseId && r.dueDate && r.estimatedMinutes)
          .map((r) =>
            fetch("/api/assignments", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                title: r.title,
                courseId: r.courseId,
                dueDate: r.dueDate,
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
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-4">
        {rows.map((row, i) => (
          <div key={i} className="border border-gray-200 rounded-xl p-4 space-y-3">
            <input
              type="text"
              placeholder="Assignment title"
              value={row.title}
              onChange={(e) => updateRow(i, "title", e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={row.courseId}
                onChange={(e) => updateRow(i, "courseId", e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">Select course</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={row.dueDate}
                onChange={(e) => updateRow(i, "dueDate", e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Est. minutes</label>
                <input
                  type="number"
                  placeholder="90"
                  value={row.estimatedMinutes}
                  onChange={(e) => updateRow(i, "estimatedMinutes", e.target.value)}
                  min="5"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Points possible</label>
                <input
                  type="number"
                  placeholder="100"
                  value={row.pointsPossible}
                  onChange={(e) => updateRow(i, "pointsPossible", e.target.value)}
                  min="1"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => setRows((r) => [...r, emptyRow()])}
        className="text-sm text-blue-600 hover:underline"
      >
        + Add another assignment
      </button>
      <button
        type="submit"
        disabled={saving}
        className="w-full bg-blue-600 text-white font-semibold py-3 rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 text-lg"
      >
        {saving ? "Saving..." : "Generate My Week →"}
      </button>
    </form>
  );
}
