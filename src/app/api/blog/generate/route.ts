import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';
import { LLMClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';

// LLM生成文章API
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { topic } = body;
    
    if (!topic) {
      return NextResponse.json({ error: '请提供文章主题' }, { status: 400 });
    }
    
    // 调用LLM生成文章
    const config = new Config();
    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const client = new LLMClient(config, customHeaders);
    
    const messages = [
      {
        role: 'system' as const,
        content: `你是一位恋爱情感专家，擅长用轻松幽默的风格写恋爱沟通技巧文章。
你的目标读者是那些不太会哄女友、容易说错话的男性。
文章要求：
1. 标题吸引眼球
2. 开头要有悬念或共鸣
3. 内容要有具体的场景和例子
4. 结尾要有实用的建议或模板
5. 字数300-500字
6. 风格像朋友聊天，不要太学术
7. 可以用一些表情符号增加亲和力

请返回JSON格式：
{
  "title": "文章标题",
  "summary": "文章摘要（50字以内）",
  "content": "文章正文（使用markdown格式）"
}`
      },
      {
        role: 'user' as const,
        content: `请写一篇关于"${topic}"的恋爱沟通技巧文章。`
      }
    ];
    
    const response = await client.invoke(messages, {
      model: 'doubao-seed-2-0-lite-260215',
      temperature: 0.8
    });
    
    const content = response.content;
    
    if (!content) {
      return NextResponse.json({ error: 'LLM返回内容为空' }, { status: 500 });
    }
    
    // 解析LLM返回的JSON
    let articleData;
    try {
      // 尝试提取JSON部分
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        articleData = JSON.parse(jsonMatch[0]);
      } else {
        articleData = JSON.parse(content);
      }
    } catch {
      // 如果解析失败，使用原始内容
      articleData = {
        title: topic,
        summary: topic,
        content: content
      };
    }
    
    // 保存到数据库
    const supabaseClient = getSupabaseClient();
    const { data, error } = await supabaseClient
      .from('blog_posts')
      .insert({
        title: articleData.title || topic,
        summary: articleData.summary || topic,
        content: articleData.content || content
      })
      .select()
      .single();
    
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    return NextResponse.json({ 
      message: '文章生成成功',
      article: data 
    });
    
  } catch (error) {
    console.error('Generate article error:', error);
    return NextResponse.json({ 
      error: error instanceof Error ? error.message : '生成失败' 
    }, { status: 500 });
  }
}
