'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, Clock, Calendar, ChevronRight, BookOpen, Heart, Loader2, Plus, Sparkles } from 'lucide-react';

interface Article {
  id: number;
  title: string;
  summary: string;
  created_at: string;
}

export default function BlogPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [newTopic, setNewTopic] = useState('');

  useEffect(() => {
    fetchArticles();
  }, []);

  const fetchArticles = async () => {
    try {
      const response = await fetch('/api/blog/posts');
      const data = await response.json();
      if (data.articles) {
        setArticles(data.articles);
      }
    } catch (error) {
      console.error('获取文章失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    if (!newTopic.trim()) {
      alert('请输入文章主题');
      return;
    }
    
    setGenerating(true);
    try {
      const response = await fetch('/api/blog/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: newTopic })
      });
      
      const data = await response.json();
      if (data.article) {
        setArticles([data.article, ...articles]);
        setNewTopic('');
        alert('文章生成成功！');
      } else {
        alert(data.error || '生成失败');
      }
    } catch (error) {
      console.error('生成文章失败:', error);
      alert('生成失败，请重试');
    } finally {
      setGenerating(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', { 
      year: 'numeric', 
      month: '2-digit', 
      day: '2-digit' 
    }).replace(/\//g, '-');
  };

  return (
    <div className="min-h-screen bg-white">
      {/* 导航栏 */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/">
            <Button variant="ghost" className="text-gray-600 hover:text-gray-900">
              <ArrowLeft className="w-4 h-4 mr-2" />
              返回首页
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <img 
              src="https://coze-coding-project.tos.coze.site/coze_storage_7642229024814825472/image/generate_image_dee0a61a-0b57-4081-89f6-f366811eb5b6.jpeg?sign=1810886591-b0ee4ab2fa-0-a97bd92782cb2b6d19631c2a399cfb9d5ac3317a0b28d82bd7485ba798de5e1f"
              alt="Logo"
              className="w-8 h-8 rounded-xl object-cover"
            />
            <span className="text-lg font-semibold text-gray-900">恋爱攻略</span>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-16 px-6 bg-gradient-to-b from-rose-50 to-white">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-rose-50 text-rose-600 px-4 py-2 rounded-full text-sm font-medium mb-6">
            <BookOpen className="w-4 h-4" />
            情感干货 · 实战技巧
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            恋爱攻略
          </h1>
          <p className="text-xl text-gray-500 max-w-2xl mx-auto">
            来自实战经验总结，帮你避开恋爱中的那些坑
          </p>
        </div>
      </section>

      {/* 生成新文章 */}
      <section className="py-8 px-6">
        <div className="max-w-4xl mx-auto">
          <Card className="border border-rose-100 bg-gradient-to-r from-rose-50 to-orange-50">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row gap-4 items-end">
                <div className="flex-1">
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    <Sparkles className="w-4 h-4 inline mr-1" />
                    AI生成新文章
                  </label>
                  <input
                    type="text"
                    value={newTopic}
                    onChange={(e) => setNewTopic(e.target.value)}
                    placeholder="输入主题，如：如何哄女友、约会迟到怎么办..."
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-rose-300 focus:ring-2 focus:ring-rose-100 outline-none transition-all"
                  />
                </div>
                <Button
                  onClick={handleGenerate}
                  disabled={generating}
                  className="bg-gradient-to-r from-rose-500 to-orange-400 hover:from-rose-600 hover:to-orange-500 text-white rounded-xl px-6 shadow-lg shadow-rose-500/25 whitespace-nowrap"
                >
                  {generating ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      生成中...
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4 mr-2" />
                      生成文章
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* 文章列表 */}
      <section className="py-12 px-6">
        <div className="max-w-4xl mx-auto">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-rose-500" />
            </div>
          ) : articles.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-6xl mb-4">📝</div>
              <p className="text-gray-500 mb-4">暂无文章，点击上方按钮生成第一篇吧！</p>
            </div>
          ) : (
            <div className="space-y-6">
              {articles.map((article, index) => (
                <Link key={article.id} href={`/blog/${article.id}`}>
                  <Card className="border border-gray-100 hover:border-rose-200 hover:shadow-lg transition-all duration-300 cursor-pointer overflow-hidden group">
                    <CardContent className="p-0">
                      <div className="flex flex-col md:flex-row">
                        {/* 左侧编号 */}
                        <div className="w-full md:w-24 bg-gradient-to-br from-rose-500 to-orange-400 flex items-center justify-center py-6 md:py-0">
                          <span className="text-4xl font-bold text-white/90">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                        </div>
                        
                        {/* 右侧内容 */}
                        <div className="flex-1 p-6">
                          <h2 className="text-xl font-semibold text-gray-900 mb-2 group-hover:text-rose-600 transition-colors">
                            {article.title}
                          </h2>
                          
                          <p className="text-gray-500 mb-4 line-clamp-2">
                            {article.summary}
                          </p>
                          
                          <div className="flex items-center justify-between text-sm text-gray-400">
                            <div className="flex items-center gap-4">
                              <span className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                {formatDate(article.created_at)}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-4 h-4" />
                                3分钟阅读
                              </span>
                            </div>
                            <span className="flex items-center gap-1 text-rose-500 group-hover:gap-2 transition-all">
                              阅读全文
                              <ChevronRight className="w-4 h-4" />
                            </span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-6 bg-gray-50">
        <div className="max-w-4xl mx-auto text-center">
          <div className="text-4xl mb-4">💪</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            理论学会了，来实战一下？
          </h2>
          <p className="text-gray-500 mb-6">
            在游戏中练习这些技巧，让情商提升看得见
          </p>
          <Link href="/game">
            <Button className="bg-gradient-to-r from-rose-500 to-orange-400 hover:from-rose-600 hover:to-orange-500 text-white rounded-full px-8 shadow-lg shadow-rose-500/25">
              <Heart className="w-4 h-4 mr-2" />
              开始训练
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 bg-white border-t border-gray-100">
        <div className="max-w-6xl mx-auto text-center text-sm text-gray-400">
          野蛮女友训练器 © 2024 · 让每一次对话都成为进步
        </div>
      </footer>
    </div>
  );
}
