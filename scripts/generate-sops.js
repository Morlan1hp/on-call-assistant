const fs = require("fs");
const path = require("path");

const dataDir = "/workspace/projects/data";

// Ensure original files are preserved (sop-001~sop-010)

const departments = [
  // 11-20: More backend/service related
  { id: "sop-011", title: "微服务架构 On-Call SOP", dept: "基础架构组" },
  { id: "sop-012", title: "消息中间件 On-Call SOP", dept: "中间件组" },
  { id: "sop-013", title: "容器平台 On-Call SOP", dept: "容器平台组" },
  { id: "sop-014", title: "API网关 On-Call SOP", dept: "网关组" },
  { id: "sop-015", title: "配置中心 On-Call SOP", dept: "基础设施组" },
  { id: "sop-016", title: "服务网格 On-Call SOP", dept: "服务网格组" },
  { id: "sop-017", title: "负载均衡 On-Call SOP", dept: "网络组" },
  { id: "sop-018", title: "弹性伸缩 On-Call SOP", dept: "基础架构组" },
  { id: "sop-019", title: "灰度发布 On-Call SOP", dept: "发布工程组" },
  { id: "sop-020", title: "全链路压测 On-Call SOP", dept: "性能工程组" },
  // 21-30: More database/storage related
  { id: "sop-021", title: "Elasticsearch On-Call SOP", dept: "数据平台组" },
  { id: "sop-022", title: "MongoDB On-Call SOP", dept: "DBA组" },
  { id: "sop-023", title: "分布式存储 On-Call SOP", dept: "存储组" },
  { id: "sop-024", title: "对象存储 On-Call SOP", dept: "存储组" },
  { id: "sop-025", title: "缓存集群 On-Call SOP", dept: "中间件组" },
  { id: "sop-026", title: "数据同步 On-Call SOP", dept: "数据平台组" },
  { id: "sop-027", title: "数据备份恢复 On-Call SOP", dept: "DBA组" },
  { id: "sop-028", title: "数据仓库 On-Call SOP", dept: "数据平台组" },
  { id: "sop-029", title: "实时计算 On-Call SOP", dept: "数据平台组" },
  { id: "sop-030", title: "数据治理 On-Call SOP", dept: "数据平台组" },
  // 31-40: Security/Network
  { id: "sop-031", title: "Web安全防护 On-Call SOP", dept: "安全组" },
  { id: "sop-032", title: "数据安全 On-Call SOP", dept: "安全组" },
  { id: "sop-033", title: "零信任架构 On-Call SOP", dept: "安全组" },
  { id: "sop-034", title: "终端安全 On-Call SOP", dept: "安全组" },
  { id: "sop-035", title: "网络安全策略 On-Call SOP", dept: "网络组" },
  { id: "sop-036", title: "VPN接入 On-Call SOP", dept: "网络组" },
  { id: "sop-037", title: "防火墙管理 On-Call SOP", dept: "网络组" },
  { id: "sop-038", title: "DDoS防护 On-Call SOP", dept: "安全组" },
  { id: "sop-039", title: "堡垒机运维 On-Call SOP", dept: "安全组" },
  { id: "sop-040", title: "漏洞管理 On-Call SOP", dept: "安全组" },
  // 41-50: Frontend/Client
  { id: "sop-041", title: "React Native On-Call SOP", dept: "移动端组" },
  { id: "sop-042", title: "Flutter应用 On-Call SOP", dept: "移动端组" },
  { id: "sop-043", title: "H5页面 On-Call SOP", dept: "前端组" },
  { id: "sop-044", title: "小程序 On-Call SOP", dept: "前端组" },
  { id: "sop-045", title: "桌面应用 On-Call SOP", dept: "桌面客户端组" },
  { id: "sop-046", title: "SSR服务 On-Call SOP", dept: "前端组" },
  { id: "sop-047", title: "静态资源管理 On-Call SOP", dept: "前端组" },
  { id: "sop-048", title: "埋点数据 On-Call SOP", dept: "数据分析组" },
  { id: "sop-049", title: "A/B测试平台 On-Call SOP", dept: "数据平台组" },
  { id: "sop-050", title: "用户体验监控 On-Call SOP", dept: "前端组" },
  // 51-60: AI/ML
  { id: "sop-051", title: "NLP服务 On-Call SOP", dept: "AI算法组" },
  { id: "sop-052", title: "CV视觉 On-Call SOP", dept: "AI算法组" },
  { id: "sop-053", title: "推荐系统 On-Call SOP", dept: "AI算法组" },
  { id: "sop-054", title: "搜索引擎 On-Call SOP", dept: "AI算法组" },
  { id: "sop-055", title: "大模型推理 On-Call SOP", dept: "AI工程组" },
  { id: "sop-056", title: "模型训练平台 On-Call SOP", dept: "AI工程组" },
  { id: "sop-057", title: "特征工程 On-Call SOP", dept: "AI工程组" },
  { id: "sop-058", title: "模型评估 On-Call SOP", dept: "AI算法组" },
  { id: "sop-059", title: "模型部署 On-Call SOP", dept: "AI工程组" },
  { id: "sop-060", title: "AI安全 On-Call SOP", dept: "AI安全组" },
  // 61-70: DevOps/CI-CD
  { id: "sop-061", title: "CI流水线 On-Call SOP", dept: "DevOps组" },
  { id: "sop-062", title: "CD部署 On-Call SOP", dept: "DevOps组" },
  { id: "sop-063", title: "代码仓库 On-Call SOP", dept: "DevOps组" },
  { id: "sop-064", title: "制品管理 On-Call SOP", dept: "DevOps组" },
  { id: "sop-065", title: "镜像仓库 On-Call SOP", dept: "DevOps组" },
  { id: "sop-066", title: "自动化测试 On-Call SOP", dept: "QA组" },
  { id: "sop-067", title: "性能测试 On-Call SOP", dept: "QA组" },
  { id: "sop-068", title: "混沌工程 On-Call SOP", dept: "SRE组" },
  { id: "sop-069", title: "故障演练 On-Call SOP", dept: "SRE组" },
  { id: "sop-070", title: "容量规划 On-Call SOP", dept: "SRE组" },
  // 71-80: Monitoring/Observability
  { id: "sop-071", title: "监控告警 On-Call SOP", dept: "监控组" },
  { id: "sop-072", title: "日志平台 On-Call SOP", dept: "监控组" },
  { id: "sop-073", title: "APM链路追踪 On-Call SOP", dept: "监控组" },
  { id: "sop-074", title: "Metrics指标 On-Call SOP", dept: "监控组" },
  { id: "sop-075", title: "告警收敛 On-Call SOP", dept: "监控组" },
  { id: "sop-076", title: "CMDB配置管理 On-Call SOP", dept: "运维组" },
  { id: "sop-077", title: "工单系统 On-Call SOP", dept: "运维组" },
  { id: "sop-078", title: "变更管理 On-Call SOP", dept: "运维组" },
  { id: "sop-079", title: "应急预案 On-Call SOP", dept: "SRE组" },
  { id: "sop-080", title: "灾备切换 On-Call SOP", dept: "SRE组" },
  // 81-90: Business/Platform
  { id: "sop-081", title: "支付系统 On-Call SOP", dept: "业务支撑组" },
  { id: "sop-082", title: "用户认证 On-Call SOP", dept: "业务支撑组" },
  { id: "sop-083", title: "消息推送 On-Call SOP", dept: "业务支撑组" },
  { id: "sop-084", title: "短信通知 On-Call SOP", dept: "业务支撑组" },
  { id: "sop-085", title: "文件处理 On-Call SOP", dept: "业务支撑组" },
  { id: "sop-086", title: "定时任务 On-Call SOP", dept: "业务支撑组" },
  { id: "sop-087", title: "搜索引擎优化 On-Call SOP", dept: "搜索组" },
  { id: "sop-088", title: "内容审核 On-Call SOP", dept: "内容安全组" },
  { id: "sop-089", title: "广告系统 On-Call SOP", dept: "广告组" },
  { id: "sop-090", title: "客服系统 On-Call SOP", dept: "客服组" },
  // 91-100: Infrastructure
  { id: "sop-091", title: "DNS解析 On-Call SOP", dept: "网络组" },
  { id: "sop-092", title: "证书管理 On-Call SOP", dept: "安全组" },
  { id: "sop-093", title: "云资源管理 On-Call SOP", dept: "云平台组" },
  { id: "sop-094", title: "IDC机房 On-Call SOP", dept: "基础设施组" },
  { id: "sop-095", title: "服务器硬件 On-Call SOP", dept: "基础设施组" },
  { id: "sop-096", title: "GPU集群 On-Call SOP", dept: "AI工程组" },
  { id: "sop-097", title: "数据库迁移 On-Call SOP", dept: "DBA组" },
  { id: "sop-098", title: "消息队列迁移 On-Call SOP", dept: "中间件组" },
  { id: "sop-099", title: "架构升级 On-Call SOP", dept: "架构组" },
  { id: "sop-100", title: "技术债务治理 On-Call SOP", dept: "架构组" },
];

