import { NextRequest, NextResponse } from "next/server";
import { getSupabaseClient } from "@/storage/database/supabase-client";

export async function GET(request: NextRequest) {
  try {
    const userId = request.cookies.get("user_id")?.value;

    if (!userId) {
      return NextResponse.json({ user: null });
    }

    const client = getSupabaseClient();

    const { data: foundUsers, error } = await client
      .from("users")
      .select("id, username, created_at")
      .eq("id", parseInt(userId))
      .limit(1);

    if (error || !foundUsers || foundUsers.length === 0) {
      return NextResponse.json({ user: null });
    }

    return NextResponse.json({ user: foundUsers[0] });
  } catch (error) {
    console.error("获取用户信息错误:", error);
    return NextResponse.json({ user: null });
  }
}
