import { BaseEdge, getSmoothStepPath, type EdgeProps } from 'reactflow';
import type { EdgePlaybackState } from '../../types/automod';

interface AnimatedEdgeData {
  playbackState: EdgePlaybackState | undefined;
}

function edgeStyle(state: EdgePlaybackState | undefined): { stroke: string; strokeWidth: number; animation: string | undefined } {
  if (state === 'active') return { stroke: '#60a5fa', strokeWidth: 2.8, animation: 'dashFlow 1s linear infinite' };
  if (state === 'traversed') return { stroke: '#22c55e', strokeWidth: 2.2, animation: undefined };
  if (state === 'cycle') return { stroke: '#fb7185', strokeWidth: 2.8, animation: 'dashFlow 0.9s linear infinite' };
  return { stroke: '#475569', strokeWidth: 1.4, animation: undefined };
}

export default function AnimatedEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
}: EdgeProps<AnimatedEdgeData>) {
  const [path] = getSmoothStepPath({ sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition });
  const state = data?.playbackState;
  const style = edgeStyle(state);

  return (
    <BaseEdge
      id={id}
      path={path}
      style={{
        stroke: style.stroke,
        strokeWidth: style.strokeWidth,
        strokeDasharray: state === 'active' || state === 'cycle' ? '7 5' : undefined,
        opacity: state === 'idle' ? 0.35 : 1,
        animation: style.animation,
      }}
    />
  );
}
