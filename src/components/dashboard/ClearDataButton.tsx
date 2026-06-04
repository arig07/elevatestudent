"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ClearDataButton() {
  const router = useRouter();
  const [stage, setStage] = useState<"idle" | "confirm" | "loading">("idle");

  async function handleClear() {
    setStage("loading");
    try {
      await fetch("/api/user/clear", { method: "DELETE" });
      router.refresh();
    } finally {
      setStage("idle");
    }
  }

  // Idle — show the initial button
  if (stage === "idle") {
    return (
      <button
        onClick={() => setStage("confirm")}
        className="text-sm font-semibold text-gray-400 hover:text-red-500 px-4 py-2 rounded-xl hover:bg-red-50 transition-all"
      >
        🗑 Clear All Data
      </button>
    );
  }

  // Loading — spinning state while API runs
  if (stage === "loading") {
    return (
      <button disabled className="text-sm font-semibold text-red-400 px-4 py-2 rounded-xl opacity-60">
        Clearing…
      </button>
    );
  }

  // Confirm — inline confirmation so user can't accidentally wipe everything
  return (
    <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-3 py-1.5">
      <span className="text-xs font-bold text-red-600">Delete all courses, assignments & schedule?</span>
      <button
        onClick={handleClear}
        className="text-xs font-extrabold bg-red-500 text-white px-3 py-1 rounded-lg hover:bg-red-600 transition-colors"
      >
        Yes, clear
      </button>
      <button
        onClick={() => setStage("idle")}
        className="text-xs font-bold text-gray-500 hover:text-gray-700 px-2 py-1 rounded-lg hover:bg-gray-100 transition-colors"
      >
        Cancel
      </button>
    </div>
  );
}
