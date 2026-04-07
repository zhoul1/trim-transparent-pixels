# 图片透明像素自动裁剪工具 (TrimTransparent)

这是一个纯前端的图片处理工具，用于自动识别并裁剪图片四周的透明像素。

## 功能特点

- **纯前端处理**：基于 Canvas 像素分析，无需上传服务器，保护隐私。
- **批量处理**：支持拖拽多张图片。
- **智能容差**：支持设置 Alpha 阈值 (Tolerance)，有效去除半透明噪点。
- **实时对比**：支持悬停查看裁剪区域，以及详细的叠加对比模式。
- **打包下载**：支持一键将处理后的图片打包为 ZIP 下载，保留原文件名。

## 本地开发与部署

本项目使用 [Vite](https://vitejs.dev/) + [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) 构建。

### 前置要求

请确保本地已安装 [Node.js](https://nodejs.org/) (推荐 v18+) 和 [pnpm](https://pnpm.io/)。

### 安装依赖

```bash
pnpm install
```

### 启动开发服务器

```bash
pnpm dev
```
启动后访问控制台输出的本地地址（通常是 http://localhost:5173）。

### 构建生产版本

```bash
pnpm build
```
构建产物将输出到 `dist` 目录。

### 本地预览构建结果

```bash
pnpm preview
```

## 目录结构

- `src/` - 源代码
  - `components/` - UI 组件
  - `utils/` - 核心算法 (trimImage.ts) 与工具函数
  - `pages/` - 页面逻辑
- `dist/` - 构建后的静态文件 (可直接部署到任何静态服务器)
