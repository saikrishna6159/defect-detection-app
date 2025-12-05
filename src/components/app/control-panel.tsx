'use client';

import React, { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import type { Defect } from '@/lib/types';
import { Upload, Search, Bot, Loader2, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ControlPanelProps {
  onImageUpload: (file: File) => void;
  defects: Defect[];
  isDetecting: boolean;
  selectedDefectId: number | null;
  setSelectedDefectId: (id: number | null) => void;
}

export function ControlPanel({ onImageUpload, defects, isDetecting, selectedDefectId, setSelectedDefectId }: ControlPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImageUpload(file);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };
  
  const getBadgeVariant = (confidence: number) => {
    if (confidence > 0.95) return 'destructive';
    if (confidence > 0.8) return 'default';
    return 'secondary';
  }

  return (
    <div className="flex flex-col gap-6 h-full">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="w-5 h-5" />
            Upload Image
          </CardTitle>
          <CardDescription>Select an image to scan for defects.</CardDescription>
        </CardHeader>
        <CardContent>
          <Input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            accept="image/*"
          />
          <Button onClick={handleUploadClick} className="w-full" disabled={isDetecting}>
            {isDetecting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Search className="mr-2 h-4 w-4" />
            )}
            {isDetecting ? 'Detecting...' : 'Scan New Image'}
          </Button>
        </CardContent>
      </Card>

      <Card className="flex-1 flex flex-col">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="w-5 h-5" />
            Defect Report
          </CardTitle>
          <CardDescription>
            {isDetecting ? 'Analysis in progress...' : `${defects.length} potential defects found.`}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
          <Separator />
          <ScrollArea className="flex-1">
            <div className="p-6">
              {isDetecting && defects.length === 0 ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-muted/50 h-16 animate-pulse" />
                  ))}
                </div>
              ) : defects.length > 0 ? (
                <div className="space-y-2">
                  {defects.map((defect) => (
                    <div
                      key={defect.id}
                      className={cn(
                        "p-3 rounded-lg cursor-pointer transition-colors border-2 border-transparent",
                        selectedDefectId === defect.id ? 'bg-primary/10 border-primary' : 'hover:bg-muted/50'
                      )}
                      onClick={() => setSelectedDefectId(defect.id)}
                    >
                      <div className="flex justify-between items-start">
                        <p className="font-semibold">{defect.description}</p>
                        <Badge variant={getBadgeVariant(defect.confidence)}>
                          {Math.round(defect.confidence * 100)}%
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">Location: ({defect.location.x}%, {defect.location.y}%)</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-muted-foreground py-10">
                  <p>No defects detected.</p>
                  <p className="text-xs">Upload an image to start analysis.</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="w-5 h-5" />
            Custom Models
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Train a custom AI model for your specific products. <span className="font-semibold text-primary">Coming Soon!</span></p>
        </CardContent>
      </Card>
    </div>
  );
}
