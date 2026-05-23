'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { BookOpen } from 'lucide-react';
import { UserNav } from '@/components/UserNav';

export function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <img 
            src="https://coze-coding-project.tos.coze.site/coze_storage_7642229024814825472/image/generate_image_dee0a61a-0b57-4081-89f6-f366811eb5b6.jpeg?sign=1810886591-b0ee4ab2fa-0-a97bd92782cb2b6d19631c2a399cfb9d5ac3317a0b28d82bd7485ba798de5e1f"
            alt="Logo"
            className="w-10 h-10 rounded-2xl object-cover"
          />
          <span className="text-xl font-semibold text-gray-900 tracking-tight">野蛮女友训练器</span>
        </Link>
        <div className="hidden md:flex items-center gap-8">
          <Link href="/#features" className="text-gray-600 hover:text-gray-900 transition-colors text-sm">功能特点</Link>
          <Link href="/#how-it-works" className="text-gray-600 hover:text-gray-900 transition-colors text-sm">使用方法</Link>
          <Link href="/blog" className="text-gray-600 hover:text-gray-900 transition-colors text-sm flex items-center gap-1">
            <BookOpen className="w-4 h-4" />
            恋爱攻略
          </Link>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            className="bg-gradient-to-r from-rose-500 to-orange-400 hover:from-rose-600 hover:to-orange-500 text-white rounded-full px-6 shadow-lg shadow-rose-500/25 transition-all hover:scale-105"
            onClick={() => window.location.href = '/game'}
          >
            开始训练
          </Button>
          <UserNav />
        </div>
      </div>
    </nav>
  );
}
