import type { Assignment, Course, User } from "@prisma/client";

type AssignmentWithCourse = Assignment & { course: Course };

export function buildSchedulerPrompt(
  user: User,
  courses: Course[],
  assignments: AssignmentWithCourse[]
): string {
  return `You are an elite academic strategist helping a high school student plan their week. Generate a realistic, balanced weekly schedule that maximizes grade outcomes while preventing burnout.

STUDENT CONTEXT:
- Name: ${user.name ?? "Student"}
- Peak productivity time: ${user.peakProductivity ?? "Unknown"}
- Stress baseline: ${user.stressBaseline ?? "Unknown"}/10

CURRENT GRADES:
${courses.map((c) => `- ${c.name}: ${c.currentGrade}%`).join("\n")}

UPCOMING ASSIGNMENTS — use the exact ID field in your response:
${assignments
  .map(
    (a) =>
      `- ID: "${a.id}" | Title: "${a.title}" | Course: ${a.course.name} | Due: ${a.dueDate.toDateString()} | Est: ${a.estimatedMinutes} min | Points: ${a.pointsPossible} | Urgency: ${a.urgencyScore.toFixed(2)}`
  )
  .join("\n")}

SCHEDULING RULES:
1. Prioritize assignments protecting borderline grades (under 85%).
2. Never exceed 4 hours on a weekday or 6 hours on a weekend.
3. Schedule weakest subjects during peak productivity time.
4. Never schedule work AFTER the due date.
5. Leave a half-day buffer before every major deadline.
6. If total workload > 20 hours, set capacityWarning explaining what to cut.

IMPORTANT: The "assignmentId" in each block MUST be the exact UUID from the ID field above, not the title.

Respond ONLY with valid JSON — no markdown, no code fences, just raw JSON:
{
  "weekSummary": "1-2 sentence overview",
  "capacityWarning": null,
  "blocks": [
    {
      "dayOfWeek": "Monday",
      "assignmentId": "<exact-uuid-from-above>",
      "minutesScheduled": 90,
      "reasoning": "One sentence explaining why this day."
    }
  ]
}`;
}
