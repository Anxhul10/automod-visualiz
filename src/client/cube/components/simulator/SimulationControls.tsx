import { Play, RotateCcw } from 'lucide-react';

interface SimulationControlsProps {
  onRun: () => void;
  onReset: () => void;
}

export function SimulationControls({ onRun, onReset }: SimulationControlsProps) {
  return (
    <div className="flex items-center gap-2">
      <button className="inline-flex items-center rounded-md bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-500" onClick={onRun}>
        <Play className="mr-1.5 h-4 w-4" />
        Run Simulation
      </button>
      <button className="inline-flex items-center rounded-md border border-white/15 px-3 py-1.5 text-sm text-slate-200" onClick={onReset}>
        <RotateCcw className="mr-1.5 h-4 w-4" />
        Reset Trace
      </button>
    </div>
  );
}
