"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { PreviewCard } from "./PreviewCard";
import { PlatformProfile } from "@/types";
import { toast } from "sonner";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface GenerationResultProps {
  platform: PlatformProfile;
  sourceContent: string;
  trigger: number;
}

export function GenerationResult({ platform, sourceContent, trigger }: GenerationResultProps) {
  const [completion, setCompletion] = useState("");
  const [isTextLoading, setIsTextLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [isImageLoading, setIsImageLoading] = useState(false);
  const lastTriggerRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);

  const generateContent = useCallback(async () => {
    if (!sourceContent) return;
    
    // 取消之前的请求
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    
    console.log(`[${platform.name}] 开始生成...`);
    setIsTextLoading(true);
    setCompletion("");
    setImageUrl("");

    const controller = new AbortController();
    abortControllerRef.current = controller;
    
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: sourceContent,
          platformId: platform.id,
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        let errorMessage = `HTTP ${res.status}`;
        if (res.status === 403) {
          try {
            const errorData = await res.json();
            errorMessage = errorData.error || '内容安全检测未通过';
          } catch {
            errorMessage = '内容包含敏感或违禁信息，无法处理';
          }
        }
        throw new Error(errorMessage);
      }
      
      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      
      if (!reader) throw new Error("无法读取响应流");

      let buffer = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";
        
        for (const line of lines) {
          if (line.startsWith("0:")) {
            try {
              const text = JSON.parse(line.slice(2));
              setCompletion((prev) => prev + text);
            } catch {
              console.warn("解析流数据失败:", line);
            }
          }
        }
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name !== "AbortError") {
        console.error(`[${platform.name}] 错误:`, err);
        toast.error(`${platform.name} 生成失败: ${err.message}`);
      }
    } finally {
      setIsTextLoading(false);
    }
  }, [platform.id, platform.name, sourceContent]);

  useEffect(() => {
    if (trigger > 0 && trigger !== lastTriggerRef.current && sourceContent) {
      lastTriggerRef.current = trigger;
      generateContent();
    }
    return () => {
      if (abortControllerRef.current) abortControllerRef.current.abort();
    };
  }, [trigger, sourceContent, generateContent]);

  useEffect(() => {
    async function genImage() {
      if (platform.hasImage && completion && !isTextLoading && !imageUrl && !isImageLoading) {
        setIsImageLoading(true);
        try {
          const res = await fetch("/api/generate-image", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              prompt: completion,
              platformId: platform.id,
              useMock: true 
            }),
          });
          const data = await res.json();
          if (data.url) setImageUrl(data.url);
        } catch {
          console.error("Image gen failed");
        } finally {
          setIsImageLoading(false);
        }
      }
    }
    genImage();
  }, [completion, isTextLoading, platform.hasImage, platform.id, imageUrl, isImageLoading]);

  const isGenerating = isTextLoading || isImageLoading;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-primary" />
          {platform.name}
        </h3>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={generateContent} 
          disabled={isGenerating || !sourceContent}
          className="h-8 text-xs gap-1"
        >
          <RefreshCw className={`h-3 w-3 ${isGenerating ? 'animate-spin' : ''}`} />
          重新生成
        </Button>
      </div>
      <PreviewCard 
        content={completion} 
        imageUrl={imageUrl} 
        isGenerating={isGenerating} 
        platformId={platform.id}
      />
    </div>
  );
}
