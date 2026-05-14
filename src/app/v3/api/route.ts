import { NextRequest } from "next/server";
import { LLMClient, Config, HeaderUtils } from "coze-coding-dev-sdk";
import fs from "fs";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");

interface AgentStep {
  type: "thinking" | "tool_call" | "tool_result" | "answer";
  content: string;
}

function readFile(fname: string): string {
  // Validate: no directory traversal, no wildcards, must be in data/
  const sanitized = path.normalize(fname).replace(/^(\.\.(\/|\\))+/, "");
  const fullPath = path.join(DATA_DIR, sanitized);

  // Ensure the resolved path is within DATA_DIR
  if (!fullPath.startsWith(DATA_DIR)) {
    throw new Error("Access denied: file must be in data/ directory");
  }

  if (!fs.existsSync(fullPath)) {
    throw new Error(`File not found: ${fname}`);
  }

  const stat = fs.statSync(fullPath);
  if (!stat.isFile()) {
    throw new Error(`Not a file: ${fname}`);
  }

  return fs.readFileSync(fullPath, "utf-8");
}

export async function POST(request: NextRequest) {
  const { message, history = [] } = await request.json();
  const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);

  const config = new Config();
  const client = new LLMClient(config, customHeaders);

  const systemPrompt = `你是 On-Call 助手，帮助工程师排查和解决线上问题。

你有一个工具可用：readFile(fname: string) -> string
- 可以读取 data/ 目录下的任意 SOP HTML 文档
- 参数 fname 是文件名，如 "sop-001.html"
- 不能使用通配符、不能列目录

可用的 SOP 文档及其对应部门：
- sop-001.html → 后端服务（OOM、服务超时、降级策略）
- sop-002.html → 数据库 DBA（主从延迟、慢查询、连接池满、数据恢复）
- sop-003.html → 前端（页面白屏、CDN 加载失败、兼容性、性能劣化）
- sop-004.html → SRE（K8s 集群、监控告警、容量规划、故障响应）
- sop-005.html → 安全团队（安全事件分级、入侵检测、漏洞响应、黑客攻击）
- sop-006.html → 数据平台（数据管道故障、ETL 失败、Spark 集群）
- sop-007.html → 移动端（App 崩溃、热修复、推送服务）
- sop-008.html → AI & 算法（模型推理延迟、推荐质量下降、GPU 集群）
- sop-009.html → QA（测试环境故障、自动化测试、发版卡点）
- sop-010.html → 网络 & CDN（CDN 节点故障、DNS 异常、DDoS 防护）

流程：
1. 根据用户的**问题领域**，判断需要查阅哪一份 SOP 文件（选择最相关的）
2. 调用 readFile 读取该文件内容
3. 根据 SOP 内容给出详细、具体的处理步骤和建议

在读取文件后，请基于 SOP 内容给出完整的回答，包括具体的排查步骤、处理流程和建议。

请用中文回答。调用 readFile 时，请按格式输出：
TOOL_CALL: readFile(fname="xxx.html")
然后我会执行并给你结果。

收到文件内容后，输出你的完整回答。`;

  const messages = [
    { role: "system", content: systemPrompt },
    ...history,
    { role: "user", content: message },
  ];

  const steps: AgentStep[] = [];

  // Helper to extract tool calls from LLM response
  const toolCallRegex = /TOOL_CALL:\s*readFile\(fname="([^"]+)"\)/;

  // First round: get LLM response to determine which file to read
  const response1 = await client.invoke(messages, {
    model: "doubao-seed-1-8-251228",
    temperature: 0.3,
  });

  const content1 = response1.content;
  const toolMatch = toolCallRegex.exec(content1);

  if (toolMatch) {
    const fname = toolMatch[1];
    steps.push({ type: "thinking", content: `需要查阅 ${fname} 来获取相关信息。` });
    steps.push({ type: "tool_call", content: `readFile("${fname}")` });

    try {
      const fileContent = readFile(fname);
      steps.push({ type: "tool_result", content: fileContent.slice(0, 2000) });

      // Second round: feed file content back and get final answer
      const followUpMessages = [
        ...messages,
        { role: "assistant", content: content1 },
        {
          role: "user",
          content: `以下是 ${fname} 的内容，请根据这些内容给出完整的处理建议：\n\n${fileContent}`,
        },
      ];

      const response2 = await client.invoke(followUpMessages, {
        model: "doubao-seed-1-8-251228",
        temperature: 0.3,
      });

      steps.push({ type: "answer", content: response2.content });
    } catch (error: unknown) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      steps.push({
        type: "answer",
        content: `读取文件时出错：${errorMsg}。请检查文件名是否正确。`,
      });
    }
  } else {
    // No tool call needed, just use the response directly
    steps.push({ type: "answer", content: content1 });
  }

  return new Response(JSON.stringify({ steps }), {
    headers: { "Content-Type": "application/json" },
  });
}