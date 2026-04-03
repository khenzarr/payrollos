import { NextResponse } from "next/server";
import { getMode } from "../../../lib/server/owsService";

export async function GET() {
  const mode = await getMode();
  return NextResponse.json({ mode });
}
