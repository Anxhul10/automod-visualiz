import { useEffect, useMemo } from 'react';
import ReactFlow, { Background, Controls, MiniMap, useEdgesState, useNodesState } from 'reactflow';
import { Card } from './ui/card';
import type { RuleEdge, RuleNode } from '../types/automod';
import RuleNodeComponent from './RuleNode';

const nodeTypes = {
  rule: RuleNodeComponent,
};

interface GraphViewProps {
  nodes: RuleNode[];
  edges: RuleEdge[];
  selectedRuleId: string | undefined;
  highlightedRuleIds: string[];
  onNodeSelect: (ruleId?: string) => void;
}

export function GraphView({ nodes, edges, selectedRuleId, highlightedRuleIds, onNodeSelect }: GraphViewProps) {
  const [flowNodes, setFlowNodes, onNodesChange] = useNodesState(nodes);
  const [flowEdges, setFlowEdges, onEdgesChange] = useEdgesState(edges);

  useEffect(() => {
    setFlowNodes(nodes);
  }, [nodes, setFlowNodes]);

  useEffect(() => {
    setFlowEdges(edges);
  }, [edges, setFlowEdges]);

  const highlighted = useMemo(() => new Set(highlightedRuleIds), [highlightedRuleIds]);

  const renderedNodes = useMemo(
    () =>
      flowNodes.map((node) => ({
        ...node,
        selected: selectedRuleId === node.id,
        style: {
          ...(node.style ?? {}),
          opacity: highlighted.size > 0 && !highlighted.has(node.id) ? 0.2 : 1,
        },
      })),
    [flowNodes, highlighted, selectedRuleId],
  );

  const renderedEdges = useMemo(
    () =>
      flowEdges.map((edge) => ({
        ...edge,
        animated: highlighted.size > 0 ? highlighted.has(edge.source) && highlighted.has(edge.target) : (edge.animated ?? false),
        style: {
          ...(edge.style ?? {}),
          opacity: highlighted.size > 0 && !(highlighted.has(edge.source) && highlighted.has(edge.target)) ? 0.1 : 1,
        },
      })),
    [flowEdges, highlighted],
  );

  return (
    <Card className="h-full overflow-hidden">
      <div className="h-full min-h-[420px]">
        <ReactFlow
          fitView
          nodes={renderedNodes}
          edges={renderedEdges}
          nodeTypes={nodeTypes}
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
