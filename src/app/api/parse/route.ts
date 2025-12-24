import { parseUrl } from '@/lib/parsers/url';
import { parsePdf } from '@/lib/parsers/file';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const contentType = req.headers.get('content-type') || '';
    
    if (contentType.includes('application/json')) {
      const { url } = await req.json();
      if (!url) return NextResponse.json({ error: 'URL is required' }, { status: 400 });
      const result = await parseUrl(url);
      return NextResponse.json(result);
    } 
    
    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      const file = formData.get('file') as File;
      if (!file) return NextResponse.json({ error: '未接收到文件' }, { status: 400 });
      
      const fileName = file.name.toLowerCase();
      
      // 处理 PDF
      if (fileName.endsWith('.pdf') || file.type === 'application/pdf') {
        try {
          const arrayBuffer = await file.arrayBuffer();
          const uint8Array = new Uint8Array(arrayBuffer);
          const result = await parsePdf(uint8Array);
          return NextResponse.json({ ...result, fileName: file.name });
        } catch (innerError: unknown) {
          const message = innerError instanceof Error ? innerError.message : 'PDF 解析内部错误';
          return NextResponse.json({ error: message }, { status: 500 });
        }
      }

      // 处理纯文本或 Markdown
      if (fileName.endsWith('.txt') || fileName.endsWith('.md') || file.type === 'text/plain' || file.type === 'text/markdown') {
        try {
          const text = await file.text();
          return NextResponse.json({
            title: file.name,
            content: text.trim(),
            fileName: file.name
          });
        } catch {
          return NextResponse.json({ error: '文本文件读取失败' }, { status: 500 });
        }
      }

      return NextResponse.json({ error: '不支持的文件格式 (仅支持 PDF, TXT, MD)' }, { status: 400 });
    }

    return NextResponse.json({ error: '不支持的请求类型' }, { status: 400 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '未知错误';
    return NextResponse.json(
      { error: `解析失败: ${message}` },
      { status: 500 }
    );
  }
}