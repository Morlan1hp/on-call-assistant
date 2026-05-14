"use client";

import { useState } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, FileText, ExternalLink, ArrowLeft, TrendingUp, AlertTriangle, Activity, Zap, Server, Database, Shield, Globe, Cpu, Smartphone, GraduationCap } from "lucide-react";

interface SearchResult {
  id: string;
  title: string;
  snippet: string;
  score: number;
}

const suggestions = [
  { icon: AlertTriangle, label: "OOM", color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800" },
  { icon: Server, label: "故障", color: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 border-orange-200 dark:border-orange-800" },
  { icon: Globe, label: "CDN", color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800" },
  { icon: Database, label: "数据库", color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800" },
  { icon: Shield, label: "入侵", color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 border-purple-200 dark:border-purple-800" },
  { icon: Zap, label: "SLOW", color: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800" },
];

export default function V1SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const res = await fetch(`/v1/search?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      setResults(data.results || []);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-100 dark:bg-sky-900/50 text-sky-700 dark:text-sky-300 text-xs font-medium mb-4 border border-sky-200 dark:border-sky-800">
            <Search className="h-3 w-3" />
            Phase 1 · 关键词搜索
          </div>
          <h1 className="text-4xl font-bold tracking-tight mb-2 bg-gradient-to-r from-sky-600 to-blue-600 dark:from-sky-400 dark:to-blue-400 bg-clip-text text-transparent">
            SOP 关键词搜索
          </h1>
          <p className="text-muted-foreground text-lg">
            在 100 份 SOP 文档中精准定位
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
              className="pl-12 h-14 text-lg rounded-xl border-2 border-sky-200 dark:border-sky-800 focus-visible:border-sky-400 dark:focus-visible:border-sky-600 shadow-sm bg-white dark:bg-gray-900"
              placeholder="输入搜索关键词，如 OOM、故障、CDN..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            />
          </div>
          <Button
            className="h-14 px-8 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white shadow-md hover:shadow-lg transition-all text-base"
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
                <Search className="h-4 w-4 mr-2" />
                搜索
              </>
            )}
          </Button>
        </div>

        {/* Quick suggestions */}
        <div className="flex flex-wrap gap-2 mb-8 justify-center">
          <span className="text-xs text-muted-foreground self-center mr-1">快速搜索：</span>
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
                  <div className="h-12 w-12 animate-spin rounded-full border-4 border-sky-200 border-t-sky-500" />
                  <Search className="absolute inset-0 m-auto h-5 w-5 text-sky-500 animate-pulse" />
                </div>
                <p className="text-sm text-muted-foreground mt-4">正在搜索...</p>
              </div>
            ) : results.length === 0 ? (
              <Card className="border-dashed border-2 border-slate-200 dark:border-slate-800">
                <CardContent className="py-12 text-center">
                  <Search className="h-8 w-8 mx-auto text-muted-foreground/40 mb-3" />
                  <p className="text-muted-foreground">未找到匹配的文档</p>
                  <p className="text-xs text-muted-foreground/60 mt-1">
                    试试其他关键词，或使用语义搜索以自然语言描述问题
                  </p>
                </CardContent>
              </Card>
            ) : (
              <>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-muted-foreground">
                    找到 <span className="font-semibold text-foreground">{results.length}</span> 个结果
                  </p>
                </div>
                {results.map((result, idx) => (
                  <Link key={result.id} href={`/v1/document/${result.id}`}>
                    <Card className="hover:shadow-lg transition-all duration-200 cursor-pointer group border-sky-100 dark:border-sky-900 hover:border-sky-300 dark:hover:border-sky-700 bg-white dark:bg-gray-900 animate-in fade-in slide-in-from-bottom-2 duration-300"
                      style={{ animationDelay: `${idx * 50}ms` }}>
                      <CardHeader className="pb-2">
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-sky-500 flex-shrink-0" />
                          <CardTitle className="text-lg group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                            {result.title}
                          </CardTitle>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-5 bg-sky-50 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400 border border-sky-200 dark:border-sky-800">
                            {result.id}
                          </Badge>
                          <span className="text-xs text-muted-foreground/60">
                            相关度 · {(result.score * 10).toFixed(1)}
                          </span>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
                          {result.snippet}
                        </p>
                        <p className="text-xs text-sky-600/70 dark:text-sky-400/70 mt-3 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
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
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-sky-50 dark:bg-sky-900/30 mb-4 border border-sky-100 dark:border-sky-800">
              <Search className="h-7 w-7 text-sky-500" />
            </div>
            <h2 className="text-lg font-medium text-muted-foreground mb-1">输入关键词开始搜索</h2>
            <p className="text-sm text-muted-foreground/60">
              或在上面点击快速搜索标签试试
            </p>
          </div>
        )}
      </div>
    </div>
  );
}