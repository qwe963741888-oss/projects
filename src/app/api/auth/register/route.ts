import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcrypt";
import { getSupabaseClient } from "@/storage/database/supabase-client";

interface RegisterBody {
  username?: string;
  password?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as RegisterBody;
    const username = body.username?.trim();
    const password = body.password ?? "";

    if (!username || username.length < 2) {
      return NextResponse.json({ error: "用户名至少 2 个字符" }, { status: 400 });
    }

    if (!password || password.length < 6) {
      return NextResponse.json({ error: "密码长度至少 6 位" }, { status: 400 });
    }

    const client = getSupabaseClient();

    const { data: existingUsers, error: checkError } = await client
      .from("users")
      .select("id")
      .eq("username", username)
      .limit(1);

    if (checkError) {
      console.error("检查用户名失败:", checkError);
      return NextResponse.json({ error: "注册失败，请稍后重试" }, { status: 500 });
    }

    if (existingUsers && existingUsers.length > 0) {
      return NextResponse.json({ error: "用户名已存在" }, { status: 409 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const { data: createdUsers, error: insertError } = await client
      .from("users")
      .insert({ username, password: hashedPassword })
      .select("id, username, created_at");

    if (insertError || !createdUsers || createdUsers.length === 0) {
      console.error("创建用户失败:", insertError);
      return NextResponse.json({ error: "注册失败，请稍后重试" }, { status: 500 });
    }

    const user = createdUsers[0];
    const response = NextResponse.json({ user }, { status: 201 });

    response.cookies.set("user_id", String(user.id), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });

    response.cookies.set("username", user.username, {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });

    return response;
  } catch (error) {
    console.error("注册接口错误:", error);
    return NextResponse.json({ error: "注册失败，请稍后重试" }, { status: 500 });
  }
}
