import { openai } from '@/lib/ai';
import { PLATFORMS } from '@/lib/constants';
import { createOpenAI } from '@ai-sdk/openai';
import { streamText } from 'ai';

const customOpenAI = createOpenAI({
  apiKey: process.env.OPENAI_API_KEY || '',
  baseURL: process.env.OPENAI_BASE_URL || undefined,
});

async function checkContentSafety(content: string): Promise<{ safe: boolean; reason?: string }> {
  try {
    const moderation = await openai.moderations.create({
      input: content,
    });
    
    const result = moderation.results[0];
    if (result.flagged) {
      return {
        safe: false,
        reason: '内容包含敏感或违禁信息，无法处理',
      };
    }
    return { safe: true };
  } catch (error) {
    console.error('[Moderation] Error:', error);
    return { safe: true };
  }
}

export async function POST(req: Request) {
  try {
    const { prompt: inputContent, platformId } = await req.json();
    
    if (!inputContent || typeof inputContent !== 'string') {
      return new Response(JSON.stringify({ error: '输入内容无效' }), { status: 400 });
    }
    
    const safetyCheck = await checkContentSafety(inputContent);
    if (!safetyCheck.safe) {
      return new Response(
        JSON.stringify({ error: safetyCheck.reason || '内容安全检测未通过' }),
        { status: 403 }
      );
    }
    
    const platform = PLATFORMS.find((p) => p.id === platformId);
    if (!platform) {
      return new Response(JSON.stringify({ error: '无效的平台 ID' }), { status: 400 });
    }

    const fullPrompt = platform.promptTemplate.replace('{{content}}', inputContent || '');
    
    const promptSafetyCheck = await checkContentSafety(fullPrompt);
    if (!promptSafetyCheck.safe) {
      return new Response(
        JSON.stringify({ error: promptSafetyCheck.reason || '生成内容安全检测未通过' }),
        { status: 403 }
      );
    }

    const result = await streamText({
      model: customOpenAI('gpt-4o-mini'), 
      messages: [
        { role: 'system', content: '你是一个专业的社交媒体内容创作者。' },
        { role: 'user', content: fullPrompt },
      ],
      temperature: 0.7,
    });

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of result.textStream) {
            // 手动构造 Data Stream 格式：0:"内容"\n
            const payload = `0:${JSON.stringify(chunk)}
`;
            controller.enqueue(encoder.encode(payload));
          }
          // 发送完成标识
          controller.enqueue(encoder.encode('d:{"finishReason":"stop"}\n'));
          controller.close();
        } catch (err) {
          controller.error(err);
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'x-vercel-ai-data-stream': 'v1',
      },
    });
  } catch (error: unknown) {
    console.error('[Generate API] Error:', error);
    const message = error instanceof Error ? error.message : '未知错误';
    return new Response(JSON.stringify({ error: message }), { status: 500 });
  }
}
