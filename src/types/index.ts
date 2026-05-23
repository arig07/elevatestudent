export interface Course {
  id: string;
  userId: string;
  name: string;
  currentGrade: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Assignment {
  id: string;
  userId: string;
  courseId: string;
  course: Course;
  title: string;
  description?: string;
  dueDate: Date;
  estimatedMinutes: number;
  pointsPossible: number;
  urgencyScore: number;
  rescheduleCount: number;
  completed: boolean;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ScheduleBlock {
  dayOfWeek: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday" | "Sunday";
  assignmentId: string;
  minutesScheduled: number;
  reasoning: string;
}

export interface Schedule {
  id: string;
  userId: string;
  weekStart: Date;
  generatedAt: Date;
  blocks: ScheduleBlock[];
  weekSummary?: string;
  capacityWarning?: string | null;
}

export interface SchedulerResponse {
  weekSummary: string;
  capacityWarning: string | null;
  blocks: ScheduleBlock[];
}
