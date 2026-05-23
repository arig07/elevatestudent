import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { anthropic, MODELS } from "@/lib/anthropic";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

// Stretch goal: Socratic tutor that scaffolds, never solves
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { assignmentId, message, history = [] } = await req.json() as {
    assignmentId: string;
    message: string;
    history: ChatMessage[];
  };

  const assignment = await prisma.assignment.findFirst({
    where: { id: assignmentId, userId: session.user.id },
    include: { course: true },
  });

  if (!assignment) return NextResponse.json({ error: "Assignment not found" }, { status: 404 });

  const systemPrompt = `You are a Socratic academic tutor helping a high school student with "${assignment.title}" (${assignment.course.name}).

Your rules:
1. NEVER give the answer directly. Always ask a question that guides the student to figure it out themselves.
2. Break complex problems into smaller steps by asking one question at a time.
3. When the student is stuck, offer a hint — but frame it as a question.
4. Praise effort and reasoning, not just correct answers.
5. If the student asks you to "just give me the answer," explain why that wouldn't help them learn, then redirect with a question.

Be warm, encouraging, and concise. One or two sentences per response is ideal.`;

  const response = await anthropic.messages.create({
    model: MODELS.tutor,
    max_tokens: 512,
    system: systemPrompt,
    messages: [
      ...history,
      { role: "user", content: message },
    ],
  });

  const content = response.content[0];
  if (content.type !== "text") {
    return NextResponse.json({ error: "Unexpected response" }, { status: 500 });
  }

  return NextResponse.json({ reply: content.text });
}
