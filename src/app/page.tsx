'use client';

import { useState, useEffect, useCallback } from 'react';
import { Header } from '@/components/app/header';
import { ControlPanel } from '@/components/app/control-panel';
import { ImageViewer } from '@/components/app/image-viewer';
import type { Defect } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { getDefectExplanation } from '@/app/actions';
import { useToast } from "@/hooks/use-toast";

const INITIAL_DEFECTS: Omit<Defect, 'explanation'>[] = [
  { id: 1, location: { x: 15, y: 25, width: 20, height: 15 }, description: 'Surface Scratch', confidence: 0.92 },
  { id: 2, location: { x: 60, y: 55, width: 15, height: 20 }, description: 'Corrosion Spot', confidence: 0.85 },
  { id: 3, location: { x: 45, y: 40, width: 8, height: 8 }, description: 'Pin-hole defect', confidence: 0.98 },
];

export default function Home() {
  const [image, setImage] = useState<string | null>(null);
  const [defects, setDefects] = useState<Defect[]>([]);
  const [isDetecting, setIsDetecting] = useState(true);
  const [isGeneratingExplanation, setIsGeneratingExplanation] = useState<Record<number, boolean>>({});
  const [selectedDefectId, setSelectedDefectId] = useState<number | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const placeholder = PlaceHolderImages[0];
    if (placeholder) {
      setImage(placeholder.imageUrl);
      setIsDetecting(true);
      setTimeout(() => {
        setDefects(INITIAL_DEFECTS.map(d => ({ ...d })));
        setIsDetecting(false);
      }, 1500);
    }
  }, []);

  const handleImageUpload = useCallback((file: File) => {
    setIsDetecting(true);
    setDefects([]);
    setSelectedDefectId(null);
    const reader = new FileReader();
    reader.onload = (e) => {
      setImage(e.target?.result as string);
      // Simulate AI detection
      setTimeout(() => {
        // For demonstration, we use the same initial defects locations.
        // In a real app, an AI model would return new defect coordinates.
        setDefects(INITIAL_DEFECTS.map(d => ({ ...d })));
        setIsDetecting(false);
        toast({
          title: "Detection Complete",
          description: `${INITIAL_DEFECTS.length} potential defects found.`,
        });
      }, 2000);
    };
    reader.readAsDataURL(file);
  }, [toast]);

  const handleGetExplanation = useCallback(async (defect: Defect) => {
    if (!image || defect.explanation) return;

    setIsGeneratingExplanation(prev => ({ ...prev, [defect.id]: true }));

    const result = await getDefectExplanation({
      imageDataUri: image,
      defectLocation: `x:${defect.location.x}, y:${defect.location.y}`,
      defectDescription: defect.description,
    });

    if (result.error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: result.error,
      });
    } else if(result.explanation) {
      setDefects(prev => prev.map(d => d.id === defect.id ? { ...d, explanation: result.explanation } : d));
    }
    
    setIsGeneratingExplanation(prev => ({ ...prev, [defect.id]: false }));
  }, [image, toast]);

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <main className="flex-1 grid md:grid-cols-12 gap-6 lg:gap-8 p-4 md:p-6 lg:p-8 overflow-hidden">
        <div className="md:col-span-4 lg:col-span-3 h-full overflow-y-auto">
          <ControlPanel
            onImageUpload={handleImageUpload}
            defects={defects}
            isDetecting={isDetecting}
            setSelectedDefectId={setSelectedDefectId}
            selectedDefectId={selectedDefectId}
          />
        </div>
        <div className="md:col-span-8 lg:col-span-9 h-full">
          <ImageViewer
            image={image}
            defects={defects}
            isDetecting={isDetecting}
            onGetExplanation={handleGetExplanation}
            isGeneratingExplanation={isGeneratingExplanation}
            selectedDefectId={selectedDefectId}
            setSelectedDefectId={setSelectedDefectId}
          />
        </div>
      </main>
    </div>
  );
}
