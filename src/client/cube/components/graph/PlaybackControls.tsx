import { Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import type { PlaybackStatus } from '../../types/automod';

interface PlaybackControlsProps {
  status: PlaybackStatus;
  speedMs: number;
  onPlay: () => void;
  onPause: () => void;
  onReset: () => void;
  onStepForward: () => void;
  onSpeedChange: (ms: number) => void;
}

export function PlaybackControls({
  status,
  speedMs,
  onPlay,
  onPause,
  onReset,
  onStepForward,
  onSpeedChange,
}: PlaybackControlsProps) {
  const isPlaying = status === 'playing';

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-2">
      <button
        className="inline-flex items-center rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-500"
        onClick={isPlaying ? onPause : onPlay}
      >
        {isPlaying ? <Pause className="mr-1.5 h-3.5 w-3.5" /> : <Play className="mr-1.5 h-3.5 w-3.5" />}
        {isPlaying ? 'Pause' : 'Play'}
      </button>
      <button className="inline-flex items-center rounded-md border border-white/15 px-3 py-1.5 text-xs text-slate-200" onClick={onStepForward}>
        <SkipForward className="mr-1.5 h-3.5 w-3.5" />
        Step Forward
      </button>
      <button className="inline-flex items-center rounded-md border border-white/15 px-3 py-1.5 text-xs text-slate-200" onClick={onReset}>
        <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
        Reset
      </button>

      <div className="ml-auto flex items-center gap-2 px-2">
        <span className="text-xs text-slate-400">Speed</span>
        <input type="range" min={200} max={2000} step={100} value={speedMs} onChange={(event) => onSpeedChange(Number(event.target.value))} />
      </div>
    </div>
  );
}
