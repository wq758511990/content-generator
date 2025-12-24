/**
 * 将长文本拆分为 Twitter 串推 (Threads) 
 * 优化逻辑：优先在换行和标点符号处拆分，保持语义完整
 */
export function splitForTwitter(text: string, limit = 140): string[] {
  if (!text || text.trim() === '') return [];
  
  // 如果内容本身很短，直接返回
  if (text.length <= limit) {
    return [text];
  }

  const threads: string[] = [];
  let remainingText = text.trim();

  while (remainingText.length > 0) {
    if (remainingText.length <= limit) {
      threads.push(remainingText);
      break;
    }

    // 尝试在 limit 范围内寻找最佳拆分点
    let splitIndex = -1;
    const chunk = remainingText.substring(0, limit);

    // 1. 优先找换行符
    splitIndex = chunk.lastIndexOf('\n');
    
    // 2. 其次找句子结束符
    if (splitIndex === -1) {
      const sentenceEndings = /[。！？\.!\?]/g;
      let match;
      let lastMatchIndex = -1;
      while ((match = sentenceEndings.exec(chunk)) !== null) {
        lastMatchIndex = match.index;
      }
      if (lastMatchIndex > limit * 0.6) { // 只有当句子结束符在后半段时才采用，避免段落过短
        splitIndex = lastMatchIndex;
      }
    }

    // 3. 实在找不到，找空格（英文环境）
    if (splitIndex === -1) {
      splitIndex = chunk.lastIndexOf(' ');
    }

    // 4. 最后手段：强制截断
    if (splitIndex === -1 || splitIndex === 0) {
      splitIndex = limit - 1;
    }

    // 执行切分
    const segment = remainingText.substring(0, splitIndex + 1).trim();
    threads.push(segment);
    remainingText = remainingText.substring(splitIndex + 1).trim();
  }
  
  // 添加序号 1/n, 2/n
  if (threads.length > 1) {
    return threads.map((t, i) => `${t} (${i + 1}/${threads.length})`);
  }
  
  return threads;
}
