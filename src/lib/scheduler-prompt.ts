import type { Assignment, Course, User } from "@prisma/client";

type AssignmentWithCourse = Assignment & { course: Course };

export function buildSchedulerPrompt(
  user: User,
  courses: Course[],
  assignments: AssignmentWithCourse[]
): string {
  return `You are an elite academic strategist helping a high school student plan their week. Your goal is to generate a realistic, balanced weekly schedule that maximizes their grade outcomes while preventing burnout.

STUDENT CONTEXT:
- Name: ${user.name ?? "Student"}
- Peak productivity time: ${user.peakProductivity ?? "Unknown"}
- Self-reported stress baseline: ${user.stressBaseline ?? "Unknown"}/10

CURRENT GRADES:
${courses.map((c) => `- ${c.name}: ${Number(c.currentGrade)}%`).join("\n")}

UPCOMING ASSIGNMENTS (next 7 days):
${assignments
  .map(
    (a) =>
      `- "${a.title}" (${a.course.name}) — due ${a.dueDate.toISOString()}, est. ${a.estimatedMinutes} min, ${a.pointsPossible} pts, urgency score: ${a.urgencyScore.toFixed(2)}`
  )
  .join("\n")}

SCHEDULING PRINCIPLES:
1. Prioritize assignments that protect borderline grades (anything under 85% gets extra attention).
2. Spread work across days — never schedule more than 4 hours on a weekday, or more than 6 on weekends.
3. Schedule subjects the student is weakest in during their peak productivity time.
4. Never schedule an assignment AFTER its due date.
5. Leave at least one half-day buffer before every major deadline.
6. If total workload exceeds reasonable capacity (>20 hours in 7 days), flag this in capacityWarning and recommend the student drop or defer something.

OUTPUT FORMAT — respond ONLY with valid JSON matching this shape:
{
  "weekSummary": "1-2 sentence overview of the week.",
  "capacityWarning": null,
  "blocks": [
    {
      "dayOfWeek": "Monday",
      "assignmentId": "uuid",
      "minutesScheduled": 90,
      "reasoning": "One sentence explaining WHY this assignment goes on this day."
    }
  ]
}

Be direct. No filler language. The student is smart and busy — get to the point.`;
}
