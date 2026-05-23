"use client";

import type { ScheduleBlock } from "@/types";
import DayCard from "./DayCard";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;

interface Props {
  schedule: ScheduleBlock[] | null;
  assignments: Array<{
    id: string;
    title: string;
    course: { name: string };
    estimatedMinutes: number;
    dueDate: Date;
  }>;
  weekSummary?: string;
  capacityWarning?: string | null;
}

export default function WeekView({ schedule, assignments, weekSummary, capacityWarning }: Props) {
  if (!schedule) {
    return (
      <div className="rounded-xl border border-dashed border-gray-200 p-10 text-center text-gray-400">
        <p className="text-sm">No schedule generated yet.</p>
        <p className="text-sm mt-1">Add your assignments and click <strong className="text-gray-600">"Generate My Week"</strong>.</p>
      </div>
    );
  }

  const assignmentMap = Object.fromEntries(assignments.map((a) => [a.id, a]));

  return (
    <div className="space-y-4">
      {weekSummary && (
        <div className="bg-blue-50 border border-blue-100 rounded-xl px-5 py-3 text-sm text-blue-800">
          {weekSummary}
        </div>
      )}
      {capacityWarning && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-5 py-3 text-sm text-amber-800 font-medium">
          {capacityWarning}
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {DAYS.map((day) => {
          const blocks = schedule.filter((b) => b.dayOfWeek === day);
          return (
            <DayCard
              key={day}
              day={day}
              blocks={blocks}
              assignmentMap={assignmentMap}
            />
          );
        })}
      </div>
    </div>
  );
}
