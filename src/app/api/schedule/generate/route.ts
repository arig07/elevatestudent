import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { anthropic, MODELS } from "@/lib/anthropic";
import { buildSchedulerPrompt } from "@/lib/scheduler-prompt";
import { computeUrgencyScore } from "@/lib/urgency";
import type { SchedulerResponse } from "@/types";

export async function POST() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const [courses, assignments] = await Promise.all([
    prisma.course.findMany({ where: { userId: session.user.id } }),
    prisma.assignment.findMany({
      where: { userId: session.user.id, completed: false },
      include: { course: true },
    }),
  ]);

  if (assignments.length === 0) {
    return NextResponse.json({ error: "No assignments to schedule" }, { status: 400 });
  }

  // Recompute urgency scores before scheduling
  const scoredAssignments = assignments.map((a) => ({
    ...a,
    urgencyScore: computeUrgencyScore(a),
  }));

  const prompt = buildSchedulerPrompt(user, courses, scoredAssignments);

  const message = await anthropic.messages.create({
    model: MODELS.scheduler,
    max_tokens: 2048,
    messages: [{ role: "user", content: prompt }],
  });

  const content = message.content[0];
  if (content.type !== "text") {
    return NextResponse.json({ error: "Unexpected response from Claude" }, { status: 500 });
  }

  // Strip markdown code fences if Claude wrapped the JSON in ```json ... ```
  const rawText = content.text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();

  let parsed: SchedulerResponse;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    console.error("Claude raw response:", content.text);
    return NextResponse.json({ error: "Failed to parse Claude response" }, { status: 500 });
  }

  const now = new Date();
  const monday = new Date(now);
  monday.setDate(now.getDate() - now.getDay() + 1);
  monday.setHours(0, 0, 0, 0);

  const schedule = await prisma.schedule.create({
    data: {
      userId: session.user.id,
      weekStart: monday,
      blocks: JSON.stringify(parsed.blocks),
    },
  });

  return NextResponse.json({
    id: schedule.id,
    weekSummary: parsed.weekSummary,
    capacityWarning: parsed.capacityWarning,
    blocks: parsed.blocks,
  });
}
