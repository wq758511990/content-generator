import { extractText } from 'unpdf';

export async function parsePdf(data: Uint8Array) {
  try {
    const result = await extractText(data);
    
    if (!result || !result.text) {
      throw new Error('未能从 PDF 中提取到有效文本');
    }

    let rawText = '';
    if (Array.isArray(result.text)) {
      rawText = result.text.join('\n');
    } else if (typeof result.text === 'string') {
      rawText = result.text;
    } else {
      rawText = String(result.text);
    }

    const cleanText = rawText
      .replace(/\s+/g, ' ')
      .trim();
    
    return {
      title: 'PDF 文档',
      content: cleanText,
    };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'PDF 解析失败';
    throw new Error(message);
  }
}
