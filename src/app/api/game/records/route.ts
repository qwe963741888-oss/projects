import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

// 保存游戏记录
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, scenario, finalScore, result } = body;

    if (!userId) {
      return NextResponse.json({ error: '用户未登录' }, { status: 401 });
    }

    if (!scenario || finalScore === undefined || !result) {
      return NextResponse.json({ error: '缺少必要参数' }, { status: 400 });
    }

    const client = getSupabaseClient();
    const { data, error } = await client
      .from('game_records')
      .insert([
        {
          user_id: userId,
          scenario,
          final_score: finalScore,
          result,
        },
      ])
      .select();

    if (error) {
      console.error('保存游戏记录失败:', error);
      return NextResponse.json({ error: '保存游戏记录失败' }, { status: 500 });
    }

    return NextResponse.json({ 
      message: '游戏记录保存成功', 
      record: data[0] 
    });
  } catch (error) {
    console.error('保存游戏记录失败:', error);
    return NextResponse.json({ error: '保存游戏记录失败' }, { status: 500 });
  }
}

// 获取用户的游戏记录
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: '缺少用户ID' }, { status: 400 });
    }

    const client = getSupabaseClient();
    const { data, error } = await client
      .from('game_records')
      .select('*')
      .eq('user_id', userId)
      .order('played_at', { ascending: false });

    if (error) {
      console.error('获取游戏记录失败:', error);
      return NextResponse.json({ error: '获取游戏记录失败' }, { status: 500 });
    }

    return NextResponse.json({ records: data });
  } catch (error) {
    console.error('获取游戏记录失败:', error);
    return NextResponse.json({ error: '获取游戏记录失败' }, { status: 500 });
  }
}
