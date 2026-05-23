import { NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

// 获取文章列表
export async function GET() {
  const client = getSupabaseClient();
  
  const { data, error } = await client
    .from('blog_posts')
    .select('id, title, summary, created_at')
    .order('created_at', { ascending: false });
  
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  
  return NextResponse.json({ articles: data });
}
