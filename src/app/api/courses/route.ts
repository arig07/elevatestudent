import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const courses = await prisma.course.findMany({
    where: { userId: session.user.id },
    orderBy: { name: "asc" },
  });

  return NextResponse.json(courses);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { name, currentGrade } = await req.json();
  if (!name || currentGrade === undefined) {
    return NextResponse.json({ error: "name and currentGrade are required" }, { status: 400 });
  }

  const course = await prisma.course.create({
    data: { userId: session.user.id, name, currentGrade },
  });

  return NextResponse.json(course, { status: 201 });
}
