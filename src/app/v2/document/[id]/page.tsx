"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, FileText, AlertCircle, Loader2 } from "lucide-react";

interface Document {
  id: string;
  title: string;
  content: string;
}

export default function V2DocumentPage() {
  const params = useParams();
  const id = params.id as string;
  const [doc, setDoc] = useState<Document | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/v2/document/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("文档未找到");
        return res.json();
      })
      .then((data: Document) => {
        setDoc(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 dark:from-gray-950 dark:to-gray-900 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-purple-500" />
      </div>
    );
  }

  if (error || !doc) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 dark:from-gray-950 dark:to-gray-900 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-500">
              <AlertCircle className="h-5 w-5" />
              文档未找到
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">未找到 ID 为 "{id}" 的文档</p>
            <Link href="/v2">
              <Button variant="default">
                <ArrowLeft className="h-4 w-4 mr-2" />
                返回搜索
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 dark:from-gray-950 dark:to-gray-900">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Link href="/v2">
          <Button variant="ghost" className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            返回搜索结果
          </Button>
        </Link>

        <Card className="border-purple-200 dark:border-purple-800">
          <CardHeader>
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-purple-500" />
              <CardTitle className="text-2xl">{doc.title}</CardTitle>
            </div>
            <p className="text-sm text-muted-foreground">文档 ID: {doc.id}</p>
          </CardHeader>
          <CardContent>
            <div
              className="prose dark:prose-invert max-w-none leading-relaxed whitespace-pre-wrap font-sans text-sm"
              dangerouslySetInnerHTML={{ __html: doc.content }}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}