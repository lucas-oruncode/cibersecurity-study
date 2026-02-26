export default function TopNavTabs({ tabs, activeId, onNavigateHome, onSelect, onCloseTab }) {
  return (
    <div className="fixed left-0 right-0 top-[92px] z-20 border-b border-cyber-700 bg-cyber-900/92 backdrop-blur">
      <nav className="mx-auto flex max-w-7xxl gap-2 overflow-x-auto px-12 py-3">
        <button
          className="rounded-md border border-cyber-500 px-3 py-1 text-sm text-cyber-100 hover:bg-cyber-800"
          onClick={onNavigateHome}
        >
          Home
        </button>
        {tabs.map((tab) => (
          <div
            key={tab.id}
            className={`inline-flex items-center gap-2 rounded-md px-3 py-1 text-sm ${
              activeId === tab.id ? "bg-cyber-500 text-cyber-100" : "bg-cyber-800 text-cyber-200"
            }`}
          >
            <button className="text-left hover:opacity-90" onClick={() => onSelect(tab.id)}>
              {tab.title}
            </button>
            <button
              className="rounded px-1 text-cyber-200 hover:text-gray-400"
              onClick={() => onCloseTab(tab.id)}
              aria-label={`Fechar aba ${tab.title}`}
              title="Fechar aba"
            >
              x
            </button>
          </div>
        ))}
      </nav>
    </div>
  );
}
