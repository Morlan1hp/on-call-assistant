"use client";

import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Bot, User, Send, FileText, Loader2, Lightbulb, ArrowLeft, MessageSquare, Sparkles } from "lucide-react";

interface AgentStep {
  type: "thinking" | "tool_call" | "tool_result" | "answer";
  content: string;
}

interface Message {
  role: "user" | "assistant";
  content: string;
  steps?: AgentStep[];
}

const exampleQuestions = [
  "数据库主从延迟超过30秒",
  "服务OOM崩溃了怎么办",
  "服务器疑似被入侵",
  "CDN加速异常如何排查",
];

export default function V3AgentPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "你好！我是 **On-Call 助手**。\n\n我可以帮你排查线上问题，请描述你遇到的问题，我会自动查阅 SOP 文档并给出处理步骤。\n\n**试试问我：**\n- 数据库主从延迟超过30秒\n- 服务OOM崩溃了怎么办\n- 服务器疑似被入侵\n- CDN加速异常如何排查",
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

  const handleSend = async (msg?: string) => {
    const text = (msg || input).trim();
    if (!text || loading) return;

    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setLoading(true);

    try {
      const history = messages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await fetch("/v3/api", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history }),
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

  const markdownComponents = {
    h1: ({ children, ...props }: any) => (
      <h1 {...props} className="text-lg font-bold mt-4 mb-2 text-emerald-800 dark:text-emerald-300 border-b border-emerald-200 dark:border-emerald-800 pb-1">{children}</h1>
    ),
    h2: ({ children, ...props }: any) => (
      <h2 {...props} className="text-base font-bold mt-3 mb-2 text-emerald-700 dark:text-emerald-400">{children}</h2>
    ),
    h3: ({ children, ...props }: any) => (
      <h3 {...props} className="text-sm font-semibold mt-2 mb-1 text-emerald-600 dark:text-emerald-400">{children}</h3>
    ),
    ul: ({ children, ...props }: any) => (
      <ul {...props} className="list-disc pl-4 my-1.5 space-y-0.5 text-sm">{children}</ul>
    ),
    ol: ({ children, ...props }: any) => (
      <ol {...props} className="list-decimal pl-4 my-1.5 space-y-0.5 text-sm">{children}</ol>
    ),
    li: ({ children, ...props }: any) => (
      <li {...props} className="text-sm leading-relaxed marker:text-emerald-500">{children}</li>
    ),
    p: ({ children, ...props }: any) => (
      <p {...props} className="text-sm leading-relaxed mb-1.5 last:mb-0">{children}</p>
    ),
    code: ({ className, children, ...props }: any) => (
      className ? (
        <pre className="bg-slate-100 dark:bg-slate-800 rounded-md p-3 my-2 overflow-x-auto text-xs border border-slate-200 dark:border-slate-700">
          <code {...props}>{children}</code>
        </pre>
      ) : (
        <code {...props} className="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 px-1 py-0.5 rounded text-xs font-mono">
          {children}
        </code>
      )
    ),
    strong: ({ children, ...props }: any) => (
      <strong {...props} className="font-semibold text-emerald-700 dark:text-emerald-300">{children}</strong>
    ),
    hr: (props: any) => <hr {...props} className="my-3 border-emerald-100 dark:border-emerald-800" />,
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-white to-emerald-50 dark:from-emerald-950 dark:via-slate-900 dark:to-emerald-950">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 text-xs font-medium mb-4 border border-emerald-200 dark:border-emerald-800">
            <Bot className="h-3 w-3" />
            Phase 3 · AI Agent
          </div>
          <h1 className="text-4xl font-bold tracking-tight mb-2 bg-gradient-to-r from-emerald-600 to-teal-600 dark:from-emerald-400 dark:to-teal-400 bg-clip-text text-transparent">
            On-Call 助手
          </h1>
          <p className="text-muted-foreground">
            AI Agent 自动查阅 SOP 文档，帮你快速排查线上问题
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mt-2"
          >
            <ArrowLeft className="h-3 w-3" />
            返回首页
          </Link>
        </div>

        {/* Chat card */}
        <Card className="border-emerald-200 dark:border-emerald-800 shadow-lg bg-white/80 dark:bg-gray-950/80 backdrop-blur-sm">
          <CardContent className="p-0">
            <ScrollArea className="h-[520px] p-6" ref={scrollRef}>
              <div className="space-y-6">
                {messages.map((msg, i) => (
                  <div key={i} className="space-y-3 animate-in fade-in slide-in-from-bottom-2 duration-300">
                    {/* Agent steps display - show before answer */}
                    {msg.role === "assistant" && msg.steps && msg.steps.length > 0 && (
                      <div className="ml-11 space-y-2">
                        {msg.steps
                          .filter((s) => s.type !== "answer")
                          .map((step, j) => (
                            <div
                              key={j}
                              className="text-xs rounded-lg p-3 border bg-gradient-to-r from-emerald-50/50 to-white dark:from-emerald-900/10 dark:to-gray-900 border-emerald-100 dark:border-emerald-800/50 shadow-sm animate-in fade-in slide-in-from-left-2 duration-300"
                              style={{ animationDelay: `${j * 100}ms` }}
                            >
                              {step.type === "thinking" && (
                                <div className="flex items-start gap-2">
                                  <div className="p-1 rounded-full bg-amber-100 dark:bg-amber-900/50 flex-shrink-0">
                                    <Lightbulb className="h-3 w-3 text-amber-600 dark:text-amber-400" />
                                  </div>
                                  <div>
                                    <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400 uppercase tracking-wider">思考中</span>
                                    <p className="text-muted-foreground mt-0.5">{step.content}</p>
                                  </div>
                                </div>
                              )}
                              {step.type === "tool_call" && (
                                <div className="flex items-start gap-2">
                                  <div className="p-1 rounded-full bg-blue-100 dark:bg-blue-900/50 flex-shrink-0">
                                    <FileText className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                                  </div>
                                  <div>
                                    <span className="text-[10px] font-medium text-blue-600 dark:text-blue-400 uppercase tracking-wider">查阅文档</span>
                                    <code className="block text-blue-600 dark:text-blue-400 font-mono mt-0.5 text-[11px] bg-blue-50 dark:bg-blue-900/20 px-1.5 py-0.5 rounded">
                                      {step.content}
                                    </code>
                                  </div>
                                </div>
                              )}
                              {step.type === "tool_result" && (
                                <div className="flex items-start gap-2">
                                  <div className="p-1 rounded-full bg-emerald-100 dark:bg-emerald-900/50 flex-shrink-0">
                                    <FileText className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">获取到内容</span>
                                    <details className="mt-0.5">
                                      <summary className="cursor-pointer text-muted-foreground hover:text-foreground text-[11px]">
                                        查看读取内容（{step.content.length} 字符）
                                      </summary>
                                      <pre className="mt-1 text-[10px] text-muted-foreground overflow-x-auto max-h-28 overflow-y-auto bg-muted/50 p-2 rounded whitespace-pre-wrap border border-muted">
                                        {step.content.slice(0, 500)}
                                        {step.content.length > 500 ? "..." : ""}
                                      </pre>
                                    </details>
                                  </div>
                                </div>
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
                        className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center shadow-sm ${
                          msg.role === "user"
                            ? "bg-gradient-to-br from-emerald-500 to-emerald-600 text-white"
                            : "bg-gradient-to-br from-emerald-600 to-teal-600 text-white"
                        }`}
                      >
                        {msg.role === "user" ? (
                          <User className="h-4 w-4" />
                        ) : (
                          <Bot className="h-4 w-4" />
                        )}
                      </div>
                      <div
                        className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                          msg.role === "user"
                            ? "bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-md rounded-tr-sm"
                            : "bg-white dark:bg-gray-800 border border-emerald-100 dark:border-emerald-800/50 shadow-sm rounded-tl-sm"
                        }`}
                      >
                        {msg.role === "user" ? (
                          <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                        ) : (
                          <div className="prose prose-sm max-w-none prose-p:leading-relaxed">
                            <ReactMarkdown
                              remarkPlugins={[remarkGfm]}
                              components={markdownComponents}
                            >
                              {msg.content}
                            </ReactMarkdown>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                {loading && (
                  <div className="flex gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-emerald-600 to-teal-600 flex items-center justify-center shadow-sm">
                      <Bot className="h-4 w-4 text-white" />
                    </div>
                    <div className="bg-white dark:bg-gray-800 border border-emerald-100 dark:border-emerald-800/50 shadow-sm rounded-2xl rounded-tl-sm px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="flex gap-1">
                          <div className="h-2 w-2 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: "0ms" }} />
                          <div className="h-2 w-2 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: "150ms" }} />
                          <div className="h-2 w-2 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: "300ms" }} />
                        </div>
                        <span className="text-xs text-muted-foreground">Agent 正在分析...</span>
                      </div>
                    </div>
                  </div>
                )}

                {messages.length === 1 && !loading && (
                  <div className="mt-4">
                    <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
                      <MessageSquare className="h-3 w-3" />
                      或者快速提问：
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {exampleQuestions.map((q) => (
                        <button
                          key={q}
                          onClick={() => handleSend(q)}
                          className="text-xs px-3 py-1.5 rounded-full border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-gray-900 text-muted-foreground hover:text-emerald-600 hover:border-emerald-400 transition-all hover:shadow-sm"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Input */}
        <div className="flex gap-2 mt-4">
          <div className="relative flex-1">
            <Input
              className="h-14 pl-5 pr-12 text-base rounded-xl border-2 border-emerald-200 dark:border-emerald-800 focus-visible:border-emerald-400 dark:focus-visible:border-emerald-600 shadow-sm bg-white dark:bg-gray-900"
              placeholder="描述你遇到的问题..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              disabled={loading}
            />
            <Button
              size="icon"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 h-11 w-11 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm"
              onClick={() => handleSend()}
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
    </div>
  );
}