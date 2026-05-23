'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Trophy, Skull, Gamepad2, Clock, ArrowLeft, User as UserIcon } from 'lucide-react';

interface User {
  id: number;
  username: string;
}

interface GameRecord {
  id: number;
  user_id: number;
  scenario: string;
  final_score: number;
  result: string;
  played_at: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [records, setRecords] = useState<GameRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (!userStr) {
      router.push('/login');
      return;
    }

    try {
      const userData = JSON.parse(userStr);
      setUser(userData);
      fetchRecords(userData.id);
    } catch {
      localStorage.removeItem('user');
      router.push('/login');
    }
  }, [router]);

  const fetchRecords = async (userId: number) => {
    try {
      const response = await fetch(`/api/game/records/user?userId=${userId}`);
      const data = await response.json();
      if (data.records) {
        setRecords(data.records);
      }
    } catch (error) {
      console.error('获取游戏记录失败:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    router.push('/');
  };

  // 统计数据
  const totalGames = records.length;
  const wins = records.filter(r => r.result === '通关').length;
  const losses = records.filter(r => r.result === '失败').length;
  const winRate = totalGames > 0 ? Math.round((wins / totalGames) * 100) : 0;
  const avgScore = totalGames > 0 
    ? Math.round(records.reduce((sum, r) => sum + r.final_score, 0) / totalGames) 
    : 0;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-rose-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-500 mx-auto mb-4"></div>
          <p className="text-gray-500">加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50 to-white">
      {/* 导航栏 */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg overflow-hidden">
              <img 
                src="https://coze-coding-project.tos.coze.site/coze_storage_7642229024814825472/image/generate_image_dee0a61a-0b57-4081-89f6-f366811eb5b6.jpeg" 
                alt="Logo" 
                className="w-full h-full object-cover"
              />
            </div>
            <span className="font-semibold text-gray-900">野蛮女友训练器</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/game">
              <Button className="bg-gradient-to-r from-rose-500 to-orange-400 hover:from-rose-600 hover:to-orange-500 text-white rounded-full px-6">
                开始训练
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* 用户信息卡片 */}
        <Card className="shadow-lg border border-gray-100 rounded-2xl overflow-hidden mb-8">
          <div className="bg-gradient-to-r from-rose-500 to-orange-400 h-20"></div>
          <CardContent className="p-6 -mt-10">
            <div className="flex items-end gap-4">
              {/* 用户头像 */}
              <div className="w-20 h-20 rounded-full bg-white border-4 border-white shadow-lg overflow-hidden">
                <img 
                  src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.username}`}
                  alt="用户头像"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 pb-1">
                <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                  <UserIcon className="w-5 h-5 text-gray-400" />
                  {user?.username}
                </h1>
                <p className="text-gray-500 text-sm">情商修炼达人</p>
              </div>
              <Button 
                variant="outline" 
                onClick={handleLogout}
                className="rounded-xl"
              >
                退出登录
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* 统计数据 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-white shadow-sm border border-gray-100 rounded-xl p-4 text-center">
            <Gamepad2 className="w-6 h-6 text-blue-500 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900">{totalGames}</div>
            <div className="text-sm text-gray-500">总场次</div>
          </Card>
          <Card className="bg-white shadow-sm border border-gray-100 rounded-xl p-4 text-center">
            <Trophy className="w-6 h-6 text-emerald-500 mx-auto mb-2" />
            <div className="text-2xl font-bold text-emerald-600">{wins}</div>
            <div className="text-sm text-gray-500">通关</div>
          </Card>
          <Card className="bg-white shadow-sm border border-gray-100 rounded-xl p-4 text-center">
            <Skull className="w-6 h-6 text-rose-500 mx-auto mb-2" />
            <div className="text-2xl font-bold text-rose-600">{losses}</div>
            <div className="text-sm text-gray-500">失败</div>
          </Card>
          <Card className="bg-white shadow-sm border border-gray-100 rounded-xl p-4 text-center">
            <div className="text-2xl font-bold text-orange-500">{winRate}%</div>
            <div className="text-sm text-gray-500">胜率</div>
          </Card>
        </div>

        {/* 游戏记录标题 */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Clock className="w-5 h-5 text-gray-400" />
            游戏记录
          </h2>
          <Link href="/game">
            <Button variant="outline" className="rounded-xl text-sm">
              开始新游戏
            </Button>
          </Link>
        </div>

        {/* 游戏记录列表 */}
        {records.length === 0 ? (
          <Card className="shadow-sm border border-gray-100 rounded-xl p-8 text-center">
            <Gamepad2 className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">还没有游戏记录</p>
            <Link href="/game">
              <Button className="bg-gradient-to-r from-rose-500 to-orange-400 hover:from-rose-600 hover:to-orange-500 text-white rounded-xl">
                开始第一次训练
              </Button>
            </Link>
          </Card>
        ) : (
          <div className="space-y-3">
            {records.map((record) => (
              <Card 
                key={record.id} 
                className="shadow-sm border border-gray-100 rounded-xl overflow-hidden hover:shadow-md transition-shadow"
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      {/* 结果图标 */}
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        record.result === '通关' ? 'bg-emerald-100' : 'bg-rose-100'
                      }`}>
                        {record.result === '通关' ? (
                          <Trophy className="w-5 h-5 text-emerald-500" />
                        ) : (
                          <Skull className="w-5 h-5 text-rose-500" />
                        )}
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">{record.scenario}</div>
                        <div className="text-sm text-gray-500 flex items-center gap-2">
                          <Clock className="w-3 h-3" />
                          {formatDate(record.played_at)}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-lg font-bold ${
                        record.result === '通关' ? 'text-emerald-600' : 'text-rose-600'
                      }`}>
                        {record.result}
                      </div>
                      <div className="text-sm text-gray-500">
                        好感度: {record.final_score}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* 返回首页 */}
        <div className="mt-8 text-center">
          <Link href="/" className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-700 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            返回首页
          </Link>
        </div>
      </div>
    </div>
  );
}
