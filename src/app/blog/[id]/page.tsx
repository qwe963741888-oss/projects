'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Clock, Calendar, BookOpen, Heart, Loader2 } from 'lucide-react';

interface Article {
  id: number;
  title: string;
  summary: string;
  content: string;
  created_at: string;
}

export default function ArticlePage() {
  const params = useParams();
  const articleId = params?.id as string;
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchArticle = async () => {
      try {
        const response = await fetch(`/api/blog/posts/${articleId}`);
        const data = await response.json();
        if (data.article) {
          setArticle(data.article);
        }
      } catch (error) {
        console.error('获取文章失败:', error);
      } finally {
        setLoading(false);
      }
    };

    if (articleId) {
      fetchArticle();
    }
  }, [articleId]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', { 
      year: 'numeric', 
      month: '2-digit', 
      day: '2-digit' 
    }).replace(/\//g, '-');
  };

  // 将文章内容按段落分割，用于渲染
  const renderContent = (content: string) => {
    const lines = content.split('\n');
    return lines.map((line, index) => {
      // 标题行（以 ### 开头）
      if (line.startsWith('### ')) {
        return (
          <h3 key={index} className="text-xl font-bold text-gray-900 mt-8 mb-4">
            {line.replace('### ', '')}
          </h3>
        );
      }
      // 小标题行（以 ** 开头和结尾）
      if (line.startsWith('**') && line.endsWith('**')) {
        return (
          <p key={index} className="font-semibold text-gray-900 mt-6 mb-2">
            {line.replace(/\*\*/g, '')}
          </p>
        );
      }
      // 分隔线
      if (line === '---') {
        return <hr key={index} className="my-8 border-gray-200" />;
      }
      // 空行
      if (line.trim() === '') {
        return null;
      }
      // 引用块（以 > 开头）
      if (line.startsWith('> ')) {
        return (
          <blockquote 
            key={index} 
            className="border-l-4 border-rose-400 pl-4 py-2 my-4 bg-rose-50 text-gray-700 italic"
          >
            {line.replace('> ', '')}
          </blockquote>
        );
      }
      // 列表项（以 - 开头）
      if (line.startsWith('- ')) {
        return (
          <li key={index} className="ml-4 text-gray-600 mb-1">
            {line.replace('- ', '')}
          </li>
        );
      }
      // 普通段落（处理行内粗体）
      const parts = line.split(/(\*\*[^*]+\*\*)/g);
      return (
        <p key={index} className="text-gray-600 leading-relaxed mb-4">
          {parts.map((part, i) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return <strong key={i} className="font-semibold text-gray-900">{part.replace(/\*\*/g, '')}</strong>;
            }
            return part;
          })}
        </p>
      );
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-rose-500" />
      </div>
    );
  }

  if (!article) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🔍</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">文章未找到</h1>
          <p className="text-gray-500 mb-6">这篇文章可能已被删除或不存在</p>
          <Link href="/blog">
            <Button className="bg-rose-500 hover:bg-rose-600 text-white rounded-full">
              返回列表
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* 导航栏 */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/blog">
            <Button variant="ghost" className="text-gray-600 hover:text-gray-900">
              <ArrowLeft className="w-4 h-4 mr-2" />
              返回列表
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/">
              <img 
                src="https://coze-coding-project.tos.coze.site/coze_storage_7642229024814825472/image/generate_image_dee0a61a-0b57-4081-89f6-f366811eb5b6.jpeg?sign=1810886591-b0ee4ab2fa-0-a97bd92782cb2b6d19631c2a399cfb9d5ac3317a0b28d82bd7485ba798de5e1f"
                alt="Logo"
                className="w-8 h-8 rounded-xl object-cover"
              />
            </Link>
          </div>
        </div>
      </nav>

      {/* 文章内容 */}
      <article className="pt-28 pb-16 px-6">
        <div className="max-w-3xl mx-auto">
          {/* 文章头部 */}
          <header className="mb-12">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6 leading-tight">
              {article.title}
            </h1>
            
            <div className="flex items-center gap-6 text-sm text-gray-400 pb-6 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-gradient-to-r from-rose-500 to-orange-400 rounded-full flex items-center justify-center text-white font-bold">
                  情
                </div>
                <div>
                  <div className="text-gray-900 font-medium">情感导师</div>
                  <div className="flex items-center gap-2">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {formatDate(article.created_at)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      3分钟阅读
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </header>

          {/* 文章正文 */}
          <div className="prose prose-lg max-w-none">
            {renderContent(article.content)}
          </div>

          {/* 文章底部 */}
          <div className="mt-12 pt-8 border-t border-gray-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-gray-400">
                <BookOpen className="w-4 h-4" />
                <span>阅读完成，觉得有用就试试吧</span>
              </div>
              <Link href="/game">
                <Button className="bg-gradient-to-r from-rose-500 to-orange-400 hover:from-rose-600 hover:to-orange-500 text-white rounded-full shadow-lg shadow-rose-500/25">
                  <Heart className="w-4 h-4 mr-2" />
                  去训练
                </Button>
              </Link>
            </div>
          </div>

          {/* 返回列表 */}
          <div className="mt-12">
            <Link href="/blog">
              <Button variant="outline" className="rounded-full">
                <ArrowLeft className="w-4 h-4 mr-2" />
                查看更多文章
              </Button>
            </Link>
          </div>
        </div>
      </article>

      {/* Footer */}
      <footer className="py-8 px-6 bg-gray-50 border-t border-gray-100">
        <div className="max-w-6xl mx-auto text-center text-sm text-gray-400">
          野蛮女友训练器 © 2024 · 让每一次对话都成为进步
        </div>
      </footer>
    </div>
  );
}
