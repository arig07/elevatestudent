"use client";

import { useState } from "react";
import type { ScheduleBlock } from "@/types";

interface Props {
  block: ScheduleBlock;
  assignment: {
    id: string;
    title: string;
    course: { name: string };
    estimatedMinutes: number;
    dueDate: Date;
  };
}

export default function AssignmentBlock({ block, assignment }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [explanation, setExplanation] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function fetchExplanation() {
    if (explanation) {
      setExpanded((e) => !e);
      return;
    }
    setExpanded(true);
    setLoading(true);
    try {
      const res = await fetch("/api/schedule/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assignmentId: assignment.id, reasoning: block.reasoning }),
      });
      const data = await res.json();
      setExplanation(data.explanation);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 text-xs space-y-1">
      <div className="font-semibold text-gray-900 leading-snug">{assignment.title}</div>
      <div className="text-gray-500">{assignment.course.name}</div>
      <div className="text-gray-400">{block.minutesScheduled} min</div>
      <button
        onClick={fetchExplanation}
        className="text-blue-600 hover:underline text-xs font-medium"
      >
        {expanded ? "Hide" : "Why this day?"}
      </button>
      {expanded && (
        <div className="text-gray-600 mt-1 leading-relaxed">
          {loading ? "Thinking..." : (explanation ?? block.reasoning)}
        </div>
      )}
    </div>
  );
}
