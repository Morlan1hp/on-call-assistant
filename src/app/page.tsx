"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Search, Sparkles, Bot, ArrowRight, FileText, ChevronDown } from "lucide-react";
import { useState } from "react";

const sopGroups = [
  {
    title: "核心团队",
    color: "bg-sky-100 dark:bg-sky-900/50 text-sky-700 dark:text-sky-300",
    docs: [
      ["sop-001", "后端服务"], ["sop-002", "数据库DBA"], ["sop-003", "前端Web"],
      ["sop-004", "SRE基础设施"], ["sop-005", "信息安全"], ["sop-006", "数据平台"],
      ["sop-007", "移动客户端"], ["sop-008", "AI算法"], ["sop-009", "QA质量保障"],
      ["sop-010", "网络与CDN"],
    ],
  },
  {
    title: "架构与中间件",
    color: "bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300",
    docs: [
      ["sop-011", "微服务架构"], ["sop-012", "消息中间件"], ["sop-013", "容器平台"],
      ["sop-014", "API网关"], ["sop-015", "配置中心"], ["sop-016", "服务网格"],
      ["sop-017", "负载均衡"], ["sop-018", "弹性伸缩"], ["sop-019", "灰度发布"],
      ["sop-020", "全链路压测"],
    ],
  },
  {
    title: "数据存储",
    color: "bg-teal-100 dark:bg-teal-900/50 text-teal-700 dark:text-teal-300",
    docs: [
      ["sop-021", "Elasticsearch"], ["sop-022", "MongoDB"], ["sop-023", "分布式存储"],
      ["sop-024", "对象存储"], ["sop-025", "缓存集群"], ["sop-026", "数据同步"],
      ["sop-027", "数据备份恢复"], ["sop-028", "数据仓库"], ["sop-029", "实时计算"],
      ["sop-030", "数据治理"],
    ],
  },
  {
    title: "安全",
    color: "bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300",
    docs: [
      ["sop-031", "Web安全防护"], ["sop-032", "数据安全"], ["sop-033", "零信任架构"],
      ["sop-034", "终端安全"], ["sop-035", "网络安全策略"], ["sop-036", "VPN接入"],
      ["sop-037", "防火墙管理"], ["sop-038", "DDoS防护"], ["sop-039", "堡垒机运维"],
      ["sop-040", "漏洞管理"],
    ],
  },
  {
    title: "前端",
    color: "bg-orange-100 dark:bg-orange-900/50 text-orange-700 dark:text-orange-300",
    docs: [
      ["sop-041", "React Native"], ["sop-042", "Flutter应用"], ["sop-043", "H5页面"],
      ["sop-044", "小程序"], ["sop-045", "桌面应用"], ["sop-046", "SSR服务"],
      ["sop-047", "静态资源管理"], ["sop-048", "埋点数据"], ["sop-049", "A/B测试平台"],
      ["sop-050", "用户体验监控"],
    ],
  },
  {
    title: "AI / 机器学习",
    color: "bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300",
    docs: [
      ["sop-051", "NLP服务"], ["sop-052", "CV视觉"], ["sop-053", "推荐系统"],
      ["sop-054", "搜索引擎"], ["sop-055", "大模型推理"], ["sop-056", "模型训练平台"],
      ["sop-057", "特征工程"], ["sop-058", "模型评估"], ["sop-059", "模型部署"],
      ["sop-060", "AI安全"],
    ],
  },
  {
    title: "DevOps / CI-CD",
    color: "bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300",
    docs: [
      ["sop-061", "CI流水线"], ["sop-062", "CD部署"], ["sop-063", "代码仓库"],
      ["sop-064", "制品管理"], ["sop-065", "镜像仓库"], ["sop-066", "自动化测试"],
      ["sop-067", "性能测试"], ["sop-068", "混沌工程"], ["sop-069", "故障演练"],
      ["sop-070", "容量规划"],
    ],
  },
  {
    title: "可观测性",
    color: "bg-cyan-100 dark:bg-cyan-900/50 text-cyan-700 dark:text-cyan-300",
    docs: [
      ["sop-071", "监控告警"], ["sop-072", "日志平台"], ["sop-073", "APM链路追踪"],
      ["sop-074", "Metrics指标"], ["sop-075", "告警收敛"], ["sop-076", "CMDB配置管理"],
      ["sop-077", "工单系统"], ["sop-078", "变更管理"], ["sop-079", "应急预案"],
      ["sop-080", "灾备切换"],
    ],
  },
  {
    title: "业务系统",
    color: "bg-pink-100 dark:bg-pink-900/50 text-pink-700 dark:text-pink-300",
    docs: [
      ["sop-081", "支付系统"], ["sop-082", "用户认证"], ["sop-083", "消息推送"],
      ["sop-084", "短信通知"], ["sop-085", "文件处理"], ["sop-086", "定时任务"],
      ["sop-087", "搜索引擎优化"], ["sop-088", "内容审核"], ["sop-089", "广告系统"],
      ["sop-090", "客服系统"],
    ],
  },
  {
    title: "基础设施",
    color: "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300",
    docs: [
      ["sop-091", "DNS解析"], ["sop-092", "证书管理"], ["sop-093", "云资源管理"],
      ["sop-094", "IDC机房"], ["sop-095", "服务器硬件"], ["sop-096", "GPU集群"],
      ["sop-097", "数据库迁移"], ["sop-098", "消息队列迁移"], ["sop-099", "架构升级"],
      ["sop-100", "技术债务治理"],
    ],
  },
];

