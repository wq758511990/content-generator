"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Copy, Download, Image as ImageIcon } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";
import { splitForTwitter } from "@/lib/utils/twitter-splitter";

interface PreviewCardProps {
  content: string;
  imageUrl?: string;
  isGenerating: boolean;
  platformId?: string;
}

export function PreviewCard({ content, imageUrl, isGenerating, platformId }: PreviewCardProps) {
  const isTwitter = platformId === "twitter";
  const twitterThreads = isTwitter ? splitForTwitter(content) : [];

  const handleCopy = (text?: string) => {
    const copyText = text || content;
    navigator.clipboard.writeText(copyText);
    toast.success("文案已复制到剪贴板");
  };

  const handleDownloadImage = () => {
    if (!imageUrl) return;
    window.open(imageUrl, "_blank");
  };

  if (!content && !imageUrl && !isGenerating) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card className="h-full flex flex-col">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">生成文案</CardTitle>
          <Button variant="ghost" size="icon" onClick={() => handleCopy()} disabled={!content}>
            <Copy className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent className="h-[600px] overflow-y-auto text-sm leading-relaxed p-4">
          {content ? (
            <div className="prose prose-sm dark:prose-invert max-w-none text-foreground">
              {isTwitter && twitterThreads.length > 1 ? (
                <div className="space-y-4">
                  {twitterThreads.map((thread, index) => (
                    <div key={index} className="p-3 bg-muted/30 rounded-lg border relative group">
                      <ReactMarkdown>{thread}</ReactMarkdown>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => handleCopy(thread)}
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="whitespace-pre-wrap">
                  <ReactMarkdown>{content}</ReactMarkdown>
                </div>
              )}
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-muted-foreground border-2 border-dashed rounded-lg animate-pulse">
              AI 正在创作中...
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="h-full flex flex-col">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">配图预览</CardTitle>
          <Button variant="ghost" size="icon" onClick={handleDownloadImage} disabled={!imageUrl}>
            <Download className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent className="h-[600px] flex items-center justify-center bg-muted/20 p-0 overflow-hidden relative">
          {imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img 
              src={imageUrl} 
              alt="Generated" 
              className="w-full h-full object-contain"
            />
          ) : (
            <div className="flex flex-col items-center text-muted-foreground gap-2">
              <ImageIcon className="h-8 w-8 opacity-50" />
              <span className="text-xs">
                {isGenerating ? "正在构思画面..." : "暂无配图"}
              </span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
