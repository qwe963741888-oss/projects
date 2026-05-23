import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

// 获取用户的游戏记录
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: '缺少用户ID' }, { status: 400 });
    }

    const client = getSupabaseClient();
    const { data: records, error } = await client
      .from('game_records')
      .select('*')
      .eq('user_id', userId)
      .order('played_at', { ascending: false });

    if (error) {
      console.error('获取游戏记录失败:', error);
      return NextResponse.json({ error: '获取游戏记录失败' }, { status: 500 });
    }

    return NextResponse.json({ records });
  } catch (error) {
    console.error('获取游戏记录失败:', error);
    return NextResponse.json({ error: '获取游戏记录失败' }, { status: 500 });
  }
}
