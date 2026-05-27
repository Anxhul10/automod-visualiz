import { useEffect, useMemo } from 'react';
import ReactFlow, { Background, Controls, MiniMap, type Edge, type Node, useEdgesState, useNodesState } from 'reactflow';
import { Card } from './ui/card';
import type { EdgePlaybackState, RuleEdge, RuleNode } from '../types/automod';
import RuleNodeComponent from './RuleNode';
import AnimatedRuleNode from './graph/AnimatedRuleNode';
import AnimatedEdge from './graph/AnimatedEdge';

const nodeTypes = {
  rule: RuleNodeComponent,
  animatedRule: AnimatedRuleNode,
};

const edgeTypes = {
  animatedEdge: AnimatedEdge,
};

interface GraphPlaybackProps {
  enabled: boolean;
  activeNodeId: string | undefined;
  matchedRuleIds: string[];
  failedRuleIds: string[];
  executionPath: string[];
  cycleNodeIds: string[];
  finalActionNodeId: string | undefined;
}

interface GraphViewProps {
  nodes: RuleNode[];
  edges: RuleEdge[];
  selectedRuleId: string | undefined;
  highlightedRuleIds: string[];
  onNodeSelect: (ruleId?: string) => void;
  playback: GraphPlaybackProps | undefined;
}

export function GraphView({ nodes, edges, selectedRuleId, highlightedRuleIds, onNodeSelect, playback }: GraphViewProps) {
  const [flowNodes, setFlowNodes, onNodesChange] = useNodesState(nodes);
  const [flowEdges, setFlowEdges, onEdgesChange] = useEdgesState(edges);

  useEffect(() => {
    setFlowNodes(nodes);
  }, [nodes, setFlowNodes]);

  useEffect(() => {
    setFlowEdges(edges);
  }, [edges, setFlowEdges]);

  const highlighted = useMemo(() => new Set(highlightedRuleIds), [highlightedRuleIds]);
  const matchedSet = useMemo(() => new Set(playback?.matchedRuleIds ?? []), [playback?.matchedRuleIds]);
  const failedSet = useMemo(() => new Set(playback?.failedRuleIds ?? []), [playback?.failedRuleIds]);
  const traversedPathSet = useMemo(() => new Set(playback?.executionPath ?? []), [playback?.executionPath]);
  const cycleNodeSet = useMemo(() => new Set(playback?.cycleNodeIds ?? []), [playback?.cycleNodeIds]);

  const renderedNodes = useMemo(
    () =>
      flowNodes.map((node) => ({
        ...node,
        type: playback?.enabled ? 'animatedRule' : 'rule',
        selected: selectedRuleId === node.id || playback?.activeNodeId === node.id,
        data: {
          ...node.data,
          playbackState:
            playback?.enabled && playback.activeNodeId === node.id
              ? 'executing'
              : playback?.enabled && matchedSet.has(node.id)
                ? 'matched'
                : playback?.enabled && failedSet.has(node.id)
                  ? 'failed'
                  : 'idle',
          isFinalAction: playback?.enabled && playback.finalActionNodeId === node.id,
          isCycleNode: playback?.enabled && cycleNodeSet.has(node.id),
        },
        style: {
          ...(node.style ?? {}),
          opacity:
            playback?.enabled && playback.activeNodeId
              ? playback.activeNodeId === node.id || matchedSet.has(node.id) || failedSet.has(node.id)
                ? 1
                : 0.25
              : highlighted.size > 0 && !highlighted.has(node.id)
                ? 0.2
                : 1,
        },
      })) as Node[],
    [flowNodes, highlighted, selectedRuleId, playback, matchedSet, failedSet, cycleNodeSet],
  );

  const renderedEdges = useMemo(
    () =>
      flowEdges.map((edge) => ({
        ...edge,
        type: playback?.enabled ? 'animatedEdge' : edge.type,
        animated: playback?.enabled ? false : highlighted.size > 0 ? highlighted.has(edge.source) && highlighted.has(edge.target) : (edge.animated ?? false),
        data: {
          ...(edge.data ?? {}),
          playbackState:
            playback?.enabled && cycleNodeSet.has(edge.source) && cycleNodeSet.has(edge.target)
              ? ('cycle' satisfies EdgePlaybackState)
              : playback?.enabled && playback.activeNodeId && (edge.source === playback.activeNodeId || edge.target === playback.activeNodeId)
                ? ('active' satisfies EdgePlaybackState)
                : playback?.enabled && traversedPathSet.has(edge.id)
                  ? ('traversed' satisfies EdgePlaybackState)
                  : ('idle' satisfies EdgePlaybackState),
        },
        style: {
          ...(edge.style ?? {}),
          opacity:
            playback?.enabled
              ? traversedPathSet.has(edge.id) || (playback.activeNodeId && (edge.source === playback.activeNodeId || edge.target === playback.activeNodeId))
                ? 1
                : 0.2
              : highlighted.size > 0 && !(highlighted.has(edge.source) && highlighted.has(edge.target))
                ? 0.1
                : 1,
        },
      })) as Edge[],
    [flowEdges, highlighted, playback, traversedPathSet, cycleNodeSet],
  );

  return (
    <Card className="h-full overflow-hidden">
      <div className="h-full min-h-[420px]">
        <ReactFlow
          fitView
          nodes={renderedNodes}
          edges={renderedEdges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={(_, node) => onNodeSelect(node.id)}
          onPaneClick={() => onNodeSelect(undefined)}
          defaultEdgeOptions={{ type: 'smoothstep' }}
        >
          <MiniMap className="!bg-slate-950/70" pannable zoomable />
          <Controls className="!bg-slate-900 !border !border-white/10 !rounded-lg" />
          <Background color="#1e293b" gap={20} />
        </ReactFlow>
      </div>
    </Card>
  );
}
