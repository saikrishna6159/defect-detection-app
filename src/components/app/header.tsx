import { Cpu } from 'lucide-react';

export function Header() {
  return (
    <header className="p-4 border-b bg-card shadow-sm sticky top-0 z-10">
      <div className="container mx-auto flex items-center gap-3">
        <Cpu className="w-8 h-8 text-primary" />
        <h1 className="text-2xl font-bold font-headline">
          DefectWise AI
        </h1>
      </div>
    </header>
  );
}
