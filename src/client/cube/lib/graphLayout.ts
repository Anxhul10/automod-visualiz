import dagre from 'dagre';
import type { RuleEdge, RuleNode } from '../types/automod';

const NODE_WIDTH = 300;
const NODE_HEIGHT = 140;

export function layoutGraph(nodes: RuleNode[], edges: RuleEdge[]): RuleNode[] {
  const graph = new dagre.graphlib.Graph().setDefaultEdgeLabel(() => ({}));
  graph.setGraph({ rankdir: 'TB', nodesep: 40, ranksep: 80, marginx: 30, marginy: 30 });

  nodes.forEach((node) => {
    graph.setNode(node.id, { width: NODE_WIDTH, height: NODE_HEIGHT });
  });

  edges.forEach((edge) => graph.setEdge(edge.source, edge.target));
  dagre.layout(graph);

  return nodes.map((node) => {
    const position = graph.node(node.id);
    return {
      ...node,
      position: {
        x: position.x - NODE_WIDTH / 2,
        y: position.y - NODE_HEIGHT / 2,
      },
    };
  });
}
