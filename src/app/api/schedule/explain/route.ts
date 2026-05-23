import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { anthropic, MODELS } from "@/lib/anthropic";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { assignmentId, reasoning } = await req.json();

  const assignment = await prisma.assignment.findFirst({
    where: { id: assignmentId, userId: session.user.id },
    include: { course: true },
  });

  if (!assignment) return NextResponse.json({ error: "Assignment not found" }, { status: 404 });

  const message = await anthropic.messages.create({
    model: MODELS.scheduler,
    max_tokens: 512,
    messages: [
      {
        role: "user",
        content: `A student is asking why "${assignment.title}" (${assignment.course.name}) was scheduled on a specific day. The original scheduling reasoning was: "${reasoning}". Expand on this in 2-3 sentences — mention the grade context (${Number(assignment.course.currentGrade)}%), the deadline (${assignment.dueDate.toDateString()}), and the estimated time needed (${assignment.estimatedMinutes} min). Be direct and helpful.`,
      },
    ],
  });

  const content = message.content[0];
  if (content.type !== "text") {
    return NextResponse.json({ error: "Unexpected response" }, { status: 500 });
  }

  return NextResponse.json({ explanation: content.text });
}
