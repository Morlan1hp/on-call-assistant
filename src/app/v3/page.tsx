"use client";

import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Bot, User, Send, FileText, Loader2, Lightbulb, ArrowLeft } from "lucide-react";

interface AgentStep {
  type: "thinking" | "tool_call" | "tool_result" | "answer";
  content: string;
}

interface Message {
  role: "user" | "assistant";
  content: string;
  steps?: AgentStep[];
}

export default function V3AgentPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "你好！我是 On-Call 助手。我可以帮你排查线上问题，请描述你遇到的问题。",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMsg }]);
    setLoading(true);

    try {
      const history = messages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await fetch("/v3/api", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMsg, history }),
      });

      const data = await res.json();
      const steps: AgentStep[] = data.steps || [];
      const answer = steps.find((s) => s.type === "answer")?.content || "抱歉，处理时出错。";

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: answer, steps },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "抱歉，发生了连接错误，请重试。",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-emerald-100 dark:from-emerald-950 dark:to-emerald-900">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="text-center mb-6">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Bot className="h-7 w-7 text-emerald-500" />
            <h1 className="text-4xl font-bold tracking-tight">
              On-Call 助手
            </h1>
          </div>
          <p className="text-muted-foreground">
            AI Agent 自动查阅 SOP 文档，帮你快速排查线上问题 · Phase 3
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mt-2"
          >
            <ArrowLeft className="h-3 w-3" />
            返回首页
          </Link>
        </div>

        <Card className="border-emerald-200 dark:border-emerald-800 shadow-lg bg-white dark:bg-gray-950">
          <CardContent className="p-0">
            <ScrollArea className="h-[500px] p-6" ref={scrollRef}>
              <div className="space-y-6">
                {messages.map((msg, i) => (
                  <div key={i} className="space-y-3">
                    {/* Agent steps display - show before answer */}
                    {msg.role === "assistant" && msg.steps && msg.steps.length > 0 && (
                      <div className="ml-11 space-y-2">
                        {msg.steps
                          .filter((s) => s.type !== "answer")
                          .map((step, j) => (
                            <div
                              key={j}
                              className="text-xs border border-emerald-200 dark:border-emerald-700 rounded-md p-2.5 bg-emerald-50/80 dark:bg-emerald-900/30"
                            >
                              {step.type === "thinking" && (
                                <div className="flex items-start gap-1.5">
                                  <Lightbulb className="h-3.5 w-3.5 text-amber-500 mt-0.5 flex-shrink-0" />
                                  <span className="text-muted-foreground">
                                    {step.content}
                                  </span>
                                </div>
                              )}
                              {step.type === "tool_call" && (
                                <div className="flex items-start gap-1.5">
                                  <FileText className="h-3.5 w-3.5 text-blue-500 mt-0.5 flex-shrink-0" />
                                  <code className="text-blue-600 dark:text-blue-400">
                                    {step.content}
                                  </code>
                                </div>
                              )}
                              {step.type === "tool_result" && (
                                <details className="mt-1">
                                  <summary className="cursor-pointer text-muted-foreground hover:text-foreground text-xs">
                                    查看读取内容 ({step.content.length} 字符)
                                  </summary>
                                  <pre className="mt-1 text-[10px] text-muted-foreground overflow-x-auto max-h-32 overflow-y-auto bg-muted/50 p-1.5 rounded whitespace-pre-wrap">
                                    {step.content.slice(0, 500)}
                                    {step.content.length > 500 ? "..." : ""}
                                  </pre>
                                </details>
                              )}
                            </div>
                          ))}
                      </div>
                    )}

                    {/* Message bubble */}
                    <div
                      className={`flex gap-3 ${
                        msg.role === "user" ? "flex-row-reverse" : ""
                      }`}
                    >
                      <div
                        className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                          msg.role === "user"
                            ? "bg-emerald-600 text-white"
                            : "bg-emerald-600 text-white"
                        }`}
                      >
                        {msg.role === "user" ? (
                          <User className="h-4 w-4" />
                        ) : (
                          <Bot className="h-4 w-4" />
                        )}
                      </div>
                      <div
                        className={`max-w-[80%] rounded-lg px-4 py-2.5 ${
                          msg.role === "user"
                            ? "bg-emerald-600 text-white"
                            : "bg-white dark:bg-gray-800 border border-emerald-100 dark:border-emerald-800 shadow-sm"
                        }`}
                      >
                        {msg.role === "user" ? (
                          <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                        ) : (
                          <div className="prose prose-sm dark:prose-invert max-w-none prose-headings:font-bold prose-h1:text-lg prose-h2:text-base prose-h3:text-sm prose-code:bg-muted-foreground/10 prose-code:px-1 prose-code:rounded prose-pre:bg-muted-foreground/5 prose-pre:border prose-pre:border-border prose-ul:list-disc prose-ol:list-decimal prose-li:marker:text-muted-foreground prose-strong:font-semibold prose-p:leading-relaxed">
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                              {msg.content}
                            </ReactMarkdown>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                {loading && (
                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center">
                      <Bot className="h-4 w-4 text-white" />
                    </div>
                    <div className="bg-white dark:bg-gray-800 border border-emerald-100 dark:border-emerald-800 shadow-sm rounded-lg px-4 py-2.5">
                      <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        <div className="flex gap-2 mt-4">
          <Input
            className="h-12 text-base bg-white dark:bg-gray-900 border-emerald-200 dark:border-emerald-800 shadow-sm"
            placeholder="描述你遇到的问题，如「数据库主从延迟超过30秒」..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            disabled={loading}
          />
          <Button
            className="h-12 px-6 bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
            onClick={handleSend}
            disabled={loading || !input.trim()}
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}