"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function GenerateButton({ hasSchedule }: { hasSchedule: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleGenerate() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/schedule/generate", { method: "POST" });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Something went wrong");
      else router.refresh();
    } catch {
      setError("Failed to reach the server");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        onClick={handleGenerate}
        disabled={loading}
        className="bg-purple-600 text-white font-bold px-6 py-2.5 rounded-full hover:bg-purple-700 transition-colors disabled:opacity-50 shadow-md shadow-purple-200 flex items-center gap-2 text-sm"
      >
        {loading ? (
          <>⏳ Generating...</>
        ) : (
          <>{hasSchedule ? "↺ Regenerate" : "✦ Generate My Week"}</>
        )}
      </button>
      {error && <p className="text-red-500 text-xs">{error}</p>}
    </div>
  );
}
