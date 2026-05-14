"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Search, Sparkles, Bot, ArrowRight } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      <div className="container mx-auto px-4 py-16 max-w-5xl">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold tracking-tight mb-4">
            On-Call 助手
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            SOP 知识检索与 AI 辅助排障平台 · 三阶段实现
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <Link href="/v1" className="block group">
            <Card className="h-full hover:shadow-lg transition-all border-sky-200 dark:border-sky-800 group-hover:border-sky-400">
              <CardHeader>
                <div className="flex items-center gap-2 mb-2">
                  <div className="p-2 rounded-lg bg-sky-100 dark:bg-sky-900">
                    <Search className="h-5 w-5 text-sky-600 dark:text-sky-400" />
                  </div>
                  <CardTitle className="text-xl">Phase 1</CardTitle>
                </div>
                <CardDescription className="text-sm">
                  关键词搜索引擎
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  基于关键词匹配的文档检索。输入关键词如 OOM、CDN、故障等，快速定位相关 SOP 文档。
                </p>
                <div className="flex items-center text-sm text-sky-600 dark:text-sky-400 font-medium group-hover:gap-2 transition-all">
                  进入搜索 <ArrowRight className="h-4 w-4 ml-1" />
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/v2" className="block group">
            <Card className="h-full hover:shadow-lg transition-all border-purple-200 dark:border-purple-800 group-hover:border-purple-400">
              <CardHeader>
                <div className="flex items-center gap-2 mb-2">
                  <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900">
                    <Sparkles className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <CardTitle className="text-xl">Phase 2</CardTitle>
                </div>
                <CardDescription className="text-sm">
                  语义搜索引擎
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  基于 AI 语义理解的智能搜索。用自然语言提问，如 "服务器挂了"、"黑客攻击" 等。
                </p>
                <div className="flex items-center text-sm text-purple-600 dark:text-purple-400 font-medium group-hover:gap-2 transition-all">
                  进入搜索 <ArrowRight className="h-4 w-4 ml-1" />
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/v3" className="block group">
            <Card className="h-full hover:shadow-lg transition-all border-emerald-200 dark:border-emerald-800 group-hover:border-emerald-400">
              <CardHeader>
                <div className="flex items-center gap-2 mb-2">
                  <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900">
                    <Bot className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <CardTitle className="text-xl">Phase 3</CardTitle>
                </div>
                <CardDescription className="text-sm">
                  On-Call 助手 Agent
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  AI Agent 自动查阅 SOP 文档。用对话方式描述问题，Agent 自动定位并给出处理步骤。
                </p>
                <div className="flex items-center text-sm text-emerald-600 dark:text-emerald-400 font-medium group-hover:gap-2 transition-all">
                  进入对话 <ArrowRight className="h-4 w-4 ml-1" />
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

        <div className="mt-12 p-6 rounded-lg bg-muted/50">
          <h2 className="text-lg font-semibold mb-3">支持的 SOP 文档</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-sm">
            <span className="px-2 py-1 rounded bg-sky-100 dark:bg-sky-900/50 text-center">sop-001 后端服务</span>
            <span className="px-2 py-1 rounded bg-purple-100 dark:bg-purple-900/50 text-center">sop-002 数据库</span>
            <span className="px-2 py-1 rounded bg-orange-100 dark:bg-orange-900/50 text-center">sop-003 前端</span>
            <span className="px-2 py-1 rounded bg-emerald-100 dark:bg-emerald-900/50 text-center">sop-004 SRE</span>
            <span className="px-2 py-1 rounded bg-red-100 dark:bg-red-900/50 text-center">sop-005 安全</span>
            <span className="px-2 py-1 rounded bg-indigo-100 dark:bg-indigo-900/50 text-center">sop-006 数据平台</span>
            <span className="px-2 py-1 rounded bg-pink-100 dark:bg-pink-900/50 text-center">sop-007 移动端</span>
            <span className="px-2 py-1 rounded bg-teal-100 dark:bg-teal-900/50 text-center">sop-008 AI 算法</span>
            <span className="px-2 py-1 rounded bg-yellow-100 dark:bg-yellow-900/50 text-center">sop-009 QA</span>
            <span className="px-2 py-1 rounded bg-cyan-100 dark:bg-cyan-900/50 text-center">sop-010 网络 CDN</span>
          </div>
        </div>
      </div>
    </div>
  );
}