"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, FileText, Loader2, BookOpen } from "lucide-react";

interface Document {
  id: string;
  title: string;
  html: string;
}

export default function V1DocumentPage() {
  const params = useParams();
  const router = useRouter();
  const [doc, setDoc] = useState<Document | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const id = params.id as string;
    fetch(`/api/v1/document/${id}`)
      .then((r) => {
        if (!r.ok) throw new Error("Not found");
        return r.json();
      })
      .then((data) => {
        setDoc(data);
        setLoading(false);
      })
      .catch(() => {
        setError(true);
        setLoading(false);
      });
  }, [params.id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-sky-500 mx-auto" />
          <p className="text-sm text-muted-foreground mt-3">加载文档中...</p>
        </div>
      </div>
    );
  }

  if (error || !doc) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 flex items-center justify-center">
        <Card className="w-full max-w-md mx-4 border-dashed border-2 border-slate-200 dark:border-slate-800">
          <CardHeader>
            <CardTitle className="text-center text-muted-foreground">文档未找到</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-sm text-muted-foreground mb-4">
              未找到 ID 为 "{params.id}" 的文档
            </p>
            <Button variant="outline" onClick={() => router.back()}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              返回搜索
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Navigation */}
        <div className="mb-6 flex items-center justify-between">
          <Button variant="ghost" onClick={() => router.back()} className="hover:bg-sky-50 dark:hover:bg-sky-900/20">
            <ArrowLeft className="h-4 w-4 mr-2" />
            返回搜索
          </Button>
          <Badge variant="secondary" className="bg-sky-50 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400 border border-sky-200 dark:border-sky-800">
            <BookOpen className="h-3 w-3 mr-1" />
            阅读模式
          </Badge>
        </div>

        {/* Document card */}
        <Card className="border-sky-100 dark:border-sky-900 shadow-lg bg-white dark:bg-gray-900">
          <CardHeader className="border-b border-sky-50 dark:border-sky-900/50">
            <div className="flex items-center gap-2 mb-1">
              <FileText className="h-5 w-5 text-sky-500" />
              <CardTitle className="text-xl">{doc.title}</CardTitle>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-5 bg-sky-50 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400 border border-sky-200 dark:border-sky-800">
                {doc.id}
              </Badge>
              <span className="text-xs text-muted-foreground/60">
                {doc.html.length} 字符
              </span>
            </div>
          </CardHeader>
          <CardContent className="py-6">
            <div
              className="prose prose-slate max-w-none dark:prose-invert
                prose-headings:scroll-mt-20 prose-headings:text-sky-800 dark:prose-headings:text-sky-300
                prose-h1:text-2xl prose-h1:font-bold prose-h1:border-b prose-h1:border-sky-100 dark:prose-h1:border-sky-900 prose-h1:pb-2
                prose-h2:text-xl prose-h2:font-semibold prose-h2:text-sky-700 dark:prose-h2:text-sky-400 prose-h2:mt-6
                prose-h3:text-lg prose-h3:font-medium
                prose-a:text-sky-600 hover:prose-a:text-sky-700
                prose-code:bg-sky-50 dark:prose-code:bg-sky-900/30 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-sm prose-code:font-normal
                prose-pre:bg-slate-900 prose-pre:text-slate-100 prose-pre:rounded-lg prose-pre:p-4
                prose-strong:text-sky-700 dark:prose-strong:text-sky-300
                prose-li:marker:text-sky-500
                prose-table:border-collapse prose-td:border prose-td:border-slate-200 dark:prose-td:border-slate-700 prose-td:p-2 prose-td:text-sm
                prose-th:border prose-th:border-slate-200 dark:prose-th:border-slate-700 prose-th:p-2 prose-th:text-sm prose-th:bg-sky-50 dark:prose-th:bg-sky-900/30"
              dangerouslySetInnerHTML={{
                __html: doc.html
              }}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}