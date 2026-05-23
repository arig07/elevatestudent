import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { computeUrgencyScore } from "@/lib/urgency";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const assignments = await prisma.assignment.findMany({
    where: { userId: session.user.id },
    include: { course: true },
    orderBy: { dueDate: "asc" },
  });

  return NextResponse.json(assignments);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { title, courseId, dueDate, estimatedMinutes, pointsPossible, description } =
    await req.json();

  if (!title || !courseId || !dueDate || !estimatedMinutes) {
    return NextResponse.json(
      { error: "title, courseId, dueDate, estimatedMinutes are required" },
      { status: 400 }
    );
  }

  const course = await prisma.course.findFirst({
    where: { id: courseId, userId: session.user.id },
  });
  if (!course) return NextResponse.json({ error: "Course not found" }, { status: 404 });

  const assignment = await prisma.assignment.create({
    data: {
      userId: session.user.id,
      courseId,
      title,
      description,
      dueDate: new Date(dueDate),
      estimatedMinutes,
      pointsPossible: pointsPossible ?? 100,
    },
    include: { course: true },
  });

  const urgencyScore = computeUrgencyScore(assignment);
  await prisma.assignment.update({ where: { id: assignment.id }, data: { urgencyScore } });

  return NextResponse.json({ ...assignment, urgencyScore }, { status: 201 });
}
