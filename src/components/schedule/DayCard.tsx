import type { ScheduleBlock } from "@/types";
import AssignmentBlock from "./AssignmentBlock";

interface Props {
  day: string;
  blocks: ScheduleBlock[];
  assignmentMap: Record<string, {
    id: string;
    title: string;
    course: { name: string };
    estimatedMinutes: number;
    dueDate: Date;
  }>;
}

export default function DayCard({ day, blocks, assignmentMap }: Props) {
  const totalMinutes = blocks.reduce((sum, b) => sum + b.minutesScheduled, 0);
  const totalHours = (totalMinutes / 60).toFixed(1);
  const isEmpty = blocks.length === 0;

  return (
    <div className={`rounded-xl border p-4 space-y-3 ${isEmpty ? "border-dashed border-gray-200 bg-gray-50" : "border-gray-200 bg-white"}`}>
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-800 text-sm">{day}</h3>
        {!isEmpty && (
          <span className="text-xs text-gray-400">{totalHours}h</span>
        )}
      </div>
      {isEmpty ? (
        <p className="text-xs text-gray-400 text-center py-3">Free day</p>
      ) : (
        <div className="space-y-2">
          {blocks.map((block, i) => {
            const assignment = assignmentMap[block.assignmentId];
            if (!assignment) return null;
            return (
              <AssignmentBlock
                key={`${block.assignmentId}-${i}`}
                block={block}
                assignment={assignment}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
