import { create } from 'zustand';
import type { ExecutionTraceItem, PlaybackStatus, RuleEdge } from '../types/automod';

interface SimulationPlaybackState {
  trace: ExecutionTraceItem[];
  edges: RuleEdge[];
  executionStep: number;
  activeNodeId: string | undefined;
  playbackStatus: PlaybackStatus;
  matchedRuleIds: string[];
  failedRuleIds: string[];
  executionPath: string[];
  cycleNodeIds: string[];
  playbackSpeedMs: number;
  setTraceData: (trace: ExecutionTraceItem[], edges: RuleEdge[], hasLoopWarning: boolean) => void;
  play: () => void;
  pause: () => void;
  reset: () => void;
  stepForward: () => void;
  setPlaybackSpeedMs: (value: number) => void;
}

let playbackTimer: ReturnType<typeof setInterval> | null = null;

function stopTimer() {
  if (playbackTimer) {
    clearInterval(playbackTimer);
    playbackTimer = null;
  }
}

function derivePath(trace: ExecutionTraceItem[], edges: RuleEdge[], executionStep: number): string[] {
  if (executionStep < 0) return [];
  const path: string[] = [];
  let previousMatchedRuleId: string | undefined;
  const edgeLookup = new Map<string, string>();
  edges.forEach((edge) => {
    edgeLookup.set(`${edge.source}->${edge.target}`, edge.id);
    edgeLookup.set(`${edge.target}->${edge.source}`, edge.id);
  });

  for (let i = 0; i <= executionStep; i += 1) {
    const item = trace[i];
    if (!item || item.status !== 'matched') continue;
    if (previousMatchedRuleId) {
      const edgeId = edgeLookup.get(`${previousMatchedRuleId}->${item.ruleId}`);
      if (edgeId) path.push(edgeId);
    }
    previousMatchedRuleId = item.ruleId;
  }
  return path;
}

function deriveStateAtStep(
  trace: ExecutionTraceItem[],
  edges: RuleEdge[],
  executionStep: number,
): Pick<SimulationPlaybackState, 'activeNodeId' | 'matchedRuleIds' | 'failedRuleIds' | 'executionPath' | 'playbackStatus'> {
  if (executionStep < 0 || trace.length === 0) {
    return { activeNodeId: undefined, matchedRuleIds: [], failedRuleIds: [], executionPath: [], playbackStatus: 'idle' };
  }

  const matched = new Set<string>();
  const failed = new Set<string>();
  for (let i = 0; i < executionStep; i += 1) {
    const item = trace[i];
    if (!item) continue;
    if (item.status === 'matched') matched.add(item.ruleId);
    if (item.status === 'failed') failed.add(item.ruleId);
  }

  const current = trace[executionStep];
  return {
    activeNodeId: current?.ruleId,
    matchedRuleIds: Array.from(matched),
    failedRuleIds: Array.from(failed),
    executionPath: derivePath(trace, edges, executionStep - 1),
    playbackStatus: executionStep >= trace.length - 1 ? 'completed' : 'paused',
  };
}

export const useSimulationPlayback = create<SimulationPlaybackState>((set, get) => ({
  trace: [],
  edges: [],
  executionStep: -1,
  activeNodeId: undefined,
  playbackStatus: 'idle',
  matchedRuleIds: [],
  failedRuleIds: [],
  executionPath: [],
  cycleNodeIds: [],
  playbackSpeedMs: 700,
  setTraceData: (trace, edges, hasLoopWarning) => {
    stopTimer();
    const repeatedNodes = new Set<string>();
    const counts = new Map<string, number>();
    trace.forEach((item) => {
      const count = (counts.get(item.ruleId) ?? 0) + 1;
      counts.set(item.ruleId, count);
      if (count > 1) repeatedNodes.add(item.ruleId);
    });

    set({
      trace,
      edges,
      executionStep: -1,
      activeNodeId: undefined,
      playbackStatus: 'idle',
      matchedRuleIds: [],
      failedRuleIds: [],
      executionPath: [],
      cycleNodeIds: hasLoopWarning ? Array.from(repeatedNodes) : [],
    });
  },
  play: () => {
    const { trace, playbackSpeedMs } = get();
    if (trace.length === 0) return;
    stopTimer();
    set({ playbackStatus: 'playing' });
    playbackTimer = setInterval(() => {
      const state = get();
      if (state.executionStep >= state.trace.length - 1) {
        stopTimer();
        const finalState = deriveStateAtStep(state.trace, state.edges, state.trace.length - 1);
        set(finalState);
        return;
      }
      const nextStep = state.executionStep + 1;
      const derived = deriveStateAtStep(state.trace, state.edges, nextStep);
      set({ executionStep: nextStep, ...derived, playbackStatus: 'playing' });
    }, playbackSpeedMs);
  },
  pause: () => {
    stopTimer();
    set((state) => ({ playbackStatus: state.trace.length === 0 ? 'idle' : 'paused' }));
  },
  reset: () => {
    stopTimer();
    set({
      executionStep: -1,
      activeNodeId: undefined,
      playbackStatus: 'idle',
      matchedRuleIds: [],
      failedRuleIds: [],
      executionPath: [],
    });
  },
  stepForward: () => {
    stopTimer();
    const state = get();
    if (state.trace.length === 0) return;
    const nextStep = Math.min(state.executionStep + 1, state.trace.length - 1);
    const derived = deriveStateAtStep(state.trace, state.edges, nextStep);
    set({ executionStep: nextStep, ...derived });
  },
  setPlaybackSpeedMs: (value) => {
    const next = Math.max(200, Math.min(2000, value));
    set({ playbackSpeedMs: next });
    if (get().playbackStatus === 'playing') get().play();
  },
}));
