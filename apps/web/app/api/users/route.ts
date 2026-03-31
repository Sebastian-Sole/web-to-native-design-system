import { NextResponse } from "next/server";
import { users } from "@/lib/dummy-data";

export async function GET() {
  return NextResponse.json(users);
}
