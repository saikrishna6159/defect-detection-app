'use client';

import { useState, useCallback } from 'react';
import { Header } from '@/components/app/header';
import { ControlPanel } from '@/components/app/control-panel';
import { ImageViewer } from '@/components/app/image-viewer';
import type { Defect } from '@/lib/types';
import { getDefectExplanation, findDefects } from '@/app/actions';
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const [image, setImage] = useState<string | null>(null);
  const [defects, setDefects] = useState<Defect[]>([]);
  const [isDetecting, setIsDetecting] = useState(false);
  const [isGeneratingExplanation, setIsGeneratingExplanation] = useState<Record<number, boolean>>({});
  const [selectedDefectId, setSelectedDefectId] = useState<number | null>(null);
  const { toast } = useToast();

  const handleImageUpload = useCallback(async (file: File) => {
    setIsDetecting(true);
    setDefects([]);
    setSelectedDefectId(null);
    const reader = new FileReader();
    reader.onload = async (e) => {
      const imageDataUri = e.target?.result as string;
      setImage(imageDataUri);
      
      const result = await findDefects({ imageDataUri });

      setIsDetecting(false);
      if (result.error) {
        toast({
            variant: "destructive",
            title: "Detection Failed",
            description: result.error,
        });
      } else if (result.defects) {
        setDefects(result.defects);
        toast({
          title: "Detection Complete",
          description: `${result.defects.length} potential defects found.`,
        });
      }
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
