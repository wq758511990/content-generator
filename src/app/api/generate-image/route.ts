import { openai } from '@/lib/ai';
import { NextResponse } from 'next/server';

export const runtime = 'edge';

export async function POST(req: Request) {
  try {
    const { prompt: content, useMock = true, platformId = 'xiaohongshu' } = await req.json();

    if (!content) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    // 1. 使用 LLM 将文案转化为视觉描述词
    const visionResponse = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "你是一个专业的 AI 绘画提示词专家。你的任务是将一段社交媒体文案转化为一段高质量的、英文的 DALL-E 3 提示词。要求：1. 描述画面构图、光影、艺术风格。2. 风格应符合指定社交平台的审美（如小红书倾向于清新、精致、生活化；Twitter 倾向于极简、科技感）。3. 只返回提示词原文，不要有任何解释。"
        },
        {
          role: "user",
          content: `请为以下内容生成一个绘图提示词，平台是 ${platformId}。内容摘要：${content.slice(0, 500)}`
        }
      ],
      max_tokens: 200,
    });

    const visualPrompt = visionResponse.choices[0]?.message?.content || content;
    console.log(`[ImageGen] Generated Visual Prompt: ${visualPrompt}`);

    if (useMock) {
      // 使用 Pollinations AI 作为免费的高质量 Mock 替代
      const encodedPrompt = encodeURIComponent(visualPrompt);
      return NextResponse.json({ 
        url: `https://image.pollinations.ai/prompt/${encodedPrompt}` 
      });
    }

    const response = await openai.images.generate({
      model: "dall-e-3",
      prompt: visualPrompt,
      n: 1,
      size: "1024x1024",
    });

    return NextResponse.json({ url: response.data?.[0]?.url });
  } catch (error) {
    console.error('Image Generate API error:', error);
    return NextResponse.json(
      { error: '图片生成失败' },
      { status: 500 }
    );
  }
}
