import { NextResponse } from "next/server";
import { runMultiAgentPayroll } from "../../../lib/server/multiAgent";
import { getMode } from "../../../lib/server/owsService";

export async function POST() {
  try {
    const owsMode = await getMode();
    const payroll = runMultiAgentPayroll();
    payroll.owsMode = owsMode;
    return NextResponse.json(payroll);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
