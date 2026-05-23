'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Flame, Heart, MessageCircle, RotateCcw, Trophy, Skull, Volume2, VolumeX, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

// 预设主题
const PRESET_THEMES = [
  '忘记生日',
  '忘记纪念日', 
  '忘记送礼物',
  '约会迟到',
  '和其他女生聊天被发现',
  '玩游戏不理女友',
  '说话太直男',
  '忘记回消息',
  '乱花钱被发现了',
];

// 游戏状态类型
type GameState = 'theme-select' | 'playing' | 'success' | 'failed';

// 消息类型
interface Message {
  role: 'girlfriend' | 'user' | 'analysis';
  content: string;
  audioUrl?: string;
}

// 选项类型
interface Option {
  id: number;
  text: string;
}

// 用户类型
interface User {
  id: number;
  username: string;
}

export default function GamePage() {
  // 游戏状态
  const [gameState, setGameState] = useState<GameState>('theme-select');
  const [angerValue, setAngerValue] = useState(50);
  const [round, setRound] = useState(0);
  const [messages, setMessages] = useState<Message[]>([]);
  const [options, setOptions] = useState<Option[]>([]);
  const [currentTheme, setCurrentTheme] = useState('');
  const [customTheme, setCustomTheme] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [endMessage, setEndMessage] = useState('');
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  
  // 用户状态
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [showRecordModal, setShowRecordModal] = useState(false);
  const [recordMessage, setRecordMessage] = useState('');

  // 检查用户登录状态
  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        setCurrentUser(user);
      } catch {
        localStorage.removeItem('user');
      }
    }
  }, []);

  // 保存游戏记录
  const saveGameRecord = async (result: '通关' | '失败', finalScore: number) => {
    if (currentUser) {
      try {
        const response = await fetch('/api/game/records', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: currentUser.id,
            scenario: currentTheme,
            finalScore,
            result,
          }),
        });

        if (response.ok) {
          setRecordMessage('🎉 您的游戏记录已经保存！');
        } else {
          setRecordMessage('保存记录失败，请稍后重试');
        }
      } catch {
        setRecordMessage('保存记录失败，请稍后重试');
      }
    } else {
      setRecordMessage('💡 登录后可保存你的游戏记录');
    }
    setShowRecordModal(true);
  };

  // 开始游戏
  const startGame = async (theme: string) => {
    setIsLoading(true);
    setCurrentTheme(theme);
    setAngerValue(50);
    setRound(1);
    setMessages([]);
    setGameState('playing');

    try {
      const response = await fetch('/api/game/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ theme }),
      });
      
      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }
      
      // 添加女友消息
      const gfMessage: Message = {
        role: 'girlfriend',
        content: data.question,
        audioUrl: data.audioUrl,
      };
      setMessages([gfMessage]);
      setOptions(data.options);
      
      // 播放语音
      if (audioEnabled && data.audioUrl) {
        playAudio(data.audioUrl);
      }
    } catch {
      console.error('Failed to start game');
      setGameState('theme-select');
    } finally {
      setIsLoading(false);
    }
  };

  // 选择答案
  const selectAnswer = async (optionId: number) => {
    if (isLoading) return;
    setIsLoading(true);

    try {
      const response = await fetch('/api/game/answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          theme: currentTheme,
          currentAnger: angerValue,
          round,
          selectedOptionId: optionId,
          messages,
        }),
      });

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      // 添加用户选择消息
      const selectedOption = options.find(o => o.id === optionId);
      const userMessage: Message = {
        role: 'user',
        content: selectedOption?.text || '',
      };

      // 添加解析消息
      const analysisMessage: Message = {
        role: 'analysis',
        content: data.analysis,
      };

      // 添加女友回复消息
      const gfReplyMessage: Message = {
        role: 'girlfriend',
        content: data.reply,
        audioUrl: data.audioUrl,
      };

      setMessages(prev => [...prev, userMessage, analysisMessage, gfReplyMessage]);
      
      // 更新愤怒值
      const newAngerValue = Math.max(0, Math.min(100, angerValue + data.angerChange));
      setAngerValue(newAngerValue);
      
      // 播放语音
      if (audioEnabled && data.audioUrl) {
        playAudio(data.audioUrl);
      }

      // 检查游戏结束条件
      const newRound = round + 1;
      setRound(newRound);

      if (newAngerValue <= 0) {
        // 胜利
        setTimeout(() => {
          setEndMessage(data.endMessage || '恭喜你！成功哄好了女友！');
          setGameState('success');
          // 保存游戏记录
          saveGameRecord('通关', 100 - newAngerValue);
        }, 2000);
      } else if (newAngerValue >= 100 || newRound > 10) {
        // 失败
        setTimeout(() => {
          setEndMessage(data.endMessage || '很遗憾，女友彻底生气了...');
          setGameState('failed');
          // 保存游戏记录
          saveGameRecord('失败', 100 - newAngerValue);
        }, 2000);
      } else {
        // 继续游戏
        setOptions(data.nextOptions);
      }
    } catch {
      console.error('Failed to process answer');
    } finally {
      setIsLoading(false);
    }
  };

  // 播放音频
  const playAudio = (url: string) => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    audioRef.current = new Audio(url);
    setIsPlayingAudio(true);
    audioRef.current.play().catch(console.error);
    audioRef.current.onended = () => setIsPlayingAudio(false);
  };

  // 重置游戏
  const resetGame = () => {
    setGameState('theme-select');
    setAngerValue(50);
    setRound(0);
    setMessages([]);
    setOptions([]);
    setCurrentTheme('');
    setCustomTheme('');
    setEndMessage('');
    setShowRecordModal(false);
    setRecordMessage('');
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
  };

  // 获取愤怒值颜色
  const getAngerColor = (value: number) => {
    if (value <= 30) return 'bg-emerald-500';
    if (value <= 60) return 'bg-amber-500';
    if (value <= 80) return 'bg-orange-500';
    return 'bg-rose-500';
  };

  // 获取愤怒值表情
  const getAngerEmoji = (value: number) => {
    if (value <= 20) return '😊';
    if (value <= 40) return '😐';
    if (value <= 60) return '😠';
    if (value <= 80) return '😡';
    return '🤬';
  };

  // 主题选择界面
  const renderThemeSelect = () => (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white flex flex-col items-center justify-center p-4">
      {/* 返回按钮 */}
      <Link href="/" className="fixed top-6 left-6 z-10">
        <Button variant="ghost" className="text-gray-600 hover:text-gray-900">
          <ArrowLeft className="w-4 h-4 mr-2" />
          返回首页
        </Button>
      </Link>

      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 bg-rose-50 text-rose-600 px-4 py-2 rounded-full text-sm font-medium mb-4">
          <Flame className="w-4 h-4" />
          选择挑战场景
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          准备好了吗？
        </h1>
        <p className="text-gray-500 text-lg">选择一个场景，开始你的情商修炼</p>
      </div>

      <Card className="w-full max-w-md shadow-xl border border-gray-200 bg-white rounded-2xl">
        <CardContent className="p-6">
          <div className="grid grid-cols-2 gap-3 mb-6">
            {PRESET_THEMES.map((theme) => (
              <Button
                key={theme}
                variant="outline"
                className="h-auto py-4 text-sm border-gray-200 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 transition-all rounded-xl"
                onClick={() => startGame(theme)}
                disabled={isLoading}
              >
                {theme}
              </Button>
            ))}
          </div>

          <div className="border-t border-gray-100 pt-6">
            <p className="text-sm text-gray-400 mb-3 text-center">或者自定义场景</p>
            <div className="flex gap-3">
              <Input
                placeholder="输入你的场景..."
                value={customTheme}
                onChange={(e) => setCustomTheme(e.target.value)}
                className="border-gray-200 focus:border-rose-300 focus:ring-rose-200 rounded-xl"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && customTheme.trim()) {
                    startGame(customTheme.trim());
                  }
                }}
              />
              <Button 
                onClick={() => customTheme.trim() && startGame(customTheme.trim())}
                disabled={!customTheme.trim() || isLoading}
                className="bg-rose-500 hover:bg-rose-600 rounded-xl px-6"
              >
                开始
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="mt-8 text-center text-sm text-gray-400 space-y-1">
        <p>🎯 目标：10轮内让愤怒值归零</p>
        <p>⚠️ 愤怒值达到100则挑战失败</p>
      </div>
    </div>
  );

  // 游戏界面
  const renderPlaying = () => (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部状态栏 */}
      <div className="bg-white border-b border-gray-100 p-4 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-3">
            <Link href="/">
              <Button variant="ghost" size="sm" className="text-gray-500 hover:text-gray-900">
                <ArrowLeft className="w-4 h-4 mr-1" />
                退出
              </Button>
            </Link>
            <span className="text-sm font-medium text-gray-500">
              第 {round} / 10 轮
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setAudioEnabled(!audioEnabled)}
              className="text-gray-500 hover:text-gray-900"
            >
              {audioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </Button>
          </div>
          
          <div className="flex items-center gap-3">
            <span className="text-2xl">{getAngerEmoji(angerValue)}</span>
            <div className="flex-1">
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-gray-600 font-medium flex items-center gap-1">
                  <Flame className="w-4 h-4 text-rose-500" /> 愤怒值
                </span>
                <span className="text-rose-500 font-bold">{angerValue}/100</span>
              </div>
              <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-500 rounded-full ${getAngerColor(angerValue)}`}
                  style={{ width: `${angerValue}%` }}
                />
              </div>
            </div>
            <span className="text-2xl">{angerValue >= 50 ? '🔥' : '❤️'}</span>
          </div>
        </div>
      </div>

      {/* 对话区域 */}
      <ScrollArea className="flex-1 p-4">
        <div className="max-w-2xl mx-auto space-y-4">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`flex ${
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                  msg.role === 'girlfriend'
                    ? 'bg-rose-500 text-white rounded-tl-md'
                    : msg.role === 'user'
                    ? 'bg-gray-800 text-white rounded-tr-md'
                    : 'bg-amber-50 text-amber-800 border border-amber-200 text-sm rounded-md'
                }`}
              >
                {msg.role === 'girlfriend' && (
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs bg-rose-400/50 px-2 py-0.5 rounded-full">野蛮女友</span>
                    {msg.audioUrl && (
                      <button
                        onClick={() => playAudio(msg.audioUrl!)}
                        className="text-xs bg-rose-400/50 px-2 py-0.5 rounded-full hover:bg-rose-400/70 transition-colors"
                      >
                        🔊
                      </button>
                    )}
                  </div>
                )}
                <p className="leading-relaxed">{msg.content}</p>
              </div>
            </div>
          ))}
          
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-rose-500 text-white rounded-2xl rounded-tl-md px-4 py-3">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-white/60 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 bg-white/60 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 bg-white/60 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* 选项区域 */}
      {!isLoading && options.length > 0 && (
        <div className="bg-white border-t border-gray-100 p-4">
          <div className="max-w-2xl mx-auto">
            <p className="text-sm text-gray-500 mb-3 text-center flex items-center justify-center gap-2">
              <MessageCircle className="w-4 h-4" />
              选择你的回答
            </p>
            <div className="space-y-2">
              {options.map((option) => (
                <Button
                  key={option.id}
                  variant="outline"
                  className="w-full h-auto py-4 text-left justify-start border-gray-200 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 transition-all rounded-xl"
                  onClick={() => selectAnswer(option.id)}
                >
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-gray-100 text-gray-600 text-sm font-medium mr-3 flex-shrink-0">
                    {String.fromCharCode(65 + option.id)}
                  </span>
                  <span>{option.text}</span>
                </Button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );

  // 成功界面
  const renderSuccess = () => (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white flex flex-col items-center justify-center p-4">
      {/* 记录保存提示弹窗 */}
      {showRecordModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-sm shadow-xl bg-white rounded-2xl text-center">
            <CardContent className="p-6">
              <p className="text-lg font-medium text-gray-800">{recordMessage}</p>
              <Button
                onClick={() => setShowRecordModal(false)}
                className="mt-4 bg-emerald-500 hover:bg-emerald-600 rounded-xl px-6"
              >
                知道了
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
      <Card className="w-full max-w-md shadow-xl border border-emerald-200 bg-white rounded-2xl text-center overflow-hidden">
        <div className="bg-gradient-to-r from-emerald-500 to-teal-500 h-2" />
        <CardContent className="p-8">
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2 flex items-center justify-center gap-2">
            <Trophy className="w-6 h-6 text-emerald-500" />
            挑战成功！
          </h2>
          <p className="text-gray-500 mb-6">{endMessage}</p>
          <div className="bg-emerald-50 rounded-xl p-4 mb-6">
            <p className="text-sm text-emerald-700">
              你成功在第 {round} 轮让女友消气了！<br />
              情商等级：⭐⭐⭐⭐⭐
            </p>
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => window.location.href = '/'}
              className="flex-1 rounded-xl"
            >
              返回首页
            </Button>
            <Button
              onClick={resetGame}
              className="flex-1 bg-emerald-500 hover:bg-emerald-600 rounded-xl"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              再来一局
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  // 失败界面
  const renderFailed = () => (
    <div className="min-h-screen bg-gradient-to-b from-rose-50 to-white flex flex-col items-center justify-center p-4">
      {/* 记录保存提示弹窗 */}
      {showRecordModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-sm shadow-xl bg-white rounded-2xl text-center">
            <CardContent className="p-6">
              <p className="text-lg font-medium text-gray-800">{recordMessage}</p>
              <Button
                onClick={() => setShowRecordModal(false)}
                className="mt-4 bg-rose-500 hover:bg-rose-600 rounded-xl px-6"
              >
                知道了
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
      <Card className="w-full max-w-md shadow-xl border border-rose-200 bg-white rounded-2xl text-center overflow-hidden">
        <div className="bg-gradient-to-r from-rose-500 to-orange-500 h-2" />
        <CardContent className="p-8">
          <div className="text-6xl mb-4">💔</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2 flex items-center justify-center gap-2">
            <Skull className="w-6 h-6 text-rose-500" />
            挑战失败
          </h2>
          <p className="text-gray-500 mb-6">{endMessage}</p>
          <div className="bg-rose-50 rounded-xl p-4 mb-6">
            <p className="text-sm text-rose-700">
              别灰心！多练习几次，<br />
              你一定可以掌握哄女友的技巧！
            </p>
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => window.location.href = '/'}
              className="flex-1 rounded-xl"
            >
              返回首页
            </Button>
            <Button
              onClick={resetGame}
              className="flex-1 bg-rose-500 hover:bg-rose-600 rounded-xl"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              重新挑战
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <main className="min-h-screen">
      {gameState === 'theme-select' && renderThemeSelect()}
      {gameState === 'playing' && renderPlaying()}
      {gameState === 'success' && renderSuccess()}
      {gameState === 'failed' && renderFailed()}
    </main>
  );
}
