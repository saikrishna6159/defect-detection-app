'use client';

import React, { useRef, useState, useEffect } from 'react';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { AlertCircle, Eye, Loader2, Sparkles } from 'lucide-react';
import type { Defect } from '@/lib/types';
import { cn } from '@/lib/utils';

interface ImageViewerProps {
  image: string | null;
  defects: Defect[];
  isDetecting: boolean;
  onGetExplanation: (defect: Defect) => void;
  isGeneratingExplanation: Record<number, boolean>;
  selectedDefectId: number | null;
  setSelectedDefectId: (id: number | null) => void;
}

export function ImageViewer({
  image,
  defects,
  isDetecting,
  onGetExplanation,
  isGeneratingExplanation,
  selectedDefectId,
  setSelectedDefectId,
}: ImageViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerDims, setContainerDims] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const resizeObserver = new ResizeObserver(entries => {
      if (entries[0]) {
        const { width, height } = entries[0].contentRect;
        setContainerDims({ width, height });
      }
    });

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    return () => {
      if (containerRef.current) {
        // eslint-disable-next-line react-hooks/exhaustive-deps
        resizeObserver.unobserve(containerRef.current);
      }
    };
  }, []);

  const handlePopoverOpen = (isOpen: boolean, defect: Defect) => {
    if (isOpen && !defect.explanation && !isGeneratingExplanation[defect.id]) {
      onGetExplanation(defect);
    }
    if (isOpen) {
      setSelectedDefectId(defect.id);
    }
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Eye className="w-5 h-5" />
          Image Viewer
        </CardTitle>
      </CardHeader>
      <CardContent ref={containerRef} className="flex-1 relative flex items-center justify-center bg-muted/30 rounded-b-lg overflow-hidden">
        {isDetecting && !image ? (
          <Skeleton className="w-full h-full" />
        ) : image ? (
          <>
            <Image
              src={image}
              alt="Manufactured product"
              fill
              className="object-contain"
              data-ai-hint="metal sheet"
            />
            {isDetecting && (
              <div className="absolute inset-0 bg-background/70 flex items-center justify-center z-10 backdrop-blur-sm">
                <div className="flex flex-col items-center gap-4 text-center">
                  <Loader2 className="w-12 h-12 animate-spin text-primary" />
                  <p className="text-lg font-semibold">Analyzing Image...</p>
                  <p className="text-muted-foreground">Please wait while we detect potential defects.</p>
                </div>
              </div>
            )}
            {!isDetecting && defects.map((defect) => (
              <Popover key={defect.id} onOpenChange={(open) => handlePopoverOpen(open, defect)}>
                <PopoverTrigger asChild>
                  <div
                    onClick={() => setSelectedDefectId(defect.id)}
                    className={cn(
                        "absolute cursor-pointer transition-all duration-300 group box-border",
                        "hover:border-accent hover:scale-105",
                        selectedDefectId === defect.id ? 'border-4 border-accent shadow-2xl scale-105 bg-accent/20' : 'border-2 border-accent/70 hover:bg-accent/10',
                    )}
                    style={{
                      left: `${defect.location.x}%`,
                      top: `${defect.location.y}%`,
                      width: `${defect.location.width}%`,
                      height: `${defect.location.height}%`,
                    }}
                  >
                     <div className={cn(
                       "absolute -top-3 -right-3 bg-accent text-accent-foreground rounded-full h-6 w-6 flex items-center justify-center text-xs font-bold transition-transform", 
                       selectedDefectId === defect.id ? 'scale-100' : 'scale-0 group-hover:scale-100'
                      )}>{defect.id}</div>
                  </div>
                </PopoverTrigger>
                <PopoverContent className="w-80" side="right" align="start">
                  <div className="grid gap-4">
                    <div className="space-y-2">
                      <h4 className="font-medium leading-none">{defect.description}</h4>
                      <p className="text-sm text-muted-foreground">
                        Confidence: <span className="font-bold text-foreground">{Math.round(defect.confidence * 100)}%</span>
                      </p>
                    </div>
                    <div className="relative">
                      {isGeneratingExplanation[defect.id] && (
                        <div className="absolute inset-0 flex items-center justify-center bg-background/80 rounded-md">
                          <Loader2 className="h-5 w-5 animate-spin" />
                        </div>
                      )}
                      <div className="text-sm p-3 bg-muted/50 rounded-md min-h-[60px]">
                        <p className="font-semibold flex items-center gap-1 mb-1"><Sparkles className="w-4 h-4 text-primary"/> AI Explanation</p>
                        {defect.explanation || 'Click to generate AI analysis.'}
                      </div>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            ))}
          </>
        ) : (
          <div className="text-center text-muted-foreground">
            <p>Upload an image to begin defect analysis.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
