"use client";

import { useState } from "react";
import type { ScheduleBlock } from "@/types";

interface Assignment {
  id: string; title: string; course: { name: string };
  estimatedMinutes: number; dueDate: Date | string; urgencyScore: number;
}

interface Props {
  block: ScheduleBlock;
  assignment: Assignment;
  priority: number;
  onOpenTutor?: (assignmentId: string) => void;
}

function getUrgency(dueDate: Date | string) {
  const days = (new Date(dueDate).getTime() - Date.now()) / 86400000;
  if (days < 0)  return { level: "overdue",   bg: "bg-red-50",    border: "border-red-300",    badge: "bg-red-500 text-white",    dot: "bg-red-500",    label: "OVERDUE" };
  if (days < 1)  return { level: "today",     bg: "bg-red-50",    border: "border-red-200",    badge: "bg-red-400 text-white",    dot: "bg-red-400",    label: "DUE TODAY" };
  if (days < 2)  return { level: "tomorrow",  bg: "bg-orange-50", border: "border-orange-200", badge: "bg-orange-400 text-white", dot: "bg-orange-400", label: "TOMORROW" };
  if (days < 4)  return { level: "soon",      bg: "bg-yellow-50", border: "border-yellow-200", badge: "bg-yellow-500 text-white", dot: "bg-yellow-400", label: `${Math.ceil(days)}d left` };
  if (days < 8)  return { level: "thisweek",  bg: "bg-purple-50", border: "border-purple-200", badge: "bg-purple-500 text-white", dot: "bg-purple-400", label: `${Math.ceil(days)}d left` };
  return          { level: "later",    bg: "bg-gray-50",   border: "border-gray-200",   badge: "bg-gray-400 text-white",   dot: "bg-gray-300",   label: `${Math.ceil(days)}d left` };
}

export default function AssignmentBlock({ block, assignment, priority, onOpenTutor }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [explanation, setExplanation] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const u = getUrgency(assignment.dueDate);
  const hours = Math.floor(block.minutesScheduled / 60);
  const mins = block.minutesScheduled % 60;
  const timeLabel = hours > 0 ? `${hours}h${mins > 0 ? ` ${mins}m` : ""}` : `${mins}m`;
  const dueDate = new Date(assignment.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" });

  async function fetchExplanation() {
    if (explanation) { setExpanded((e) => !e); return; }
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
    } finally { setLoading(false); }
  }

  return (
    <div className={`rounded-xl border p-3 space-y-2 ${u.bg} ${u.border}`}>
      {/* Top row */}
      <div className="flex items-start gap-2">
        {/* Priority number */}
        <span className="flex-shrink-0 mt-0.5 w-5 h-5 rounded-full bg-white border border-gray-200 text-xs font-extrabold text-gray-500 flex items-center justify-center shadow-sm">
          {priority}
        </span>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className={`w-2 h-2 rounded-full flex-shrink-0 ${u.dot}`} />
            <p className="font-extrabold text-gray-900 text-xs leading-tight truncate">{assignment.title}</p>
          </div>
          <p className="text-gray-400 text-xs mt-0.5">{assignment.course.name}</p>
        </div>

        <div className="flex-shrink-0 text-right space-y-1">
          <div className="text-xs font-extrabold text-gray-700 bg-white rounded-lg px-2 py-0.5 border border-gray-100 shadow-sm">{timeLabel}</div>
        </div>
      </div>

      {/* Due date badge */}
      <div className="flex items-center justify-between">
        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${u.badge}`}>
          {u.label}
        </span>
        <span className="text-xs text-gray-400">Due {dueDate}</span>
      </div>

      {/* Action buttons row */}
      <div className="flex items-center justify-between gap-2">
        <button onClick={fetchExplanation} className="text-xs font-bold text-purple-600 hover:text-purple-800 hover:underline transition-colors">
          {expanded ? "▲ Hide" : "▼ Why this day?"}
        </button>

        {onOpenTutor && (
          <button
            onClick={() => onOpenTutor(assignment.id)}
            className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg bg-purple-600 text-white hover:bg-purple-700 transition-all shadow-sm hover:shadow-md hover:scale-105 active:scale-95"
          >
            🎓 Ask tutor
          </button>
        )}
      </div>

      {expanded && (
        <div className="bg-white/80 rounded-xl p-2.5 text-xs text-gray-600 leading-relaxed border border-white">
          {loading ? (
            <span className="text-gray-400 italic">Claude is thinking...</span>
          ) : (
            explanation ?? block.reasoning
          )}
        </div>
      )}
    </div>
  );
}
