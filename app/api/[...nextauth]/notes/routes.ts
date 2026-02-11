// src/app/api/notes/route.ts
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/app/lib/db";
import { Note } from "@/app/models/Note";
import { getSessionUser } from "@/app/lib/getSessionUser";

export async function GET() {
  // Get all notes for current user
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const notes = await Note.find({ userId: user.id }).sort({ createdAt: -1 });

  return NextResponse.json(notes, { status: 200 });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { title, content } = await req.json();

  if (!title || !content) {
    return NextResponse.json(
      { message: "Title and content are required" },
      { status: 400 }
    );
  }

  await connectDB();

  const note = await Note.create({
    userId: user.id,
    title,
    content,
  });

  return NextResponse.json(note, { status: 201 });
}
