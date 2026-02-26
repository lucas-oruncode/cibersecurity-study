function TopicNode({ node, activeId, onSelect, level = 0 }) {
  return (
    <div>
      <button
        onClick={() => onSelect(node)}
        className={`w-full rounded px-2 py-1 text-left text-sm ${
          node.id === activeId ? "bg-cyber-500 text-cyber-100" : "text-cyber-200 hover:bg-cyber-800"
        }`}
        style={{ paddingLeft: `${8 + level * 14}px` }}
      >
        {node.title}
      </button>
      {node.children?.map((child) => (
        <TopicNode key={child.id} node={child} activeId={activeId} onSelect={onSelect} level={level + 1} />
      ))}
    </div>
  );
}

export default function SidebarTree({ topics, activeId, onSelect }) {
  return (
    <aside className="h-[calc(100vh-140px)] w-full overflow-y-auto rounded-lg border border-cyber-700 bg-cyber-950/70 p-3">
      <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-cyber-300">Topicos</h2>
      <div className="space-y-1">
        {topics.length === 0 ? (
          <p className="text-sm text-cyber-300">Nenhum topico cadastrado.</p>
        ) : (
          topics.map((topic) => <TopicNode key={topic.id} node={topic} activeId={activeId} onSelect={onSelect} />)
        )}
      </div>
    </aside>
  );
}
