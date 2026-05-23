import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const schedule = await prisma.schedule.findFirst({
    where: { userId: session.user.id },
    orderBy: { generatedAt: "desc" },
  });

  if (!schedule) return NextResponse.json(null);

  return NextResponse.json(schedule);
}
