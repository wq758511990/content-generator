"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

interface SourceInputFormProps {
  onContentChange: (content: string) => void;
}

export function SourceInputForm({ onContentChange }: SourceInputFormProps) {
  const [url, setUrl] = useState("");
  const [text, setText] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleParse = async () => {
    if (!url) return;
    setIsLoading(true);
    try {
      const res = await fetch("/api/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      
      if (!res.ok) throw new Error("解析失败");
      
      const data = await res.json();
      setText(data.content);
      onContentChange(data.content);
      toast.success("链接解析成功！");
    } catch {
      toast.error("无法解析该链接，请手动复制内容。");
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      toast.error("文件大小不能超过 10MB");
      return;
    }

    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", file); // 确保这里的字段名是 'file'

      const res = await fetch("/api/parse", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "文件解析失败");
      }

      setText(data.content);
      onContentChange(data.content);
      toast.success(`文件 ${file.name} 解析成功！`);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "解析文件失败";
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setText(val);
    onContentChange(val);
  };

  return (
    <div className="space-y-4">
      <Label>输入素材内容</Label>
      <Tabs defaultValue="url" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="url">链接解析</TabsTrigger>
          <TabsTrigger value="file">文件上传</TabsTrigger>
          <TabsTrigger value="text">直接粘贴</TabsTrigger>
        </TabsList>
        
        <TabsContent value="url" className="space-y-4 pt-4">
          <div className="flex gap-2">
            <Input 
              placeholder="输入文章链接 (https://...)" 
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
            <Button onClick={handleParse} disabled={isLoading || !url}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              智能解析
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="file" className="space-y-4 pt-4">
          <div className="grid w-full max-w-sm items-center gap-1.5">
            <Input 
              id="file" 
              type="file" 
              accept=".pdf,.txt,.md"
              onChange={handleFileUpload}
              disabled={isLoading}
            />
            <p className="text-xs text-muted-foreground">支持 PDF, TXT, Markdown 格式，最大 10MB。</p>
          </div>
        </TabsContent>
        
        <TabsContent value="text" className="pt-4">
          <div className="p-4 border-2 border-dashed rounded-lg text-center text-sm text-muted-foreground">
            请直接在下方的编辑器中输入或粘贴您的素材内容。
          </div>
        </TabsContent>
      </Tabs>

      <div className="space-y-2 pt-2">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-semibold">素材内容 (解析后可在此二次编辑)</Label>
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground bg-muted px-2 py-0.5 rounded">
            {text.length} characters
          </div>
        </div>
        <Textarea 
          placeholder="在此输入或编辑要改写的内容..." 
          className="min-h-[250px] resize-none focus-visible:ring-primary transition-all"
          value={text}
          onChange={handleTextChange}
        />
      </div>
    </div>
  );
}
