import { NextRequest, NextResponse } from "next/server";
import { ask } from "@/lib/search";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function POST(req: NextRequest) {
  const { query, viewerEmail, contextQuery } = await req.json();

  if (!query || !viewerEmail) {
    return NextResponse.json({ error: "query and viewerEmail are required" }, { status: 400 });
  }

  await wait(500 + Math.random() * 400);

  if (query.trim().toLowerCase() === "trigger error") {
    return NextResponse.json({ error: "Connector sources unreachable" }, { status: 503 });
  }

  const result = ask(query, viewerEmail, contextQuery);
  return NextResponse.json(result);
}
