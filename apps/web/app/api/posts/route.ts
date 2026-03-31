import { NextResponse } from "next/server";
import { posts, currentUser } from "@/lib/dummy-data";

const allPosts = [...posts];

export async function GET() {
  return NextResponse.json(allPosts);
}

export async function POST(request: Request) {
  const body = await request.json();
  const newPost = {
    id: String(Date.now()),
    author: currentUser,
    content: body.content,
    createdAt: new Date().toISOString(),
    likesCount: 0,
    retweetsCount: 0,
    repliesCount: 0,
    isLiked: false,
    isRetweeted: false,
  };
  allPosts.unshift(newPost);
  return NextResponse.json(newPost, { status: 201 });
}
