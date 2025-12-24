export type SourceType = 'TEXT' | 'URL' | 'FILE';

export interface SourceInput {
  id: string; // UUID
  type: SourceType;
  content: string; // 原始内容或解析后的文本
  originalUrl?: string;
  fileName?: string;
  metadata?: Record<string, unknown>;
}

export interface PlatformProfile {
  id: string; // e.g., 'xiaohongshu', 'twitter'
  name: string; // Display name
  promptTemplate: string;
  maxCharacters: number;
  hasImage: boolean;
}

export interface GeneratedOutput {
  id: string; // UUID
  inputId: string; // Reference to SourceInput
  platformId: string;
  textContent: string;
  imageUrl?: string;
  createdAt: number;
}
