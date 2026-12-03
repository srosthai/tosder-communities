import { NextResponse } from "next/server";
import { getSuperAdminApiProfile } from "@/lib/permissions";
import { sendTelegramMessage, testNoticeMessage } from "@/lib/telegram";

export async function POST() {
  const admin = await getSuperAdminApiProfile();
  if (!admin) {
    return NextResponse.json({ error: "SuperAdmin access required." }, { status: 403 });
  }

  const result = await sendTelegramMessage(testNoticeMessage());
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
