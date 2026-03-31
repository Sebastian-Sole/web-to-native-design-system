import { NextResponse } from "next/server";
import { trendingTopics } from "@/lib/dummy-data";

export async function GET() {
  return NextResponse.json(trendingTopics);
}
