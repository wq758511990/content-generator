"use client";

import { Card, CardContent } from "@/components/ui/card";
import { PLATFORMS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { CheckCircle2 } from "lucide-react";

interface PlatformSelectorProps {
  selectedPlatformIds: string[];
  onToggle: (id: string) => void;
}

export function PlatformSelector({ selectedPlatformIds, onToggle }: PlatformSelectorProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {PLATFORMS.map((platform) => {
        const isSelected = selectedPlatformIds.includes(platform.id);
        return (
          <Card 
            key={platform.id}
            className={cn(
              "cursor-pointer transition-all border-2 hover:border-primary/50",
              isSelected ? "border-primary bg-primary/5" : "border-transparent bg-muted/50"
            )}
            onClick={() => onToggle(platform.id)}
          >
            <CardContent className="flex items-center justify-between p-4">
              <div>
                <h3 className="font-bold">{platform.name}</h3>
                <p className="text-xs text-muted-foreground mt-1">
                  限制 {platform.maxCharacters} 字 · {platform.hasImage ? "含配图" : "纯文本"}
                </p>
              </div>
              {isSelected && <CheckCircle2 className="h-5 w-5 text-primary" />}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
