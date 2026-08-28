import { NextRequest, NextResponse } from "next/server";
import { search } from "@/lib/search";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function POST(req: NextRequest) {
  const { query, viewerEmail } = await req.json();

  if (!query || !viewerEmail) {
    return NextResponse.json({ error: "query and viewerEmail are required" }, { status: 400 });
  }

  await wait(400 + Math.random() * 300);

  if (query.trim().toLowerCase() === "trigger error") {
    return NextResponse.json({ error: "Connector sources unreachable" }, { status: 503 });
  }

  const results = search(query, viewerEmail);
  return NextResponse.json({ results });
}
