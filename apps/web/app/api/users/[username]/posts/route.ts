import { NextResponse } from "next/server";
import { posts, currentUser } from "@/lib/dummy-data";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ username: string }> },
) {
  const { username } = await params;
  const userPosts = posts.filter(
    (p) =>
      p.author.username === username ||
      (username === currentUser.username && p.author.id === currentUser.id),
  );
  return NextResponse.json(userPosts);
}
