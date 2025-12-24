"use client";

import { useState } from "react";
import { SourceInputForm } from "@/components/feature/SourceInputForm";
import { PlatformSelector } from "@/components/feature/PlatformSelector";
import { GenerationResult } from "@/components/feature/GenerationResult";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Wand2 } from "lucide-react";
import { toast } from "sonner";
import { PLATFORMS } from "@/lib/constants";

export default function Home() {
  const [sourceContent, setSourceContent] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>(["xiaohongshu"]);
  const [trigger, setTrigger] = useState(0);

  const togglePlatform = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleGenerateAll = () => {
    if (!sourceContent.trim()) {
      toast.error("请先输入或解析内容");
      return;
    }
    if (selectedIds.length === 0) {
      toast.error("请至少选择一个平台");
      return;
    }
    setTrigger(prev => prev + 1);
  };

  return (
    <main className="min-h-screen bg-background pb-20">
      <div className="container max-w-5xl mx-auto py-10 px-4 space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
            一键宣发助手
          </h1>
          <p className="text-muted-foreground">
            输入任意链接、文件或文本，AI 自动生成多平台爆款文案与配图
          </p>
        </div>

        <div className="grid gap-8">
          {/* Step 1: Input */}
          <section className="space-y-4">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <span className="bg-primary text-primary-foreground w-6 h-6 rounded-full flex items-center justify-center text-sm">1</span>
              输入素材
            </h2>
            <div className="p-6 border rounded-xl bg-card shadow-sm">
              <SourceInputForm onContentChange={setSourceContent} />
            </div>
          </section>

          {/* Step 2: Platform */}
          <section className="space-y-4">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <span className="bg-primary text-primary-foreground w-6 h-6 rounded-full flex items-center justify-center text-sm">2</span>
              选择平台 (可多选)
            </h2>
            <PlatformSelector 
              selectedPlatformIds={selectedIds} 
              onToggle={togglePlatform} 
            />
          </section>

          {/* Action */}
          <div className="flex justify-center py-4">
            <Button 
              size="lg" 
              className="w-full md:w-1/2 text-lg h-12 shadow-lg shadow-primary/20"
              onClick={handleGenerateAll}
              disabled={!sourceContent.trim() || selectedIds.length === 0}
            >
              <Wand2 className="mr-2 h-5 w-5" />
              一键生成所有平台内容
            </Button>
          </div>

          <Separator />

          {/* Step 3: Results */}
          <section className="space-y-8">
             <h2 className="text-xl font-semibold flex items-center gap-2">
              <span className="bg-primary text-primary-foreground w-6 h-6 rounded-full flex items-center justify-center text-sm">3</span>
              生成结果
            </h2>
            
            <div className="space-y-12">
              {selectedIds.map(id => {
                const platform = PLATFORMS.find(p => p.id === id);
                if (!platform) return null;
                return (
                  <GenerationResult 
                    key={id}
                    platform={platform}
                    sourceContent={sourceContent}
                    trigger={trigger}
                  />
                );
              })}
              
              {trigger === 0 && (
                <div className="text-center py-20 border-2 border-dashed rounded-xl text-muted-foreground">
                  点击“一键生成”按钮开始创作
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}