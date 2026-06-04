"use client";

import { useState } from "react";
import WeekView from "@/components/schedule/WeekView";
import TutorPanel from "@/components/tutor/TutorPanel";
import type { ScheduleBlock } from "@/types";

interface AssignmentSummary {
  id: string;
  title: string;
  course: { name: string };
  estimatedMinutes: number;
  dueDate: Date | string;
  urgencyScore: number;
}

interface Props {
  schedule: ScheduleBlock[] | null;
  assignments: AssignmentSummary[];
  capacityWarning?: string | null;
  weekSummary?: string | null;
}

export default function DashboardClient({ schedule, assignments, capacityWarning, weekSummary }: Props) {
  const [tutorOpen, setTutorOpen] = useState(false);
  const [tutorAssignmentId, setTutorAssignmentId] = useState<string | null>(null);

  function openTutor(assignmentId: string) {
    setTutorAssignmentId(assignmentId);
    setTutorOpen(true);
  }

  return (
    <>
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-gray-900">Weekly Schedule</h2>
            {weekSummary && (
              <p className="text-sm text-gray-500 mt-0.5">{weekSummary}</p>
            )}
          </div>
        </div>
        <WeekView
          schedule={schedule}
          assignments={assignments}
          capacityWarning={capacityWarning}
          onOpenTutor={openTutor}
        />
      </section>

      <TutorPanel
        assignments={assignments}
        open={tutorOpen}
        setOpen={setTutorOpen}
        selectedAssignmentId={tutorAssignmentId}
        setSelectedAssignmentId={setTutorAssignmentId}
      />
    </>
  );
}
