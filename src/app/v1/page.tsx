"use client";

import { useState } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, FileText, ExternalLink, ArrowLeft } from "lucide-react";

interface SearchResult {
  id: string;
  title: string;
  snippet: string;
  score: number;
}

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
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold tracking-tight mb-2">
            On-Call SOP 搜索
          </h1>
          <p className="text-muted-foreground text-lg">
            关键词搜索 · Phase 1
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mt-2"
          >
            <ArrowLeft className="h-3 w-3" />
            返回首页
          </Link>
        </div>

        <div className="flex gap-2 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              className="pl-10 h-12 text-lg"
              placeholder="输入搜索关键词，如 OOM、故障、CDN..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            />
          </div>
          <Button
            className="h-12 px-6"
            onClick={handleSearch}
            disabled={loading}
          >
            {loading ? "搜索中..." : "搜索"}
          </Button>
        </div>

        {searched && (
          <div className="space-y-4">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
              </div>
            ) : results.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  未找到匹配的文档
                </CardContent>
              </Card>
            ) : (
              results.map((result) => (
                <Link key={result.id} href={`/v1/document/${result.id}`}>
                  <Card className="hover:shadow-md transition-shadow cursor-pointer group">
                    <CardHeader className="pb-2">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-primary" />
                        <CardTitle className="text-lg group-hover:text-blue-600 transition-colors">
                          {result.title}
                        </CardTitle>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        ID: {result.id} · 相关度: {result.score.toFixed(2)}
                      </p>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {result.snippet}
                      </p>
                      <p className="text-xs text-blue-600/70 dark:text-blue-400/70 mt-3 flex items-center gap-1">
                        <ExternalLink className="h-3 w-3" />
                        点击查看完整文档
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}