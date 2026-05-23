# DESIGN.md

## 产品与用户画像

**产品名称**：野蛮女友训练器

**目标用户**：处于恋爱"厌恶期"的男性，不会哄人、容易说错话激化矛盾

**核心价值**：通过游戏化模拟对话，在娱乐中学习高情商回答

---

## 品牌与视觉方向

### 设计风格
- **整体风格**：苹果式简约现代，干净清爽
- **情感调性**：专业、温暖、可信赖
- **设计关键词**：简约、高端、游戏化、温暖

### 色彩系统

| 用途 | 颜色 | 色值 |
|------|------|------|
| 主色 | 珊瑚红 | #F43F5E (rose-500) |
| 辅助色 | 橙色 | #FB923C (orange-400) |
| 强调色 | 渐变 | rose-500 → orange-400 |
| 成功色 | 翠绿 | #10B981 (emerald-500) |
| 警告色 | 琥珀 | #F59E0B (amber-500) |
| 文字主色 | 深灰 | #111827 (gray-900) |
| 文字辅色 | 中灰 | #6B7280 (gray-500) |
| 背景色 | 白/浅灰 | #FFFFFF / #F9FAFB |

**禁止使用**：紫色系

### 字体

- 主字体：系统字体栈 (PingFang SC, Microsoft YaHei, sans-serif)
- 标题：粗体 (font-semibold / font-bold)
- 正文：常规 (font-normal)
- 小字：text-sm / text-xs

---

## Design Tokens

### 间距
- 组件内边距：p-4 / p-6 / p-8
- 卡片内边距：p-8
- 区块间距：py-16 / py-24
- 页面边距：px-6

### 圆角
- 小元素：rounded-xl (12px)
- 卡片：rounded-2xl (16px)
- 大区块：rounded-3xl (24px)
- 按钮：rounded-full / rounded-xl

### 阴影
- 卡片：shadow-lg / shadow-xl
- 按钮：shadow-lg shadow-rose-500/25
- 悬停效果：hover:shadow-xl

---

## 组件规范

### 按钮
- 主按钮：渐变背景 (rose-500 → orange-400)，圆角，带阴影
- 次按钮：outline 风格，灰色边框
- 大按钮：h-14，text-lg，px-8
- 小按钮：默认尺寸

### 卡片
- 背景：白色
- 边框：border-gray-200
- 圆角：rounded-2xl
- 阴影：shadow-lg
- 悬停：hover:shadow-xl, hover:-translate-y-1

### 进度条
- 愤怒值：根据数值变化颜色
  - 0-30：emerald-500
  - 31-60：amber-500
  - 61-80：orange-500
  - 81-100：rose-500

### 对话气泡
- 女友消息：rose-500 背景，白色文字，左对齐
- 用户消息：gray-800 背景，白色文字，右对齐
- 解析消息：amber-50 背景，amber-800 文字，边框

---

## 图片资源

### Logo
- URL: https://coze-coding-project.tos.coze.site/coze_storage_7642229024814825472/image/generate_image_dee0a61a-0b57-4081-89f6-f366811eb5b6.jpeg
- 用途：导航栏、页脚
- 尺寸：40x40 (导航) / 32x32 (页脚)

### App 图标
- URL: https://coze-coding-project.tos.coze.site/coze_storage_7642229024814825472/image/generate_image_7b7f2c50-8cb2-486f-9434-a0a8a8ae40b8.jpeg
- 用途：功能说明配图

### Hero 展示图
- URL: https://coze-coding-project.tos.coze.site/coze_storage_7642229024814825472/image/generate_image_9232a8f8-8ddd-4108-b805-ba2f398432e9.jpeg
- 用途：首页 Hero 区域

### 功能特点配图
- URL: https://coze-coding-project.tos.coze.site/coze_storage_7642229024814825472/image/generate_image_512b78d8-bf49-4c7d-a655-5ff8417ee746.jpeg
- 用途：使用方法第三步

### 对话练习配图
- URL: https://coze-coding-project.tos.coze.site/coze_storage_7642229024814825472/image/generate_image_8b208e72-b53b-4521-9d8c-f81ead8611f4.jpeg
- 用途：使用方法第二步

---

## 页面结构

### 首页
1. 导航栏（固定顶部）
2. Hero 区域（标题 + 描述 + CTA + 展示图）
3. 数据统计
4. 功能特点（3列卡片）
5. 使用方法（3步流程）
6. 场景展示（标签云）
7. 用户评价
8. CTA 区域
9. 页脚

### 游戏页面
1. 主题选择界面
2. 游戏进行界面（状态栏 + 对话区 + 选项区）
3. 成功/失败结果页

---

## 交互与状态

### 按钮交互
- 悬停：scale(1.05)，阴影增强
- 点击：正常反馈
- 禁用：opacity-50，cursor-not-allowed

### 卡片交互
- 悬停：-translate-y-1，阴影增强
- 过渡：duration-300

### 愤怒值变化
- 动画：duration-500
- 颜色渐变过渡

---

## 可访问性

- 颜色对比度：符合 WCAG AA 标准
- 焦点状态：清晰的 focus 样式
- 语义化标签：正确使用 HTML 语义标签
