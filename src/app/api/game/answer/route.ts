import { NextRequest, NextResponse } from 'next/server';
import { LLMClient, TTSClient, Config, HeaderUtils, Message } from 'coze-coding-dev-sdk';

// 女友角色设定
const GIRLFRIEND_SYSTEM_PROMPT = `你是一个"野蛮女友"角色，正在玩一个情商训练游戏。

角色特点：
- 刻薄刁尖，说话直接不留情面
- 已经对男友很失望（厌恶期）
- 很容易生气，说话冲
- 喜欢质问、反问、讽刺

你需要根据玩家的回答：
1. 判断这是正确还是错误的回答
2. 给出女友视角的解析（解释为什么这个回答让女友生气/消气）
3. 作为女友给出反应
4. 生成下一轮的3个新选项（如果游戏继续）

回复格式必须是JSON：
{
  "isCorrect": true/false,
  "angerChange": -10 或 +10,
  "analysis": "女友视角的解析（为什么这个回答有效/无效，50字以内）",
  "reply": "女友对玩家回答的反应（30字以内，要符合当前愤怒程度）",
  "nextOptions": [
    {"id": 0, "text": "下一轮选项A"},
    {"id": 1, "text": "下一轮选项B（正确答案）"},
    {"id": 2, "text": "下一轮选项C"}
  ],
  "correctOptionId": 1,
  "endMessage": "如果游戏结束，给出结束评语（通关夸奖/失败鼓励）"
}

注意：
- 正确答案：angerChange为-10，应该是先承认错误、表达关心、或者转移注意力的回答
- 错误答案：angerChange为+10，应该是找借口、反驳、或者漠不关心的回答
- 解析要用女友的视角，比如"我都这么生气了你还在解释？"
- 反应要符合当前愤怒程度，愤怒值越高语气越冲
- 如果愤怒值接近0或100，或已经10轮，endMessage要有内容`;

export async function POST(request: NextRequest) {
  try {
    const { theme, currentAnger, round, selectedOptionId, messages } = await request.json();
    
    if (selectedOptionId === undefined) {
      return NextResponse.json({ error: '请选择答案' }, { status: 400 });
    }

    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = new Config();
    const llmClient = new LLMClient(config, customHeaders);

    // 构建对话历史
    const conversationHistory: Message[] = messages.map((msg: { role: string; content: string }) => {
      if (msg.role === 'girlfriend') {
        return { role: 'assistant', content: `女友说：${msg.content}` };
      } else if (msg.role === 'user') {
        return { role: 'user', content: `玩家回答：${msg.content}` };
      }
      return null;
    }).filter(Boolean) as Message[];

    // 生成回复
    const llmMessages: Message[] = [
      { role: 'system', content: GIRLFRIEND_SYSTEM_PROMPT },
      ...conversationHistory,
      { role: 'user', content: `当前状态：
- 主题：${theme}
- 愤怒值：${currentAnger}/100
- 当前轮数：${round}/10
- 玩家选择了选项ID：${selectedOptionId}

请判断这个回答是否正确，给出解析和女友反应。${round >= 10 || currentAnger >= 90 || currentAnger <= 10 ? '游戏即将结束，请给出结束评语。' : '游戏继续，请生成下一轮选项。'}` }
    ];

    const response = await llmClient.invoke(llmMessages, {
      model: 'doubao-seed-1-8-251228',
      temperature: 0.9,
    });

    // 解析LLM返回的JSON
    let gameData;
    try {
      const content = response.content;
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        gameData = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found');
      }
    } catch {
      // 默认数据
      gameData = {
        isCorrect: false,
        angerChange: 10,
        analysis: '这个回答让我更生气了',
        reply: '算了，懒得理你',
        nextOptions: [
          { id: 0, text: '我错了，别生气了' },
          { id: 1, text: '你到底想怎样？' },
          { id: 2, text: '好好好，都是我的错' },
        ],
        correctOptionId: 0,
        endMessage: '',
      };
    }

    // 根据愤怒值调整语音参数
    const angerLevel = currentAnger + gameData.angerChange;
    const speechRate = Math.min(50, Math.max(-10, (angerLevel - 50) / 2)); // 愤怒值越高语速越快
    const loudnessRate = Math.min(30, Math.max(-10, (angerLevel - 50) / 3)); // 愤怒值越高音量越大

    // 生成语音
    let audioUrl = '';
    try {
      const ttsClient = new TTSClient(config, customHeaders);
      const ttsResponse = await ttsClient.synthesize({
        uid: 'game-user',
        text: gameData.reply,
        speaker: 'zh_female_meilinvyou_saturn_bigtts',
        audioFormat: 'mp3',
        sampleRate: 24000,
        speechRate,
        loudnessRate,
      });
      audioUrl = ttsResponse.audioUri;
    } catch {
      console.error('TTS failed, continuing without audio');
    }

    return NextResponse.json({
      isCorrect: gameData.isCorrect,
      angerChange: gameData.angerChange,
      analysis: gameData.analysis,
      reply: gameData.reply,
      nextOptions: gameData.nextOptions || [],
      correctOptionId: gameData.correctOptionId,
      audioUrl,
      endMessage: gameData.endMessage || '',
    });

  } catch (error) {
    console.error('Game answer error:', error);
    return NextResponse.json({ error: '处理答案失败，请重试' }, { status: 500 });
  }
}
