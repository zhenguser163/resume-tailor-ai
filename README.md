# Resume Tailor AI

Resume Tailor AI 是一个基于多 Agent 的 Web 应用：输入原始简历和目标岗位 JD，自动完成岗位拆解、匹配分析、ATS 关键词建议，并生成一版更适配目标岗位的简历草稿。

## 1. 功能列表

- 首页 `/`：产品介绍与开始按钮
- 简历优化页 `/tailor`：
  - 输入原始简历、目标岗位 JD
  - 可选输入岗位名、公司名
  - 选择语言（中文/英文）与优化强度（轻/中/深）
  - 显示多 Agent 执行进度
  - 输出 JD 分析、匹配分、匹配优势/差距
  - 输出 ATS 关键词建议
  - 输出优化后简历与修改说明
  - 输出真实性与风险提醒
- 支持一键复制优化后简历
- 支持下载 Markdown 简历
- 支持 Mock 模式（无 API Key 也可本地演示）

## 2. 技术栈

- Next.js 15 (App Router)
- TypeScript
- React
- Tailwind CSS
- shadcn/ui
- lucide-react
- Next.js Route Handler API
- OpenAI SDK（兼容 OpenAI API Provider）

## 3. 本地启动方法

```bash
npm install
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000)

## 4. 环境变量配置

复制 `.env.example` 为 `.env.local`：

```bash
cp .env.example .env.local
```

可用变量：

- `OPENAI_API_KEY`：真实模型调用 Key
- `OPENAI_BASE_URL`：可选，兼容 OpenAI SDK 的 Provider 地址
- `OPENAI_MODEL`：默认 `gpt-4o-mini`
- `AI_MOCK_MODE`：`true` / `false`

## 5. Mock 模式说明

当满足以下任一条件时，系统会自动进入 Mock 流程：

- `AI_MOCK_MODE=true`
- 或未提供 `OPENAI_API_KEY`

Mock 模式下依然走完整多 Agent 编排，不会因为缺少 API Key 导致页面不可用。

## 6. 多 Agent 架构说明

### Agent 列表

1. `JDAnalystAgent`
2. `ResumeParserAgent`
3. `MatchAnalysisAgent`
4. `ResumeRewriteAgent`
5. `ATSKeywordAgent`
6. `QualityReviewAgent`

### 编排流程

`src/lib/ai/orchestrator.ts` 严格按顺序执行：

1. JD 分析
2. 简历解析
3. 匹配分析
4. 简历重写
5. ATS 关键词建议
6. 质量审查
7. 汇总统一 JSON 输出

## 7. API 说明

### `POST /api/tailor-resume`

请求：

```json
{
  "resumeText": "string",
  "jobDescription": "string",
  "jobTitle": "string (optional)",
  "companyName": "string (optional)",
  "language": "zh | en",
  "intensity": "light | medium | deep"
}
```

返回：结构化 JSON（包含 jobAnalysis/resumeAnalysis/matchAnalysis/ats/rewrittenResume/changeLog/qualityReview）。

错误处理：

- 参数缺失时返回 `400`
- AI 调用异常时返回 `500`
- 响应不暴露敏感信息

## 8. 目录结构

```text
src/
  app/
    page.tsx
    tailor/page.tsx
    api/tailor-resume/route.ts
  components/
    ui/*
    ResumeInputForm.tsx
    TailorResult.tsx
    AgentProgress.tsx
    ScoreCard.tsx
    KeywordBadges.tsx
  lib/
    ai/
      client.ts
      mock.ts
      orchestrator.ts
      agents/*
      prompts/*
    types/resume.ts
    utils/json.ts
    utils/download.ts
```

## 9. 关键约束

- 严禁编造用户不存在的经历、技能、项目、学历
- 对信息不足项输出“建议补充”，不做虚构
- 优化重点为表达、结构、关键词、量化呈现

## 10. 后续可扩展方向

- 接入数据库（用户历史版本、投递岗位、版本对比）
- 实时流式进度（SSE/WebSocket）
- 多模板导出（PDF/Docx）
- 用户反馈闭环（人工修订后反向训练提示词）
- 多岗位批量定制与A/B版本生成
