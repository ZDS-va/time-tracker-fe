# 时间追踪器

一个基于 Vue 3 + TypeScript + Pinia 的时间追踪应用，用于记录在不同项目上花费的时间。

## 功能特性

### 1. 分类管理
- 添加、编辑、删除分类
- 每个分类可以包含多个项目
- 删除分类时会同时删除相关项目和时间记录

### 2. 项目管理
- 在指定分类下添加、编辑、删除项目
- 项目必须属于某个分类
- 删除项目时会同时删除相关时间记录

### 3. 时间追踪
- 为任意项目开始计时
- 实时显示计时器
- 停止计时并记录时间段
- 查看最近的时间记录
- 同时只能有一个活跃的计时器

## 技术栈

- **Vue 3** - 渐进式 JavaScript 框架
- **TypeScript** - 类型安全的 JavaScript
- **Pinia** - Vue 状态管理库
- **Vite** - 快速的前端构建工具

## 开发环境设置

### 前置要求
- Node.js (版本 20.19.0 或 22.12.0+)
- npm

### 安装依赖
```bash
npm install
```

### 启动开发服务器
```bash
npm run dev
```

应用将在 `http://localhost:5173` 启动

### 构建生产版本
```bash
npm run build
```

### 预览生产版本
```bash
npm run preview
```

## 使用说明

### 基本工作流程

1. **创建分类**
   - 点击"分类管理"标签
   - 点击"添加分类"按钮
   - 输入分类名称和描述

2. **添加项目**
   - 点击"项目管理"标签
   - 点击"添加项目"按钮
   - 选择所属分类，输入项目名称和描述

3. **开始时间追踪**
   - 点击"时间追踪"标签
   - 在项目列表中找到要追踪的项目
   - 点击"开始计时"按钮
   - 计时器将开始运行并显示实时时间

4. **停止时间追踪**
   - 在活跃计时器区域点击"停止计时"按钮
   - 时间记录将被保存并显示在"最近记录"中

### 界面说明

- **时间追踪页面**：主要工作界面，显示当前计时器和项目列表
- **分类管理页面**：管理项目分类
- **项目管理页面**：管理具体项目

## 后端集成准备

当前版本在开始和停止计时时会在控制台输出日志，这些位置可以轻松替换为实际的 API 调用：

```typescript
// 在 src/stores/timeTracker.ts 中
function startTimer(projectId: string) {
  // 这里可以发送到后端
  console.log('Timer started for project:', projectId, 'at:', record.startTime)
}

function stopTimer() {
  // 这里可以发送到后端
  console.log('Timer stopped for project:', activeRecord.value.projectId, 'at:', endTime)
}
```

## 数据结构

### Category (分类)
```typescript
interface Category {
  id: string
  name: string
  description?: string
  createdAt: Date
}
```

### Project (项目)
```typescript
interface Project {
  id: string
  name: string
  description?: string
  categoryId: string
  createdAt: Date
}
```

### TimeRecord (时间记录)
```typescript
interface TimeRecord {
  id: string
  projectId: string
  startTime: Date
  endTime?: Date
  isActive: boolean
}
```
