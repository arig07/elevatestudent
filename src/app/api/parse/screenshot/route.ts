import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { anthropic, MODELS } from "@/lib/anthropic";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const formData = await req.formData();
  const file = formData.get("screenshot") as File | null;
  const mode = (formData.get("mode") as string) || "courses"; // "courses" | "assignments"

  if (!file) return NextResponse.json({ error: "No file uploaded" }, { status: 400 });

  const buffer = await file.arrayBuffer();
  const base64 = Buffer.from(buffer).toString("base64");
  const mediaType = file.type as "image/jpeg" | "image/png" | "image/gif" | "image/webp";

  const prompt = mode === "courses"
    ? `This is a screenshot of a student's gradebook or transcript (Aeries, PowerSchool, Canvas, or similar). Extract all visible courses and their current grade percentages.

Respond ONLY with valid JSON — no markdown, no explanation:
{
  "courses": [
    { "name": "AP World History", "currentGrade": 78.5 }
  ]
}
If no courses are visible, return { "courses": [] }.`
    : `This is a screenshot of a student's assignment list, syllabus, or homework planner. Extract all visible upcoming assignments.

Respond ONLY with valid JSON — no markdown, no explanation:
{
  "assignments": [
    {
      "title": "Chapter 5 Essay",
      "courseName": "AP World History",
      "dueDate": "2026-05-30",
      "estimatedMinutes": 90,
      "pointsPossible": 100
    }
  ]
}
For dueDate, use YYYY-MM-DD format. If a date isn't visible, make a reasonable guess 1 week from today (${new Date().toISOString().split("T")[0]}).
If estimatedMinutes isn't visible, estimate based on the assignment type (short quiz=20, essay=90, project=180).
If no assignments are visible, return { "assignments": [] }.`;

  const message = await anthropic.messages.create({
    model: MODELS.parser,
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: [
          { type: "image", source: { type: "base64", media_type: mediaType, data: base64 } },
          { type: "text", text: prompt },
        ],
      },
    ],
  });

  const content = message.content[0];
  if (content.type !== "text") return NextResponse.json({ error: "Unexpected response" }, { status: 500 });

  const clean = content.text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  try {
    return NextResponse.json(JSON.parse(clean));
  } catch {
    return NextResponse.json({ error: "Failed to parse AI response" }, { status: 500 });
  }
}
