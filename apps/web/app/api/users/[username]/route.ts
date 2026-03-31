import { NextResponse } from "next/server";
import { users, currentUser } from "@/lib/dummy-data";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ username: string }> },
) {
  const { username } = await params;
  const user =
    username === currentUser.username
      ? currentUser
      : users.find((u) => u.username === username);

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }
  return NextResponse.json(user);
}
