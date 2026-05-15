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
1. 根据用户的**问题领域**，判断需要查阅哪些 SOP 文件（选择最相关的，必要时可读取多份）
2. 每次调用 readFile 读取一份文件内容
3. 综合所有读取到的 SOP 内容给出详细、具体的处理步骤和建议

请用中文回答。调用 readFile 时，请按格式输出：
TOOL_CALL: readFile(fname="xxx.html")
然后我会执行并给你结果。

收到文件内容后，如果还需要查阅其他文件，继续输出 TOOL_CALL。如果已经获取了足够的信息，输出你的完整回答。`;

  const messages = [
    { role: "system", content: systemPrompt },
    ...history,
    { role: "user", content: message },
  ];

  const steps: AgentStep[] = [];

  // Helper to extract tool calls from LLM response
  const toolCallRegex = /TOOL_CALL:\s*readFile\(fname="([^"]+)"\)/;

  // Multi-round tool call loop
  let currentMessages = [...messages];
  let maxRounds = 5;

  for (let round = 0; round < maxRounds; round++) {
    const response = await client.invoke(currentMessages, {
      model: "doubao-seed-1-8-251228",
      temperature: 0.3,
    });

    const content = response.content;
    const toolMatch = toolCallRegex.exec(content);

    if (!toolMatch) {
      // No more tool calls - this is the final answer
      steps.push({ type: "answer", content });
      break;
    }

    const fname = toolMatch[1];

    // Check if we already read this file
    const alreadyRead = steps.some(
      (s) => s.type === "tool_call" && s.content === `readFile("${fname}")`
    );
    if (alreadyRead) {
      // Already read this file, tell the LLM and ask for final answer
      currentMessages.push(
        { role: "assistant", content },
        {
          role: "user",
          content: `文件 ${fname} 已经读取过了，请基于已获取的信息给出完整回答。`,
        }
      );
      continue;
    }

    steps.push({
      type: "thinking",
      content: `需要查阅 ${fname} 来获取相关信息。`,
    });
    steps.push({ type: "tool_call", content: `readFile("${fname}")` });

    try {
      const fileContent = readFile(fname);
      const truncated = fileContent.slice(0, 2000);
      steps.push({ type: "tool_result", content: truncated });

      // Feed back the file content and continue the loop
      currentMessages.push(
        { role: "assistant", content },
        {
          role: "user",
          content: `以下是 ${fname} 的内容：\n\n${truncated}\n\n如果还需要查阅其他文件，请继续输出 TOOL_CALL。如果已经获取了足够的信息，请输出你的完整回答。`,
        }
      );
    } catch (error: unknown) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      steps.push({
        type: "tool_result",
        content: `读取文件出错：${errorMsg}`,
      });
      currentMessages.push(
        { role: "assistant", content },
        {
          role: "user",
          content: `读取 ${fname} 时出错：${errorMsg}。请尝试其他文件或直接给出回答。`,
        }
      );
    }
  }

  // If we exhausted rounds without a final answer, add a fallback
  if (!steps.some((s) => s.type === "answer")) {
    steps.push({
      type: "answer",
      content: "已查阅了相关文档，请根据上述 SOP 内容进行处理。如有其他问题请继续提问。",
    });
  }

  return new Response(JSON.stringify({ steps }), {
    headers: { "Content-Type": "application/json" },
  });
}