export default function HomePage() {
  const [showAll, setShowAll] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      <div className="container mx-auto px-4 py-16 max-w-5xl">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold tracking-tight mb-4">
            On-Call 助手
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            SOP 知识检索与 AI 辅助排障平台 · 三阶段实现
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            覆盖 <strong className="text-foreground">100</strong> 份 SOP 文档，<strong className="text-foreground">40+</strong> 个技术部门
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <Link href="/v1" className="block group">
            <Card className="h-full hover:shadow-lg transition-all border-sky-200 dark:border-sky-800 group-hover:border-sky-400">
              <CardHeader>
                <div className="flex items-center gap-2 mb-2">
                  <div className="p-2 rounded-lg bg-sky-100 dark:bg-sky-900">
                    <Search className="h-5 w-5 text-sky-600 dark:text-sky-400" />
                  </div>
                  <CardTitle className="text-xl">Phase 1</CardTitle>
                </div>
                <CardDescription className="text-sm">
                  关键词搜索引擎
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  基于关键词匹配的文档检索。输入关键词如 OOM、CDN、故障等，快速定位相关 SOP 文档。
                </p>
                <div className="flex items-center text-sm text-sky-600 dark:text-sky-400 font-medium group-hover:gap-2 transition-all">
                  进入搜索 <ArrowRight className="h-4 w-4 ml-1" />
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/v2" className="block group">
            <Card className="h-full hover:shadow-lg transition-all border-purple-200 dark:border-purple-800 group-hover:border-purple-400">
              <CardHeader>
                <div className="flex items-center gap-2 mb-2">
                  <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900">
                    <Sparkles className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <CardTitle className="text-xl">Phase 2</CardTitle>
                </div>
                <CardDescription className="text-sm">
                  语义搜索引擎
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  基于 AI 语义理解的智能搜索。用自然语言提问，如"服务器挂了"、"黑客攻击"等。
                </p>
                <div className="flex items-center text-sm text-purple-600 dark:text-purple-400 font-medium group-hover:gap-2 transition-all">
                  进入搜索 <ArrowRight className="h-4 w-4 ml-1" />
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/v3" className="block group">
            <Card className="h-full hover:shadow-lg transition-all border-emerald-200 dark:border-emerald-800 group-hover:border-emerald-400">
              <CardHeader>
                <div className="flex items-center gap-2 mb-2">
                  <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900">
                    <Bot className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <CardTitle className="text-xl">Phase 3</CardTitle>
                </div>
                <CardDescription className="text-sm">
                  On-Call 助手 Agent
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  AI Agent 自动查阅 SOP 文档。用对话方式描述问题，Agent 自动定位并给出处理步骤。
                </p>
                <div className="flex items-center text-sm text-emerald-600 dark:text-emerald-400 font-medium group-hover:gap-2 transition-all">
                  进入对话 <ArrowRight className="h-4 w-4 ml-1" />
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

        <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
          <div className="p-6">
            <button
              onClick={() => setShowAll(!showAll)}
              className="w-full flex items-center justify-between"
            >
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <FileText className="h-5 w-5 text-muted-foreground" />
                支持的 SOP 文档（共 100 份）
              </h2>
              <ChevronDown
                className={`h-5 w-5 text-muted-foreground transition-transform ${
                  showAll ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* Preview: first 10 docs always visible */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-sm mt-4">
              {sopGroups[0].docs.map(([id, name]) => (
                <Link
                  key={id}
                  href={`/v1/document/${id}`}
                  className={`px-2 py-1 rounded text-center hover:opacity-80 transition-opacity ${sopGroups[0].color}`}
                >
                  {id} {name}
                </Link>
              ))}
            </div>

            {sopGroups.length - 1 > 0 && !showAll && (
              <p className="text-xs text-muted-foreground text-center mt-3">
                点击展开查看全部 {sopGroups.length} 个分类，共 100 份文档
              </p>
            )}

            {/* Full list */}
            {showAll && (
              <div className="mt-6 space-y-6">
                {sopGroups.map((group) => (
                  <div key={group.title}>
                    <h3 className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-2">
                      <span className="w-1 h-4 rounded-full bg-current opacity-50" />
                      {group.title}
                      <span className="text-xs text-muted-foreground/60">
                        （{group.docs.length} 份）
                      </span>
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-sm">
                      {group.docs.map(([id, name]) => (
                        <Link
                          key={id}
                          href={`/v1/document/${id}`}
                          className={`px-2 py-1 rounded text-center hover:opacity-80 transition-opacity ${group.color}`}
                        >
                          {id} {name}
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}