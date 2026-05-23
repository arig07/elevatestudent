"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CourseForm() {
  const router = useRouter();
  const [rows, setRows] = useState([{ name: "", currentGrade: "" }]);
  const [saving, setSaving] = useState(false);

  function addRow() {
    setRows((r) => [...r, { name: "", currentGrade: "" }]);
  }

  function updateRow(i: number, field: "name" | "currentGrade", value: string) {
    setRows((r) => r.map((row, idx) => (idx === i ? { ...row, [field]: value } : row)));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await Promise.all(
        rows
          .filter((r) => r.name && r.currentGrade)
          .map((r) =>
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
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-3">
        {rows.map((row, i) => (
          <div key={i} className="flex gap-3">
            <input
              type="text"
              placeholder="Course name (e.g. AP World History)"
              value={row.name}
              onChange={(e) => updateRow(i, "name", e.target.value)}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <input
              type="number"
              placeholder="Grade %"
              value={row.currentGrade}
              onChange={(e) => updateRow(i, "currentGrade", e.target.value)}
              min="0"
              max="100"
              step="0.1"
              className="w-24 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={addRow}
        className="text-sm text-blue-600 hover:underline"
      >
        + Add another course
      </button>
      <button
        type="submit"
        disabled={saving}
        className="w-full bg-blue-600 text-white font-semibold py-3 rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50"
      >
        {saving ? "Saving..." : "Save & Continue"}
      </button>
    </form>
  );
}
