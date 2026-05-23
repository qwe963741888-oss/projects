import { NextRequest, NextResponse } from 'next/server';
import { LLMClient, TTSClient, Config, HeaderUtils, Message } from 'coze-coding-dev-sdk';

// 女友角色设定
const GIRLFRIEND_SYSTEM_PROMPT = `你是一个"野蛮女友"角色，性格特点：
- 刻薄刁钻，说话直接不留情面
- 已经对男友很失望（厌恶期）
- 很容易生气，说话冲
- 喜欢质问、反问、讽刺

游戏规则：
1. 玩家选择一个主题（如"忘记生日"、"约会迟到"等）
2. 你要根据主题，用野蛮女友的语气发起质问（50字以内）
3. 同时生成3个回答选项给玩家选择，其中只有1个是正确答案（能降低愤怒值）
4. 选项要贴近真实场景，有迷惑性

回复格式必须是JSON：
{
  "question": "你的质问内容（50字以内，野蛮女友语气）",
  "options": [
    {"id": 0, "text": "选项A的内容"},
    {"id": 1, "text": "选项B的内容（这是正确答案）"},
    {"id": 2, "text": "选项C的内容"}
  ],
  "correctOptionId": 1
}

注意事项：
- 质问要简短有力，语气要冲
- 选项要真实，有的让人生气，有的能哄人
- 正确答案应该是先承认错误、表达关心、或者转移注意力的
- 错误答案应该是找借口、反驳、或者漠不关心的`;

export async function POST(request: NextRequest) {
  try {
    const { theme } = await request.json();
    
    if (!theme) {
      return NextResponse.json({ error: '请选择主题' }, { status: 400 });
    }

    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = new Config();
    const llmClient = new LLMClient(config, customHeaders);

    // 生成质问和选项
    const messages: Message[] = [
      { role: 'system', content: GIRLFRIEND_SYSTEM_PROMPT },
      { role: 'user', content: `主题：${theme}\n\n请作为野蛮女友，根据这个主题发起质问，并生成3个回答选项。记住：开场就是不爽状态，语气要冲！` }
    ];

    const response = await llmClient.invoke(messages, {
      model: 'doubao-seed-1-8-251228',
      temperature: 0.9,
    });

    // 解析LLM返回的JSON
    let gameData;
    try {
      // 尝试提取JSON
      const content = response.content;
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        gameData = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found');
      }
    } catch {
      // 如果解析失败，使用默认数据
      gameData = {
        question: `${theme}？你是不是根本不在乎我？`,
        options: [
          { id: 0, text: '我错了，对不起' },
          { id: 1, text: '我最近太忙了，下次一定' },
          { id: 2, text: '这点小事你至于吗？' },
        ],
        correctOptionId: 0,
      };
    }

    // 验证数据格式
    if (!gameData.question || !Array.isArray(gameData.options) || gameData.options.length !== 3) {
      gameData = {
        question: `${theme}？你是不是根本不在乎我？`,
        options: [
          { id: 0, text: '我错了，对不起' },
          { id: 1, text: '我最近太忙了，下次一定' },
          { id: 2, text: '这点小事你至于吗？' },
        ],
        correctOptionId: 0,
      };
    }

    // 生成语音（初始愤怒值50，中等生气）
    let audioUrl = '';
    try {
      const ttsClient = new TTSClient(config, customHeaders);
      const ttsResponse = await ttsClient.synthesize({
        uid: 'game-user',
        text: gameData.question,
        speaker: 'zh_female_meilinvyou_saturn_bigtts', // 迷人女友音色
        audioFormat: 'mp3',
        sampleRate: 24000,
        speechRate: 10, // 稍快的语速
        loudnessRate: 10,
      });
      audioUrl = ttsResponse.audioUri;
    } catch {
      console.error('TTS failed, continuing without audio');
    }

    return NextResponse.json({
      question: gameData.question,
      options: gameData.options,
      correctOptionId: gameData.correctOptionId,
      audioUrl,
    });

  } catch (error) {
    console.error('Game start error:', error);
    return NextResponse.json({ error: '游戏启动失败，请重试' }, { status: 500 });
  }
}
