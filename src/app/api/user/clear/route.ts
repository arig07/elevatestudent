import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function DELETE() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;

  // Delete in dependency order: assignments → courses → schedules
  await prisma.assignment.deleteMany({ where: { userId } });
  await prisma.course.deleteMany({ where: { userId } });
  await prisma.schedule.deleteMany({ where: { userId } });

  return NextResponse.json({ ok: true });
}
