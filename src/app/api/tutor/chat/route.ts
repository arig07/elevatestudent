import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { anthropic, MODELS } from "@/lib/anthropic";
import type Anthropic from "@anthropic-ai/sdk";

interface TextMessage { role: "user" | "assistant"; content: string; }
interface ImageAttachment { base64: string; mediaType: string; }

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { assignmentId, message, history = [], image } = await req.json() as {
    assignmentId: string;
    message: string;
    history: TextMessage[];
    image?: ImageAttachment;
  };

  const assignment = await prisma.assignment.findFirst({
    where: { id: assignmentId, userId: session.user.id },
    include: { course: true },
  });

  if (!assignment) return NextResponse.json({ error: "Assignment not found" }, { status: 404 });

  const systemPrompt = `You are a Socratic academic tutor helping a high school student with "${assignment.title}" (${assignment.course.name}).

Your rules:
1. NEVER give the answer directly. Always ask a guiding question instead.
2. If a student uploads an image (homework, notes, textbook page), analyze it and ask a question about what you see — help them notice what they're missing.
3. Break complex problems into smaller steps, one question at a time.
4. When stuck, offer a hint — framed as a question.
5. Praise effort and reasoning, not just correct answers.
6. If they ask you to "just give me the answer," explain why that won't help, then redirect.

Be warm, concise, and direct. 1-3 sentences per response.`;

  // Build the current user message (with optional image)
  const userContent: Anthropic.Messages.ContentBlockParam[] = [];

  if (image) {
    userContent.push({
      type: "image",
      source: {
        type: "base64",
        media_type: image.mediaType as "image/jpeg" | "image/png" | "image/gif" | "image/webp",
        data: image.base64,
      },
    });
  }

  userContent.push({ type: "text", text: message || "What do you see in this image?" });

  // Build history as simple text messages
  const historyMessages: Anthropic.Messages.MessageParam[] = history.map((m) => ({
    role: m.role,
    content: m.content,
  }));

  const response = await anthropic.messages.create({
    model: MODELS.tutor,
    max_tokens: 512,
    system: systemPrompt,
    messages: [...historyMessages, { role: "user", content: userContent }],
  });

  const content = response.content[0];
  if (content.type !== "text") return NextResponse.json({ error: "Unexpected response" }, { status: 500 });

  return NextResponse.json({ reply: content.text });
}
