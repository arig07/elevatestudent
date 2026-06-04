import type { ScheduleBlock } from "@/types";

interface Assignment {
  id: string;
  title: string;
  course: { name: string };
  estimatedMinutes: number;
  dueDate: Date | string;
  urgencyScore: number;
}

interface Props {
  todayBlocks: ScheduleBlock[];
  assignments: Assignment[];
  today: string;
}

function getDaysUntilDue(dueDate: Date | string) {
  return (new Date(dueDate).getTime() - Date.now()) / 86400000;
}

function urgencyLabel(days: number) {
  if (days < 0) return { text: "OVERDUE", color: "bg-red-600 text-white" };
  if (days < 1) return { text: "DUE TODAY", color: "bg-red-500 text-white" };
  if (days < 2) return { text: "DUE TOMORROW", color: "bg-orange-500 text-white" };
  if (days < 4) return { text: "DUE SOON", color: "bg-yellow-500 text-white" };
  return { text: `${Math.ceil(days)}d left`, color: "bg-purple-100 text-purple-700" };
}

export default function TodayFocus({ todayBlocks, assignments, today }: Props) {
  const assignmentMap = Object.fromEntries(assignments.map((a) => [a.id, a]));
  const assignmentByTitle = Object.fromEntries(assignments.map((a) => [a.title.toLowerCase(), a]));

  const resolved = todayBlocks
    .map((b) => ({
      block: b,
      assignment: assignmentMap[b.assignmentId] ?? assignmentByTitle[b.assignmentId.toLowerCase()],
    }))
    .filter((r) => r.assignment);

  const totalMinutes = todayBlocks.reduce((s, b) => s + b.minutesScheduled, 0);
  const totalHours = (totalMinutes / 60).toFixed(1);

  if (resolved.length === 0) {
    return (
      <div className="bg-gradient-to-br from-purple-600 to-indigo-600 rounded-3xl p-6 text-white flex items-center justify-between shadow-xl shadow-purple-200">
        <div>
          <div className="text-xs font-bold uppercase tracking-widest text-purple-200 mb-1">Today · {today}</div>
          <h2 className="text-2xl font-extrabold">You&apos;re free today! 🎉</h2>
          <p className="text-purple-200 text-sm mt-1">No work scheduled — use this time to get ahead.</p>
        </div>
        <div className="text-6xl opacity-30">🌟</div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-purple-600 to-indigo-600 rounded-3xl p-6 shadow-xl shadow-purple-200">
      <div className="flex items-start justify-between mb-5">
        <div>
          <div className="text-xs font-bold uppercase tracking-widest text-purple-300 mb-1">Today · {today}</div>
          <h2 className="text-2xl font-extrabold text-white">Today&apos;s Focus</h2>
          <p className="text-purple-200 text-sm mt-0.5">{totalHours}h of work · {resolved.length} task{resolved.length !== 1 ? "s" : ""}</p>
        </div>
        <div className="bg-white/10 rounded-2xl px-4 py-3 text-center">
          <div className="text-2xl font-extrabold text-white">{totalHours}h</div>
          <div className="text-xs text-purple-200 font-semibold">scheduled</div>
        </div>
      </div>

      <div className="space-y-3">
        {resolved.map(({ block, assignment }, i) => {
          const days = getDaysUntilDue(assignment.dueDate);
          const badge = urgencyLabel(days);
          const hours = Math.floor(block.minutesScheduled / 60);
          const mins = block.minutesScheduled % 60;
          const timeLabel = hours > 0 ? `${hours}h${mins > 0 ? ` ${mins}m` : ""}` : `${mins}m`;

          return (
            <div key={i} className="bg-white/10 backdrop-blur rounded-2xl p-4 flex items-center gap-4 border border-white/10">
              <div className="w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center text-white font-extrabold text-sm flex-shrink-0">
                {i + 1}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-white text-sm truncate">{assignment.title}</span>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full flex-shrink-0 ${badge.color}`}>
                    {badge.text}
                  </span>
                </div>
                <div className="text-purple-200 text-xs mt-0.5">{assignment.course.name}</div>
              </div>
              <div className="text-right flex-shrink-0">
                <div className="text-white font-extrabold text-sm">{timeLabel}</div>
                <div className="text-purple-300 text-xs">today</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
