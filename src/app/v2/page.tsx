"use client";

import { useState } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, FileText, Sparkles, ExternalLink, ArrowLeft, Server, Shield, Cpu, Database, Globe, Zap } from "lucide-react";

interface SearchResult {
  id: string;
  title: string;
  snippet: string;
  score: number;
}

const suggestions = [
  { icon: Server, label: "服务器挂了", color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-red-200" },
  { icon: Shield, label: "黑客攻击", color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 border-purple-200" },
  { icon: Cpu, label: "模型推理变慢", color: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400 border-indigo-200" },
  { icon: Database, label: "主从延迟", color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-200" },
  { icon: Globe, label: "CDN异常", color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200" },
  { icon: Zap, label: "内存泄漏", color: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200" },
];

export default function V2SemanticSearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const res = await fetch(`/v2/search?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      setResults(data.results || []);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 via-white to-purple-50 dark:from-purple-950 dark:via-slate-900 dark:to-purple-950">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 text-xs font-medium mb-4 border border-purple-200 dark:border-purple-800">
            <Sparkles className="h-3 w-3" />
            Phase 2 · AI 语义搜索
          </div>
          <h1 className="text-4xl font-bold tracking-tight mb-2 bg-gradient-to-r from-purple-600 to-indigo-600 dark:from-purple-400 dark:to-indigo-400 bg-clip-text text-transparent">
            语义搜索
          </h1>
          <p className="text-muted-foreground text-lg">
            用自然语言描述问题，AI 理解你的意图
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mt-2"
          >
            <ArrowLeft className="h-3 w-3" />
            返回首页
          </Link>
        </div>

        {/* Search bar */}
        <div className="flex gap-2 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              className="pl-12 h-14 text-lg rounded-xl border-2 border-purple-200 dark:border-purple-800 focus-visible:border-purple-400 dark:focus-visible:border-purple-600 shadow-sm bg-white dark:bg-gray-900"
              placeholder="输入问题，如「服务器挂了」、「黑客攻击」..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            />
          </div>
          <Button
            className="h-14 px-8 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white shadow-md hover:shadow-lg transition-all text-base"
            onClick={handleSearch}
            disabled={loading}
          >
            {loading ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent mr-2" />
                搜索中
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                搜索
              </>
            )}
          </Button>
        </div>

        {/* Quick suggestions */}
        <div className="flex flex-wrap gap-2 mb-8 justify-center">
          <span className="text-xs text-muted-foreground self-center mr-1">试试问：</span>
          {suggestions.map((s) => (
            <button
              key={s.label}
              onClick={() => { setQuery(s.label); setTimeout(() => handleSearch(), 0); }}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium border cursor-pointer transition-all hover:scale-105 active:scale-95 ${s.color}`}
            >
              <s.icon className="h-3 w-3" />
              {s.label}
            </button>
          ))}
        </div>

        {/* Results */}
        {searched && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-16">
                <div className="relative">
                  <div className="h-12 w-12 animate-spin rounded-full border-4 border-purple-200 border-t-purple-500" />
                  <Sparkles className="absolute inset-0 m-auto h-5 w-5 text-purple-500 animate-pulse" />
                </div>
                <p className="text-sm text-muted-foreground mt-4">AI 正在理解你的问题...</p>
              </div>
            ) : results.length === 0 ? (
              <Card className="border-dashed border-2 border-purple-200 dark:border-purple-800">
                <CardContent className="py-12 text-center">
                  <Sparkles className="h-8 w-8 mx-auto text-muted-foreground/40 mb-3" />
                  <p className="text-muted-foreground">未找到匹配的文档</p>
                  <p className="text-xs text-muted-foreground/60 mt-1">
                    换个问法试试，或使用关键词搜索精准查询
                  </p>
                </CardContent>
              </Card>
            ) : (
              <>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-muted-foreground">
                    找到 <span className="font-semibold text-foreground">{results.length}</span> 个相关文档
                  </p>
                </div>
                {results.map((result, idx) => (
                  <Link key={result.id} href={`/v2/document/${result.id}`}>
                    <Card className="hover:shadow-lg transition-all duration-200 cursor-pointer group border-purple-100 dark:border-purple-900 hover:border-purple-300 dark:hover:border-purple-700 bg-white dark:bg-gray-900 animate-in fade-in slide-in-from-bottom-2 duration-300"
                      style={{ animationDelay: `${idx * 50}ms` }}>
                      <CardHeader className="pb-2">
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-purple-500 flex-shrink-0" />
                          <CardTitle className="text-lg group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                            {result.title}
                          </CardTitle>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-5 bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 border border-purple-200 dark:border-purple-800">
                            {result.id}
                          </Badge>
                          <span className="text-xs text-muted-foreground/60">
                            语义相似度 · {(result.score * 100).toFixed(1)}%
                          </span>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
                          {result.snippet}
                        </p>
                        <p className="text-xs text-purple-600/70 dark:text-purple-400/70 mt-3 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <ExternalLink className="h-3 w-3" />
                          点击查看完整文档
                        </p>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </>
            )}
          </div>
        )}

        {/* Initial state */}
        {!searched && (
          <div className="text-center py-16">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-purple-50 dark:bg-purple-900/30 mb-4 border border-purple-100 dark:border-purple-800">
              <Sparkles className="h-7 w-7 text-purple-500" />
            </div>
            <h2 className="text-lg font-medium text-muted-foreground mb-1">用自然语言描述问题</h2>
            <p className="text-sm text-muted-foreground/60">
              不用担心关键词，直接说问题，AI 帮你找答案
            </p>
          </div>
        )}
      </div>
    </div>
  );
}