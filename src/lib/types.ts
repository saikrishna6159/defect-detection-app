export type Defect = {
  id: number;
  location: {
    x: number; // percentage
    y: number; // percentage
    width: number; // percentage
    height: number; // percentage
  };
  description: string;
  confidence: number;
  explanation?: string;
};