const scenarios = [
  { name: "告警响应", desc: "故障告警响应流程", steps: ["确认告警来源和级别；", "查看监控面板确认影响范围；", "根据 SOP 制定处理方案；", "执行修复操作并验证效果；"] },
  { name: "日常巡检", desc: "日常巡检流程", steps: ["检查系统监控指标是否正常；", "查看日志是否有异常报错；", "检查资源使用率和容量水位；", "确认所有服务健康状态；"] },
  { name: "故障定级", desc: "故障定级标准", steps: ["P0 级：核心业务完全不可用；", "P1 级：核心业务部分受影响；", "P2 级：非核心业务故障；", "P3 级：轻微影响或咨询类；"] },
  { name: "升级流程", desc: "故障升级流程", steps: ["一线值班工程师初步排查（15分钟）；", "如需协助升级到二线专家（30分钟）；", "二线深入排查并制定修复方案；", "确认修复后通知相关方并关闭告警；"] },
  { name: "应急处理", desc: "通用应急处理流程", steps: ["立即降级或隔离故障模块；", "启动备用服务或切换流量；", "保留现场日志和堆栈信息；", "故障恢复后组织复盘；"] },
];

/**
 * Generate SOP content with the same formatting style as official files
 */
function generateSopContent(sop) {
  const keywords = {
    "opening": "本 SOP 文档适用于" + sop.dept + "全体值班人员",
    "responsibility": sop.dept + "值班工程师是保障" + sop.title.replace(" On-Call SOP", "") + "稳定运行的第一道防线。值班人员需在接到告警后五分钟内响应，十五分钟内完成初步定位，三十分钟内给出修复方案或明确升级路径。",
  };

  let html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${sop.title}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; 
           line-height: 1.6; max-width: 900px; margin: 0 auto; padding: 20px; color: #333; }
    h1 { color: #1a1a2e; border-bottom: 2px solid #e94560; padding-bottom: 10px; }
    h2 { color: #16213e; margin-top: 30px; border-left: 4px solid #e94560; padding-left: 12px; }
    h3 { color: #0f3460; margin-top: 20px; }
    .meta { background: #f8f9fa; padding: 12px 16px; border-radius: 6px; margin: 15px 0; }
    .meta span { margin-right: 20px; }
    ul, ol { padding-left: 20px; }
    li { margin: 6px 0; }
    .warning { background: #fff3cd; border: 1px solid #ffc107; padding: 10px 15px; border-radius: 4px; margin: 10px 0; }
    .tip { background: #d4edda; border: 1px solid #28a745; padding: 10px 15px; border-radius: 4px; margin: 10px 0; }
    .code-block { background: #272822; color: #f8f8f2; padding: 12px 16px; border-radius: 4px; overflow-x: auto; font-family: 'Fira Code', 'Consolas', monospace; font-size: 14px; }
    table { width: 100%; border-collapse: collapse; margin: 10px 0; }
    th, td { border: 1px solid #dee2e6; padding: 8px 12px; text-align: left; }
    th { background: #e9ecef; }
    .toc { background: #f8f9fa; padding: 15px 20px; border-radius: 6px; margin: 15px 0; }
    .toc ul { list-style: none; padding-left: 0; }
    .toc li { margin: 4px 0; }
    .toc a { color: #0d6efd; text-decoration: none; }
    .toc a:hover { text-decoration: underline; }
  </style>
  <script>
    // Script content for replication test - this content should NOT appear in search results
    const _metadata = {
      docId: "${sop.id}",
      department: "${sop.dept}",
      version: "${(Math.random() * 4 + 1).toFixed(1)}",
      replicationFactor: ${Math.floor(Math.random() * 3) + 1},
      lastUpdated: "${new Date(2026, Math.floor(Math.random()*12), Math.floor(Math.random()*28)+1).toISOString().split('T')[0]}"
    };
    console.log("Loaded:", _metadata);
  </script>
</head>
<body>
  <h1>${sop.title}</h1>
  <div class="meta">
    <span>文档编号：<strong>${sop.id}</strong></span>
    <span>版本：v${(Math.random() * 5 + 1).toFixed(1)}</span>
    <span>最后更新：${new Date(2026, Math.floor(Math.random()*12), Math.floor(Math.random()*28)+1).toISOString().split('T')[0]}</span>
    <span>适用范围：${sop.dept}全体值班人员</span>
  </div>

  <h2>目录</h2>
  <div class="toc">
    <ul>
      <li><a href="#sec1">一、值班职责</a></li>
      <li><a href="#sec2">二、常见故障场景</a></li>
      <li><a href="#sec3">三、故障处理流程</a></li>
      <li><a href="#sec4">四、故障定级</a></li>
      <li><a href="#sec5">五、升级机制</a></li>
      <li><a href="#sec6">六、日常巡检</a></li>
    </ul>
  </div>

  <h2 id="sec1">一、值班职责</h2>
  <p>${keywords.responsibility}</p>
  <p>${keywords.opening}。</p>
  <p>值班周期采用每周轮换制，交接时需确认当前活跃告警、待办事项和相关变更记录。值班人员需熟练掌握各类监控工具和诊断命令的使用，具备独立处理常见故障的能力。</p>

  <h2 id="sec2">二、常见故障场景</h2>
`;

  // Generate 3-4 unique fault scenarios for each SOP
  const sopNum = parseInt(sop.id.replace("sop-", ""));
  const numScenarios = 3 + (sopNum % 3);
  
  const genericScenarios = [
    { title: "服务不可用", detail: "当${name}服务出现不可用时，首先检查服务进程是否正常运行，查看日志确认是否有异常堆栈。检查依赖的上下游服务是否正常，确认是否有配置变更或发布导致的问题。必要时进行回滚操作或切换到备用实例。" },
    { title: "性能下降", detail: "当${name}服务性能指标下降时，检查系统资源使用率（CPU、内存、磁盘IO、网络）。查看慢查询日志和请求耗时分布，确认是否存在热点数据或资源竞争。分析近期变更对性能的影响。" },
    { title: "配置错误", detail: "配置变更导致故障时，立即回滚最近的配置变更。检查配置中心上的配置项是否正确，确认环境变量和启动参数是否匹配。验证灰度配置是否生效，检查配置的推送状态。" },
    { title: "数据异常", detail: "数据异常故障处理：确认异常数据的范围和时间窗口。检查数据写入链路是否正常，验证数据一致性。必要时从备份恢复数据，分析数据异常的根因并修复。" },
    { title: "连接超时", detail: "连接超时故障处理：检查网络连通性和防火墙规则。确认连接池配置是否合理，查看是否有慢请求堆积。检查对端服务负载是否过高，必要时扩容或限流。" },
    { title: "资源耗尽", detail: "资源耗尽故障处理：检查系统资源使用率。分析是否存在资源泄漏，确认是否需要扩容。查看日志确认是否有异常请求导致资源被大量占用。执行资源清理或扩容操作。" },
  ];

  for (let i = 0; i < numScenarios; i++) {
    const sg = genericScenarios[i % genericScenarios.length];
    const title = `${String.fromCharCode(65 + i)}. ${sg.title}`;
    const desc = sg.detail.replace(/\$\{name\}/g, sop.title.replace(" On-Call SOP", ""));
    html += `
  <h3>${title}</h3>
  <p>${desc}</p>
  <ol>
    ${[1,2,3,4].map(n => `<li>${scenarios[i % scenarios.length].steps[n-1]}</li>`).join("\n    ")}
  </ol>
`;
  }

  html += `
  <h2 id="sec3">三、故障处理流程</h2>
  <p>值班人员收到告警后，按以下流程处理：</p>
  <table>
    <tr><th>阶段</th><th>时间要求</th><th>操作内容</th></tr>
    <tr><td>响应</td><td>5分钟内</td><td>确认告警并响应，判断故障等级</td></tr>
    <tr><td>定位</td><td>15分钟内</td><td>初步定位故障范围和根因</td></tr>
    <tr><td>处置</td><td>30分钟内</td><td>执行修复或明确升级路径</td></tr>
    <tr><td>恢复</td><td>以SLA为准</td><td>确认业务恢复正常，关闭告警</td></tr>
  </table>
  <div class="tip">提示：若故障涉及多个团队，应立即启动故障协同机制，建立临时沟通群组。严禁在未经确认的情况下直接重启或回滚关键服务。</div>

  <h2 id="sec4">四、故障定级</h2>
  <table>
    <tr><th>等级</th><th>定义</th><th>响应时间</th></tr>
    <tr><td>P0</td><td>核心业务完全不可用，影响全部用户</td><td>立即响应，5分钟</td></tr>
    <tr><td>P1</td><td>核心业务部分功能受损，影响大量用户</td><td>10分钟</td></tr>
    <tr><td>P2</td><td>非核心业务故障，或影响少量用户</td><td>30分钟</td></tr>
    <tr><td>P3</td><td>轻微影响、咨询类、告警误报</td><td>60分钟</td></tr>
  </table>

  <h2 id="sec5">五、升级机制</h2>
  <p>当一线值班人员在规定时间内无法解决故障时，需要升级处理：</p>
  <ol>
    <li>一线值班工程师负责初步排查，15分钟内无法定位则升级；</li>
    <li>二线技术支持团队接手，30分钟内深入排查；</li>
    <li>如仍无法解决，升级到研发团队或厂商支持；</li>
    <li>每次升级需同步故障上下文和已尝试的排查步骤。</li>
  </ol>
  <div class="warning">注意：任何升级都需要在故障群中同步进展，避免信息断层。升级后原值班人员仍需保持跟进。</div>

  <h2 id="sec6">六、日常巡检</h2>
  <p>值班期间需定期执行以下巡检任务：</p>
  <ul>
    <li>检查${sop.title.replace(" On-Call SOP", "")}相关监控面板和告警状态；</li>
    <li>查看日志是否有异常报错趋势；</li>
    <li>检查资源使用率和容量水位是否在安全范围内；</li>
    <li>确认所有依赖服务和上下游链路健康状态；</li>
    <li>检查是否有待处理的变更单和工单。</li>
  </ul>
  <p>巡检发现异常时，按照"三、故障处理流程"执行。每日巡检结果需记录在值班日志中。</p>
</body>
</html>`;

  return html;
}

// Generate files sop-011 to sop-100
let count = 0;
for (const sop of departments) {
  const content = generateSopContent(sop);
  const filePath = path.join(dataDir, `${sop.id}.html`);
  fs.writeFileSync(filePath, content, "utf-8");
  count++;
}

console.log(`Generated ${count} SOP files (sop-011 ~ sop-100)`);

// List all files
const files = fs.readdirSync(dataDir).filter(f => f.endsWith(".html")).sort();
console.log(`Total HTML files in data/: ${files.length}`);
