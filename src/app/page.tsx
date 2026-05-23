'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Flame, Heart, MessageCircle, Sparkles, ChevronRight, Play, Zap, Target, Brain, Users, BookOpen } from 'lucide-react';

export default function HomePage() {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="pt-16 pb-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-rose-50 text-rose-600 px-4 py-2 rounded-full text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4" />
              AI 驱动的情商修炼工具
            </div>
            <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-6 leading-tight">
              让每一次对话
              <br />
              <span className="bg-gradient-to-r from-rose-500 to-orange-400 bg-clip-text text-transparent">
                都成为进步
              </span>
            </h1>
            <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-10 leading-relaxed">
              通过 AI 模拟真实场景，在游戏中学习高情商沟通技巧。
              <br />
              不再因为一句话，毁了一段感情。
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button 
                size="lg"
                className="bg-gray-900 hover:bg-gray-800 text-white rounded-full px-8 h-14 text-lg shadow-xl transition-all hover:scale-105"
                onClick={() => window.location.href = '/game'}
              >
                <Play className="w-5 h-5 mr-2" />
                免费开始
              </Button>
              <Button 
                size="lg"
                variant="outline"
                className="rounded-full px-8 h-14 text-lg border-gray-200 hover:border-gray-300"
              >
                了解更多
                <ChevronRight className="w-5 h-5 ml-1" />
              </Button>
            </div>
          </div>

          {/* Hero Image */}
          <div className="relative max-w-4xl mx-auto">
            <div className="absolute inset-0 bg-gradient-to-r from-rose-500/20 to-orange-400/20 rounded-3xl blur-3xl" />
            <div 
              className="relative bg-gradient-to-br from-gray-50 to-gray-100 rounded-3xl p-2 shadow-2xl transition-transform duration-500"
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
              style={{ transform: isHovered ? 'scale(1.02)' : 'scale(1)' }}
            >
              <img 
                src="https://coze-coding-project.tos.coze.site/coze_storage_7642229024814825472/image/generate_image_9232a8f8-8ddd-4108-b805-ba2f398432e9.jpeg?sign=1810886592-5572962701-0-e0d7768c7d1cd10b8cdac463b11b48e18f85a89e557cd1117d04b3ebf4fa07b1"
                alt="野蛮女友训练器 - 产品展示"
                className="w-full rounded-2xl object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: '10+', label: '真实场景' },
              { value: '100%', label: 'AI 驱动' },
              { value: '∞', label: '无限练习' },
              { value: '免费', label: '完全开放' },
            ].map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-rose-500 to-orange-400 bg-clip-text text-transparent mb-2">
                  {stat.value}
                </div>
                <div className="text-gray-500 text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              为什么选择我们
            </h2>
            <p className="text-xl text-gray-500 max-w-2xl mx-auto">
              科学训练方法，让情商提升看得见
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: <Brain className="w-8 h-8" />,
                title: 'AI 智能对话',
                description: '基于大语言模型，模拟真实女友的语气和情绪变化，每次对话都是新体验。',
                gradient: 'from-rose-500 to-pink-500',
              },
              {
                icon: <Target className="w-8 h-8" />,
                title: '场景化训练',
                description: '忘记生日、约会迟到、说错话...覆盖恋爱中最容易踩雷的真实场景。',
                gradient: 'from-orange-400 to-amber-500',
              },
              {
                icon: <Zap className="w-8 h-8" />,
                title: '即时反馈',
                description: '每轮对话都有详细解析，告诉你为什么这样回答有效或无效。',
                gradient: 'from-red-500 to-rose-500',
              },
            ].map((feature, index) => (
              <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 bg-white rounded-2xl overflow-hidden">
                <CardContent className="p-8">
                  <div className={`w-16 h-16 rounded-2xl bg-gradient-to-r ${feature.gradient} flex items-center justify-center text-white mb-6 shadow-lg`}>
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">{feature.title}</h3>
                  <p className="text-gray-500 leading-relaxed">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="py-24 px-6 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              三步开始修炼
            </h2>
            <p className="text-xl text-gray-500 max-w-2xl mx-auto">
              简单直观的游戏流程，轻松上手
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-12">
            {[
              {
                step: '01',
                title: '选择场景',
                description: '从预设场景中选择，或自定义你想要练习的情况。',
                image: 'https://coze-coding-project.tos.coze.site/coze_storage_7642229024814825472/image/generate_image_7b7f2c50-8cb2-486f-9434-a0a8a8ae40b8.jpeg?sign=1810886590-cc4992df0e-0-dabe58295bd7abf4ce08bad30a9bc82b08036ecf9f3dfc5a6a002dc17eaee900',
              },
              {
                step: '02',
                title: '模拟对话',
                description: 'AI 女友发起质问，你从三个选项中选择回答。',
                image: 'https://coze-coding-project.tos.coze.site/coze_storage_7642229024814825472/image/generate_image_8b208e72-b53b-4521-9d8c-f81ead8611f4.jpeg?sign=1810886612-297c847b2d-0-25ea1790545ab68e8b2e1d7d72860c8147433081686062790575609045c59e22',
              },
              {
                step: '03',
                title: '学习成长',
                description: '获得即时反馈，理解高情商回答的秘诀。',
                image: 'https://coze-coding-project.tos.coze.site/coze_storage_7642229024814825472/image/generate_image_512b78d8-bf49-4c7d-a655-5ff8417ee746.jpeg?sign=1810886590-e8a16acbbb-0-1c8bf45ec3263f1900028a7a0d2b7b5d3e93ed16ff7a060b711223e5f60edebd',
              },
            ].map((item, index) => (
              <div key={index} className="text-center">
                <div className="text-6xl font-bold text-gray-200 mb-4">{item.step}</div>
                <div className="bg-white rounded-2xl p-2 shadow-lg mb-6 overflow-hidden">
                  <img 
                    src={item.image}
                    alt={item.title}
                    className="w-full h-48 object-cover rounded-xl"
                  />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-gray-500">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Scenarios */}
      <section id="scenarios" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              覆盖高频踩雷场景
            </h2>
            <p className="text-xl text-gray-500 max-w-2xl mx-auto">
              每个场景都来自真实用户反馈，直击痛点
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-4">
            {[
              '忘记生日', '忘记纪念日', '忘记送礼物', '约会迟到',
              '和其他女生聊天', '玩游戏不理人', '说话太直男',
              '忘记回消息', '乱花钱被发现', '忘记承诺',
            ].map((scenario, index) => (
              <div 
                key={index}
                className="bg-white border border-gray-200 rounded-full px-6 py-3 text-gray-700 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 transition-all cursor-pointer shadow-sm"
              >
                <Flame className="w-4 h-4 inline-block mr-2" />
                {scenario}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Blog Entry - 恋爱攻略 */}
      <section className="py-24 px-6 bg-gradient-to-br from-rose-50 to-orange-50">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-12">
            <div className="flex-1">
              <div className="inline-flex items-center gap-2 bg-white rounded-full px-4 py-2 shadow-sm mb-6">
                <BookOpen className="w-4 h-4 text-rose-500" />
                <span className="text-sm text-gray-600">恋爱攻略</span>
              </div>
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                情商进阶指南
              </h2>
              <p className="text-xl text-gray-500 mb-8 leading-relaxed">
                不只是游戏，还有专业的恋爱心理学知识。从实战到理论，全面提升你的情感智慧。
              </p>
              <Button 
                size="lg"
                className="bg-gradient-to-r from-rose-500 to-orange-400 hover:opacity-90 text-white rounded-full px-8 h-14 text-lg shadow-lg shadow-rose-500/25 transition-all hover:scale-105"
                onClick={() => window.location.href = '/blog'}
              >
                <BookOpen className="w-5 h-5 mr-2" />
                阅读恋爱攻略
                <ChevronRight className="w-5 h-5 ml-1" />
              </Button>
            </div>
            <div className="flex-1 grid grid-cols-1 gap-4">
              {[
                { title: '吵架之后的黄金30分钟', tag: '实用技巧' },
                { title: '为什么「你说得对」是最烂的回复', tag: '避坑指南' },
                { title: '道歉的正确打开方式', tag: '核心技能' },
              ].map((article, index) => (
                <div 
                  key={index}
                  className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all cursor-pointer border border-gray-100"
                  onClick={() => window.location.href = `/blog/${index + 1}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="text-xs text-rose-500 font-medium mb-2">{article.tag}</div>
                      <div className="text-gray-900 font-semibold">{article.title}</div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonial */}
      <section className="py-24 px-6 bg-gradient-to-br from-rose-50 to-orange-50">
        <div className="max-w-4xl mx-auto text-center">
          <div className="text-6xl mb-8">💬</div>
          <blockquote className="text-2xl md:text-3xl text-gray-800 font-medium leading-relaxed mb-8">
            "以前每次和女朋友吵架都不知道说什么，现在终于学会怎么哄人了。
            <br />
            <span className="text-rose-500">这个游戏简直是我的救星！</span>"
          </blockquote>
          <div className="flex items-center justify-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-r from-rose-500 to-orange-400 rounded-full flex items-center justify-center text-white font-bold">
              张
            </div>
            <div className="text-left">
              <div className="font-semibold text-gray-900">张先生</div>
              <div className="text-gray-500 text-sm">用户 · 已训练 32 次</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-3xl p-12 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-rose-500/10 to-orange-400/10" />
            <div className="relative">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                准备好提升你的情商了吗？
              </h2>
              <p className="text-gray-300 text-lg mb-8 max-w-xl mx-auto">
                免费使用，无需注册，立即开始你的情商修炼之旅
              </p>
              <Button 
                size="lg"
                className="bg-white text-gray-900 hover:bg-gray-100 rounded-full px-10 h-14 text-lg shadow-xl transition-all hover:scale-105"
                onClick={() => window.location.href = '/game'}
              >
                <Heart className="w-5 h-5 mr-2" />
                立即开始训练
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 bg-gray-50 border-t border-gray-100">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <img 
                src="https://coze-coding-project.tos.coze.site/coze_storage_7642229024814825472/image/generate_image_dee0a61a-0b57-4081-89f6-f366811eb5b6.jpeg?sign=1810886591-b0ee4ab2fa-0-a97bd92782cb2b6d19631c2a399cfb9d5ac3317a0b28d82bd7485ba798de5e1f"
                alt="Logo"
                className="w-8 h-8 rounded-xl object-cover"
              />
              <span className="text-gray-600 text-sm">野蛮女友训练器 © 2024</span>
            </div>
            <div className="flex items-center gap-6 text-sm text-gray-500">
              <span className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4" />
                AI 驱动
              </span>
              <span className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                免费使用
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
