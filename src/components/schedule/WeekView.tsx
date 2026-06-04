"use client";

import type { ScheduleBlock } from "@/types";
import DayCard from "./DayCard";

const DAYS = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"] as const;

interface AssignmentSummary {
  id: string; title: string; course: { name: string };
  estimatedMinutes: number; dueDate: Date | string; urgencyScore: number;
}

interface Props {
  schedule: ScheduleBlock[] | null;
  assignments: AssignmentSummary[];
  capacityWarning?: string | null;
  onOpenTutor?: (assignmentId: string) => void;
}

function getTodayName() {
  return ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][new Date().getDay()];
}

export default function WeekView({ schedule, assignments, capacityWarning, onOpenTutor }: Props) {
  if (!schedule) {
    return (
      <div className="bg-white rounded-3xl border border-purple-100 p-12 text-center shadow-sm">
        <div className="text-5xl mb-4">📅</div>
        <h3 className="font-extrabold text-gray-800 text-lg">No schedule yet</h3>
        <p className="text-gray-400 text-sm mt-1">Add assignments and click <strong className="text-purple-600">Generate My Week</strong> to get started.</p>
      </div>
    );
  }

  const assignmentById = Object.fromEntries(assignments.map((a) => [a.id, a]));
  const assignmentByTitle = Object.fromEntries(assignments.map((a) => [a.title.toLowerCase(), a]));
  const lookup = (id: string) => assignmentById[id] ?? assignmentByTitle[id.toLowerCase()];

  const today = getTodayName();

  return (
    <div className="space-y-4">
      {capacityWarning && (
        <div className="bg-orange-50 border border-orange-200 rounded-2xl px-5 py-4 flex items-start gap-3">
          <span className="text-orange-500 text-xl flex-shrink-0">⚠️</span>
          <p className="text-orange-800 text-sm font-semibold">{capacityWarning}</p>
        </div>
      )}

      {/* Legend */}
      <div className="flex items-center gap-4 flex-wrap text-xs font-semibold">
        <span className="text-gray-400 uppercase tracking-widest">Priority:</span>
        {[
          { color: "bg-red-400", label: "Overdue / Due today" },
          { color: "bg-orange-400", label: "Due tomorrow" },
          { color: "bg-yellow-400", label: "Due in 2–3 days" },
          { color: "bg-purple-400", label: "Due later" },
        ].map((l) => (
          <span key={l.label} className="flex items-center gap-1.5 text-gray-500">
            <span className={`w-2.5 h-2.5 rounded-full ${l.color}`} />
            {l.label}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {DAYS.map((day) => {
          const blocks = schedule.filter((b) => b.dayOfWeek === day);
          const resolved = blocks
            .map((b) => ({ block: b, assignment: lookup(b.assignmentId) }))
            .filter((r): r is { block: ScheduleBlock; assignment: AssignmentSummary } => !!r.assignment);

          return (
            <DayCard
              key={day}
              day={day}
              isToday={day === today}
              blocks={resolved.map((r) => r.block)}
              assignmentMap={Object.fromEntries(resolved.map((r) => [r.block.assignmentId, r.assignment]))}
              onOpenTutor={onOpenTutor}
            />
          );
        })}
      </div>
    </div>
  );
}
