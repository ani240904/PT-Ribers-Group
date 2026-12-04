import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase";

export async function GET() {
  return NextResponse.json({
    service: "RibersGuard IAM Cloud",
    company: "PT Ribers Group",
    author: "Regfran Clyverth Riry (241011701363)",
    cloudConnected: isSupabaseConfigured,
    timestamp: new Date().toISOString(),
  });
}
