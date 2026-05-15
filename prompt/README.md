# 提示词原文 (Original Prompts)

本文档记录了与 AI 交互过程中用户发出的所有原始提示词。

---

## Prompt 1: 初始需求

**用户提示：**
> https://coze-coding-project.tos.coze.site/create_attachment/2026-05-14/2253338033270096_67c8463a1912cfcb8c41ed987cb77e17_%E9%A2%98%E7%9B%AE%E8%A6%81%E6%B1%82.txt?sign=4900814954-bfabb0001d-0-43fa938efab95dc6229958e4ce4703e4db1b14483c79880193dcdb2123e0ea0a
>
> 满分完成题目

---

## Prompt 2: 验证搜索结果

**用户提示：**
> 验证
> 查询	期望结果
> GET /v1/search?q=OOM	返回 sop-001
> GET /v1/search?q=故障	返回多个文档（大部分 SOP 都包含"故障"）
> GET /v1/search?q=replication	返回空（该词仅出现在 script 标签内）
> GET /v1/search?q=CDN	返回 sop-003, sop-010
> GET /v1/search?q=&	返回正文中包含 & 字符的文档
> 这些我测试后都做不到

---

## Prompt 3: 提供官方 SOP 文件

**用户提示：**
> File: [assets/sop-010.html]URL
> File: [assets/sop-009.html]URL
> File: [assets/sop-008.html]URL
> File: [assets/sop-007.html]URL
> File: [assets/sop-006.html]URL
> File: [assets/sop-005.html]URL
> File: [assets/sop-004.html]URL
> File: [assets/sop-003.html]URL
> File: [assets/sop-002.html]URL
> File: [assets/sop-001.html]URL
>
> 忘记给你这个了

---

## Prompt 4: SOP 数量不够

**用户提示：**
> data/ 目录下有 100 份部门 On-Call SOP 的 HTML 文档（demo 提供 10 份）。我们是不是不太够

---

## Prompt 5: Hydration 错误

**用户提示：**
> ## Error Type
> Console Error
>
> ## Error Message
> A tree hydrated but some attributes of the server rendered HTML didn't match the client properties. This won't be patched up...
>
> ...
>   <html
>     data-inspector-line="67"
>     data-inspector-column="4"
>     data-inspector-relative-path="src/app/layout.tsx"
>     lang="en"
> -   data-immersive-translate-page-theme="light"
>   >
> ...

---

## Prompt 6: OOM 返回两个文档

**用户提示：**
> 为什么我搜索oom返回了sop-001和sop-007两个

---

## Prompt 7: OOM 期望仅 sop-001

**用户提示：**
> 查询	期望结果
> GET /v1/search?q=OOM	返回 sop-001
> 但是这个期望结果

---

## Prompt 8: 搜索可点击阅读

**用户提示：**
> 是不是将文档搜索出来后点击文档也可以阅读文档

---

## Prompt 9: 文档未找到

**用户提示：**
> 为什么我点击后显示文档未找到

---

## Prompt 10: 点击后报错

**用户提示：**
> 点击后报错

---

## Prompt 11: 增加点击提示

**用户提示：**
> 增加一个点击后阅读文档的提示

---

## Prompt 12: 检查文档完整性

**用户提示：**
> 检查点击后的文档是否呈现完整

---

## Prompt 13: 返回首页按钮

**用户提示：**
> 搜索页面没有按钮返回主页面

---

## Prompt 14: 搜索先显示无结果

**用户提示：**
> 为什么我每次搜索都是先显示没有结果 过一两秒才出结果

---

## Prompt 15: Agent 回复排版不清晰

**用户提示：**
> On-Call 助手回复的文本涵盖了很多#一类的符号排版很不清晰

---

## Prompt 16: Agent 思考过程顺序

**用户提示：**
> 需要查阅 sop-002.html 来获取相关信息。
> readFile("sop-002.html")
> 查看读取内容 (2000 字符)
> 这个是不是应该出现在结果前面

---

## Prompt 17: 检查 Agent 回答质量

**用户提示：**
> 检查On-Call 助手是否回答的正确和完整

---

## Prompt 18: 聊天界面不明显

**用户提示：**
> 聊天框的前端有点不明显 容易跟背景搞混

---

## Prompt 19: SOP 文档列不全

**用户提示：**
> 支持的 SOP 文档是不是列的不全

---

## Prompt 20: 前端美化

**用户提示：**
> 对前端进行美化

---

## Prompt 21: Build Error

**用户提示：**
> Build Error
>
> Error evaluating Node.js code
> ./workspace/projects/src/app/globals.css
>
> Error evaluating Node.js code
> CssSyntaxError: tailwindcss: /workspace/projects/src/app/globals.css:1:1: Cannot apply unknown utility class `border-border`
> ...
>
> 报错了

---

## Prompt 22: 严格测试

**用户提示：**
> 仔细测试所有要求 假设你是世界上最严格的考官

---

## Prompt 23: 再次严格测试

**用户提示：**
> 再次仔细测试所有要求 假设你是世界上最严格的考官

---

## Prompt 24: 交付要求

**用户提示：**
> 按照对应题目 README 中的目录结构组织产物
> 将与 AI 交互过程中的所有提示词截图放入 prompt/ 目录
> 将最终产物的效果截图放入 screenshot/ 目录
> 将你的个人简历放入仓库根目录
> 打包整个 Git 仓库（包含 .git 目录）为 .zip 文件
> [两个简历文件URL]

---

## Prompt 25: 提示词原文

**用户提示：**
> 提示词我要所有原文