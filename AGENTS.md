# 项目上下文

### 版本技术栈

- **Framework**: Next.js 16 (App Router)
- **Core**: React 19
- **Language**: TypeScript 5
- **UI 组件**: shadcn/ui (基于 Radix UI)
- **Styling**: Tailwind CSS 4
- **SDK**: coze-coding-dev-sdk (LLM + Embedding)

## 项目概述

On-Call 助手 Web 应用，基于 data/ 目录下的 10 份部门 On-Call SOP 文档构建，分三个阶段实现：

- **Phase 1**: 关键词搜索引擎 (/v1)
- **Phase 2**: 语义搜索引擎 (/v2) 
- **Phase 3**: On-Call 助手 Agent (/v3)

## 目录结构

```
├── data/                      # SOP HTML 文档（sop-001~sop-010）
├── src/
│   ├── app/
│   │   ├── page.tsx           # 首页（导航到三个阶段）
│   │   ├── v1/                # Phase 1: 关键词搜索
│   │   │   ├── page.tsx       # 搜索页面（前端 UI）
│   │   │   ├── search/route.ts # GET /v1/search
│   │   │   └── documents/route.ts # POST /v1/documents
│   │   ├── v2/                # Phase 2: 语义搜索
│   │   │   ├── page.tsx       # 搜索页面（前端 UI）
│   │   │   └── search/route.ts # GET /v2/search
│   │   └── v3/                # Phase 3: On-Call 助手 Agent
│   │       ├── page.tsx       # 对话界面
│   │       └── api/route.ts   # POST /v3/api (Agent 逻辑)
│   ├── lib/
│   │   ├── search-engine.ts   # 关键词搜索引擎核心逻辑
│   │   └── semantic-search.ts # 语义搜索引擎核心逻辑（Embedding API）
│   └── components/ui/         # Shadcn UI 组件库
├── data/                      # SOP 文档目录
└── package.json
```

## API 端点

| 路径 | 方法 | 说明 |
|------|------|------|
| /v1/search?q= | GET | 关键词搜索 |
| /v1/documents | POST | 索引文档 |
| /v2/search?q= | GET | 语义搜索 |
| /v3/api | POST | Agent 对话接口 |

## 构建与开发

- 构建: `pnpm run build`
- 开发: `pnpm run dev` (端口 5000)
- 包管理: 仅使用 pnpm

## 数值搜索验证测试

### Phase 1 验证
- `GET /v1/search?q=OOM` → sop-001
- `GET /v1/search?q=故障` → 多个文档
- `GET /v1/search?q=replication` → 空结果（仅在 script 标签内）
- `GET /v1/search?q=CDN` → sop-003, sop-010
- `GET /v1/search?q=&` → 包含 & 字符的文档

### Phase 2 验证
- `GET /v2/search?q=服务器挂了` → sop-001, sop-004 靠前
- `GET /v2/search?q=黑客攻击` → sop-005 靠前
- `GET /v2/search?q=机器学习模型出问题` → sop-008 靠前

### Phase 3 验证
- Agent 使用 readFile 工具读取 data/ 目录下的 SOP 文件
- 展示工具调用过程（thinking → tool_call → tool_result → answer）
- 验证: 数据库主从延迟 → sop-002, OOM → sop-001, 入侵 → sop-005

## 目录结构

```
├── public/                 # 静态资源
├── scripts/                # 构建与启动脚本
│   ├── build.sh            # 构建脚本
│   ├── dev.sh              # 开发环境启动脚本
│   ├── prepare.sh          # 预处理脚本
│   └── start.sh            # 生产环境启动脚本
├── src/
│   ├── app/                # 页面路由与布局
│   ├── components/ui/      # Shadcn UI 组件库
│   ├── hooks/              # 自定义 Hooks
│   ├── lib/                # 工具库
│   │   └── utils.ts        # 通用工具函数 (cn)
│   └── server.ts           # 自定义服务端入口
├── next.config.ts          # Next.js 配置
├── package.json            # 项目依赖管理
└── tsconfig.json           # TypeScript 配置
```

- 项目文件（如 app 目录、pages 目录、components 等）默认初始化到 `src/` 目录下。

## 包管理规范

**仅允许使用 pnpm** 作为包管理器，**严禁使用 npm 或 yarn**。
**常用命令**：
- 安装依赖：`pnpm add <package>`
- 安装开发依赖：`pnpm add -D <package>`
- 安装所有依赖：`pnpm install`
- 移除依赖：`pnpm remove <package>`

## 开发规范

### 编码规范

- 默认按 TypeScript `strict` 心智写代码；优先复用当前作用域已声明的变量、函数、类型和导入，禁止引用未声明标识符或拼错变量名。
- 禁止隐式 `any` 和 `as any`；函数参数、返回值、解构项、事件对象、`catch` 错误在使用前应有明确类型或先完成类型收窄，并清理未使用的变量和导入。

### next.config 配置规范

- 配置的路径不要写死绝对路径，必须使用 path.resolve(__dirname, ...)、import.meta.dirname 或 process.cwd() 动态拼接。

### Hydration 问题防范

1. 严禁在 JSX 渲染逻辑中直接使用 typeof window、Date.now()、Math.random() 等动态数据。**必须使用 'use client' 并配合 useEffect + useState 确保动态内容仅在客户端挂载后渲染**；同时严禁非法 HTML 嵌套（如 <p> 嵌套 <div>）。
2. **禁止使用 head 标签**，优先使用 metadata，详见文档：https://nextjs.org/docs/app/api-reference/functions/generate-metadata
   1. 三方 CSS、字体等资源可在 `globals.css` 中顶部通过 `@import` 引入或使用 next/font
   2. preload, preconnect, dns-prefetch 通过 ReactDOM 的 preload、preconnect、dns-prefetch 方法引入
   3. json-ld 可阅读 https://nextjs.org/docs/app/guides/json-ld

## UI 设计与组件规范 (UI & Styling Standards)

- 模板默认预装核心组件库 `shadcn/ui`，位于`src/components/ui/`目录下
- Next.js 项目**必须默认**采用 shadcn/ui 组件、风格和规范，**除非用户指定用其他的组件和规范。**
