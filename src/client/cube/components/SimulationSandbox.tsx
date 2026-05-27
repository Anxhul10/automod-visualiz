import { useEffect, useMemo, useRef } from 'react';
import { GraphView } from './GraphView';
import { PlaybackControls } from './graph/PlaybackControls';
import { ExecutionTimeline } from './simulator/ExecutionTimeline';
import { FakeRedditPost } from './simulator/FakeRedditPost';
import { SimulationControls } from './simulator/SimulationControls';
import { SimulatorForm } from './simulator/SimulatorForm';
import { useAutomodStore } from '../store/useAutomodStore';
import { useSimulationPlayback } from '../store/useSimulationPlayback';

export function SimulationSandbox() {
  const shouldAutoPlayRef = useRef(false);
  const {
    rules,
    nodes,
    edges,
    parseError,
    parseYaml,
    simulationInput,
    executionTrace,
    finalModerationResult,
    workflowWarnings,
    loopDetected,
    setSimulationInput,
    runSimulation,
    resetSimulation,
  } = useAutomodStore();
  const {
    executionStep,
    activeNodeId,
    playbackStatus,
    matchedRuleIds,
    failedRuleIds,
    executionPath,
    cycleNodeIds,
    playbackSpeedMs,
    setTraceData,
    play,
    pause,
    reset,
    stepForward,
    setPlaybackSpeedMs,
  } = useSimulationPlayback();

  useEffect(() => {
    if (rules.length === 0 && !parseError) parseYaml();
  }, [rules.length, parseError, parseYaml]);

  useEffect(() => {
    setTraceData(executionTrace, edges, loopDetected);
    if (shouldAutoPlayRef.current && executionTrace.length > 0) {
      play();
      shouldAutoPlayRef.current = false;
    }
  }, [executionTrace, edges, loopDetected, play, setTraceData]);

  const finalActionNodeId = useMemo(() => {
    const actionable = executionTrace.filter((item) => item.status === 'matched' && item.actions.length > 0);
    return actionable[actionable.length - 1]?.ruleId;
  }, [executionTrace]);

  const handleRunSimulation = () => {
    shouldAutoPlayRef.current = true;
    runSimulation();
  };

  const handleResetAll = () => {
    resetSimulation();
    reset();
  };

  return (
    <section className="flex h-full min-h-0 w-full flex-col">
      {parseError ? <div className="mb-4 rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 text-sm text-rose-200">{parseError}</div> : null}
      <div className="grid flex-1 min-h-0 gap-3 lg:grid-cols-2">
        <section className="flex min-h-0 flex-col gap-3 rounded-2xl border border-white/10 bg-white/5 p-3 shadow-[0_20px_60px_-30px_rgba(0,0,0,0.8)] backdrop-blur-xl sm:p-4">
          <SimulatorForm input={simulationInput} onFieldChange={setSimulationInput} />
          <FakeRedditPost input={simulationInput} />
          <div>
            <SimulationControls onRun={handleRunSimulation} onReset={handleResetAll} />
          </div>
        </section>

        <section className="flex min-h-0 flex-col gap-3">
          <PlaybackControls
            status={playbackStatus}
            speedMs={playbackSpeedMs}
            onPlay={play}
            onPause={pause}
            onReset={reset}
            onStepForward={stepForward}
            onSpeedChange={setPlaybackSpeedMs}
          />

          <div className="flex-1 min-h-[320px]">
            <GraphView
              nodes={nodes}
              edges={edges}
              selectedRuleId={activeNodeId}
              highlightedRuleIds={[]}
              onNodeSelect={() => undefined}
              playback={{
                enabled: true,
                activeNodeId,
                matchedRuleIds,
                failedRuleIds,
                executionPath,
                cycleNodeIds,
                finalActionNodeId,
              }}
            />
          </div>

          <div className="min-h-0 flex-1">
            <ExecutionTimeline trace={executionTrace} finalResult={finalModerationResult} warnings={workflowWarnings} activeStep={executionStep} />
          </div>
        </section>
      </div>
    </section>
  );
}
