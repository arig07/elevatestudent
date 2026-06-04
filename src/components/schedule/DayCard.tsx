import type { ScheduleBlock } from "@/types";
import AssignmentBlock from "./AssignmentBlock";

interface AssignmentSummary {
  id: string; title: string; course: { name: string };
  estimatedMinutes: number; dueDate: Date | string; urgencyScore: number;
}

interface Props {
  day: string; isToday: boolean;
  blocks: ScheduleBlock[];
  assignmentMap: Record<string, AssignmentSummary>;
  onOpenTutor?: (assignmentId: string) => void;
}

function getBusiestUrgency(blocks: ScheduleBlock[], map: Record<string, AssignmentSummary>) {
  let min = Infinity;
  for (const b of blocks) {
    const a = map[b.assignmentId];
    if (!a) continue;
    const days = (new Date(a.dueDate).getTime() - Date.now()) / 86400000;
    if (days < min) min = days;
  }
  return min;
}

// Short day labels with dates
function getDayDate(day: string) {
  const days = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  const today = new Date();
  const todayIdx = today.getDay();
  const dayIdx = days.indexOf(day);
  const diff = (dayIdx - todayIdx + 7) % 7;
  const date = new Date(today);
  date.setDate(today.getDate() + diff);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function DayCard({ day, isToday, blocks, assignmentMap, onOpenTutor }: Props) {
  const totalMinutes = blocks.reduce((s, b) => s + b.minutesScheduled, 0);
  const totalHours = (totalMinutes / 60).toFixed(1);
  const isEmpty = blocks.length === 0;
  const urgency = getBusiestUrgency(blocks, assignmentMap);
  const dateStr = getDayDate(day);

  // Card accent based on most urgent assignment
  const cardAccent = isEmpty ? "border-purple-100"
    : urgency < 0 ? "border-l-4 border-l-red-500 border-purple-100"
    : urgency < 1 ? "border-l-4 border-l-red-400 border-purple-100"
    : urgency < 2 ? "border-l-4 border-l-orange-400 border-purple-100"
    : urgency < 4 ? "border-l-4 border-l-yellow-400 border-purple-100"
    : "border-l-4 border-l-purple-400 border-purple-100";

  return (
    <div className={`bg-white rounded-2xl border p-4 space-y-3 shadow-sm transition-shadow hover:shadow-md ${cardAccent} ${isToday ? "ring-2 ring-purple-400 ring-offset-1" : ""}`}>
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h3 className={`font-extrabold text-sm ${isToday ? "text-purple-700" : "text-gray-800"}`}>{day}</h3>
            {isToday && <span className="text-xs bg-purple-600 text-white px-2 py-0.5 rounded-full font-bold">Today</span>}
          </div>
          <div className="text-xs text-gray-400 font-medium mt-0.5">{dateStr}</div>
        </div>
        {!isEmpty && (
          <div className="text-right">
            <div className="text-sm font-extrabold text-gray-700">{totalHours}h</div>
            <div className="text-xs text-gray-400">{blocks.length} task{blocks.length !== 1 ? "s" : ""}</div>
          </div>
        )}
      </div>

      {/* Workload bar */}
      {!isEmpty && (
        <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
          <div
            className={`h-1.5 rounded-full transition-all ${totalMinutes > 240 ? "bg-red-400" : totalMinutes > 180 ? "bg-orange-400" : "bg-purple-400"}`}
            style={{ width: `${Math.min((totalMinutes / 240) * 100, 100)}%` }}
          />
        </div>
      )}

      {/* Assignments */}
      {isEmpty ? (
        <div className="py-4 text-center">
          <div className="text-2xl mb-1">😌</div>
          <p className="text-xs text-gray-300 font-semibold">Rest day</p>
        </div>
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
                priority={i + 1}
                onOpenTutor={onOpenTutor}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
