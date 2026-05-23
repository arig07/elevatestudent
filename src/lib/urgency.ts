import type { Assignment, Course } from "@prisma/client";

type AssignmentWithCourse = Assignment & { course: Course };

export function computeUrgencyScore(assignment: AssignmentWithCourse): number {
  const now = new Date();
  const hoursUntilDue = (assignment.dueDate.getTime() - now.getTime()) / (1000 * 60 * 60);

  if (hoursUntilDue <= 0) return 999;

  const denominator = Math.max(hoursUntilDue * 60, 60);
  const baseTimeUrgency = assignment.estimatedMinutes / denominator;

  const grade = Number(assignment.course.currentGrade) ?? 85;
  const gradeWeight = 1 + (90 - grade) / 100;

  const pointsWeight = 1 + assignment.pointsPossible / 200;

  const procrastinationPenalty = assignment.rescheduleCount * 0.5;

  return baseTimeUrgency * gradeWeight * pointsWeight + procrastinationPenalty;
}
