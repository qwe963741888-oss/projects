import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcrypt";
import { getSupabaseClient } from "@/storage/database/supabase-client";

interface LoginBody {
  username?: string;
  password?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as LoginBody;
    const username = body.username?.trim();
    const password = body.password ?? "";

    if (!username || !password) {
      return NextResponse.json({ error: "请输入用户名和密码" }, { status: 400 });
    }

    const client = getSupabaseClient();

    const { data: users, error } = await client
      .from("users")
      .select("id, username, password, created_at")
      .eq("username", username)
      .limit(1);

    if (error) {
      console.error("查询用户失败:", error);
      return NextResponse.json({ error: "登录失败，请稍后重试" }, { status: 500 });
    }

    if (!users || users.length === 0) {
      return NextResponse.json({ error: "用户名或密码错误" }, { status: 401 });
    }

    const user = users[0];
    const isValid = await bcrypt.compare(password, user.password);

    if (!isValid) {
      return NextResponse.json({ error: "用户名或密码错误" }, { status: 401 });
    }

    const response = NextResponse.json(
      {
        user: {
          id: user.id,
          username: user.username,
          created_at: user.created_at,
        },
      },
      { status: 200 }
    );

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
    console.error("登录接口错误:", error);
    return NextResponse.json({ error: "登录失败，请稍后重试" }, { status: 500 });
  }
}
