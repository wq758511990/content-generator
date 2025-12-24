import * as cheerio from 'cheerio';

export async function parseUrl(url: string) {
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch URL: ${response.statusText}`);
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    // 移除干扰元素
    $('script').remove();
    $('style').remove();
    $('nav').remove();
    $('footer').remove();
    $('iframe').remove();
    $('.ads').remove();
    $('[class*="ad-"]').remove();

    const title = $('title').text().trim();
    
    // 预处理：将块级元素转换为换行，确保文本不粘连
    $('br').replaceWith('\n');
    $('p, div, h1, h2, h3, h4, h5, h6, li').after('\n');

    // 尝试获取主要内容容器
    let content = '';
    
    // 常见的文章容器选择器
    const selectors = ['article', 'main', '.post-content', '.article-content', '#content', '.content'];
    
    for (const selector of selectors) {
      if ($(selector).length > 0) {
        content = $(selector).text().trim();
        break;
      }
    }

    // 如果没找到特定容器，回退到 body
    if (!content) {
      content = $('body').text().trim();
    }

    // 清理空白字符
    content = content.replace(/\s+/g, ' ').trim();

    return {
      title,
      content,
      originalUrl: url,
    };
  } catch (error) {
    console.error('URL parse error:', error);
    throw new Error('解析 URL 失败');
  }
}
