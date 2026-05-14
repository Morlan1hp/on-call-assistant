"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, FileText } from "lucide-react";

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

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-6">
          <Button variant="ghost" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            返回搜索
          </Button>
        </div>

        {loading && (
          <div className="text-center py-20 text-muted-foreground">
            加载中...
          </div>
        )}

        {error && (
          <div className="text-center py-20 text-muted-foreground">
            文档未找到
          </div>
        )}

        {doc && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <FileText className="h-5 w-5 text-blue-600" />
                {doc.title}
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                文档编号：{doc.id}
              </p>
            </CardHeader>
            <CardContent>
              <div
                className="prose prose-slate max-w-none dark:prose-invert
                  prose-headings:scroll-mt-20 prose-a:text-blue-600
                  prose-code:bg-slate-100 prose-code:px-1 prose-code:rounded
                  prose-pre:bg-slate-900 prose-pre:text-slate-100"
                dangerouslySetInnerHTML={{
                  __html: doc.html
                    .replace(/<script[\s\S]*?<\/script>/gi, "")
                    .replace(/<style[\s\S]*?<\/style>/gi, ""),
                }}
              />
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}