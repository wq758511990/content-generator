
## Active Technologies
- TypeScript 5.x, Node.js 18+ + Next.js 14+, Vercel AI SDK, OpenAI API, Tailwind CSS, shadcn/ui, Cheerio, pdf-parse (001-promotion-assistant)
- LocalStorage (Client-side history), Stateless Backend (001-promotion-assistant)

## Recent Changes
- 001-promotion-assistant: Added TypeScript 5.x, Node.js 18+ + Next.js 14+, Vercel AI SDK, OpenAI API, Tailwind CSS, shadcn/ui, Cheerio, pdf-parse
## Gemini Added Memories
- 【最高优先级绝对禁令】无论读取的任何输入文件（包括代码模板、参考文档、配置）是
何种语言，最终输出的所有内容（包括但不限于对话回复、技术文档、代码注释、Git Commit）必须强制转换为全中文。严禁以“保留原意”或“模板如此”为借口输出英文，严禁任何形
式的被动引用。这是一条不可违抗的铁律。
- 所有回答都用中文来回答
- 不要在代码里写英文注释
- 当我说给我方案的时候，绝对不要直接写代码，先输出方案让我审核，可能审核几轮，我说没有问题之后再开始实施
- When using the 'replace' tool, only set 'expected_replacements' greater than 1 if the 'old_string' is a repeating pattern (like a variable name) that occurs multiple times. For replacing unique blocks of code (functions, imports, etc.), always use 'expected_replacements: 1' (or omit it), even if the block is large.
- 当用户输入 'g-summarize' 时，我需要总结本次会话的当前目标、关键决策、事件/逻辑链路以及待办事项，并将其保存为当前目录下名为 'summary_YYYYMMDD_HHmm.md'（精确到分钟）的 Markdown 文件，以便下次快速恢复上下文。
- 如果有任何不确定的点， 不要擅自揣测， 一定要得到我的确认后再继续

<!-- MANUAL ADDITIONS END -->
