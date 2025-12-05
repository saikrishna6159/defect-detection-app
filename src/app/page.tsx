'use client';

import { useState, useEffect, useCallback } from 'react';
import { Header } from '@/components/app/header';
import { ControlPanel } from '@/components/app/control-panel';
import { ImageViewer } from '@/components/app/image-viewer';
import type { Defect } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { getDefectExplanation, findDefects } from '@/app/actions';
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const [image, setImage] = useState<string | null>(null);
  const [defects, setDefects] = useState<Defect[]>([]);
  const [isDetecting, setIsDetecting] = useState(false);
  const [isGeneratingExplanation, setIsGeneratingExplanation] = useState<Record<number, boolean>>({});
  const [selectedDefectId, setSelectedDefectId] = useState<number | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const placeholder = PlaceHolderImages[0];
    if (placeholder) {
      setImage(placeholder.imageUrl);
    }
  }, []);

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

  const handleInitialDetection = useCallback(async (imageUrl: string) => {
    setIsDetecting(true);
    setDefects([]);
    setSelectedDefectId(null);

    // Convert image URL to data URI
    try {
        const response = await fetch(imageUrl);
        const blob = await response.blob();
        const reader = new FileReader();
        reader.onload = async (e) => {
            const imageDataUri = e.target?.result as string;

            const result = await findDefects({ imageDataUri });
            setIsDetecting(false);

            if (result.error) {
              toast({
                variant: "destructive",
                title: "Initial Detection Failed",
                description: result.error,
              });
            } else if (result.defects) {
              setDefects(result.defects);
              toast({
                title: "Initial Detection Complete",
                description: `${result.defects.length} potential defects found.`,
              });
            }
        };
        reader.readAsDataURL(blob);
    } catch (error) {
        console.error("Failed to fetch and convert image:", error);
        setIsDetecting(false);
        toast({
            variant: "destructive",
            title: "Image Load Failed",
            description: "Could not load the initial placeholder image for analysis.",
        });
    }
  }, [toast]);

  useEffect(() => {
    const placeholder = PlaceHolderImages[0];
    if (placeholder && placeholder.imageUrl && !image) {
        setImage(placeholder.imageUrl);
        handleInitialDetection(placeholder.imageUrl);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handleInitialDetection]);
  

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
