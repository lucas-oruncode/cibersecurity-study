import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

function buildMarkdownWithTopicLinks(content, titleToIdMap) {
  const text = content || "";
  const withStableTokens = text.replace(/\[\[([^:\]]+?)::(\d+)\]\]/g, (_full, rawLabel, id) => {
    return `[${rawLabel.trim()}](#topic-${id})`;
  });

  return withStableTokens.replace(/\[\[([^\]]+)\]\]/g, (full, rawTitle) => {
    const normalized = rawTitle.trim().toLowerCase();
    const topicId = titleToIdMap.get(normalized);
    if (!topicId) {
      return full;
    }
    return `[${rawTitle.trim()}](#topic-${topicId})`;
  });
}

export default function TopicPage({ topic, isLoggedIn, onEdit, onAddSubtopic, onDelete, onOpenLinkedTopic, titleToIdMap }) {
  if (!topic) {
    return (
      <section className="rounded-lg border border-cyber-700 bg-cyber-950/70 p-6">
        <p className="text-cyber-200">Selecione um topico para visualizar.</p>
      </section>
    );
  }

  return (
    <section className="rounded-lg border border-cyber-700 bg-cyber-950/70 p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-2xl font-semibold text-cyber-100">{topic.title}</h2>
        <div className="flex gap-2">
          <button
            className="rounded border border-cyber-500 px-3 py-1 text-sm text-cyber-100 hover:bg-cyber-800 disabled:opacity-50"
            disabled={!isLoggedIn}
            onClick={onEdit}
          >
            Editar
          </button>
          <button
            className="rounded bg-cyber-500 px-3 py-1 text-sm font-semibold text-cyber-100 hover:bg-cyber-400 disabled:opacity-50"
            disabled={!isLoggedIn}
            onClick={onAddSubtopic}
          >
            Adicionar subtopico
          </button>
          <button
            className="rounded border border-red-400 px-3 py-1 text-sm font-semibold text-red-200 hover:bg-red-500/20 disabled:opacity-50"
            disabled={!isLoggedIn}
            onClick={onDelete}
          >
            Excluir
          </button>
        </div>
      </div>
      <article className="mt-4 rounded border border-cyber-700 bg-cyber-900/75 p-4 text-sm text-cyber-200">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            h1: ({ children }) => <h1 className="mb-3 mt-2 text-2xl font-bold text-cyber-100">{children}</h1>,
            h2: ({ children }) => <h2 className="mb-2 mt-2 text-xl font-semibold text-cyber-100">{children}</h2>,
            h3: ({ children }) => <h3 className="mb-2 mt-2 text-lg font-semibold text-cyber-100">{children}</h3>,
            p: ({ children }) => <p className="mb-2 whitespace-pre-wrap leading-6">{children}</p>,
            ul: ({ children }) => <ul className="mb-2 list-disc pl-5">{children}</ul>,
            ol: ({ children }) => <ol className="mb-2 list-decimal pl-5">{children}</ol>,
            li: ({ children }) => <li className="mb-1">{children}</li>,
            code: ({ children }) => <code className="rounded bg-cyber-800 px-1.5 py-0.5 text-cyber-100">{children}</code>,
            pre: ({ children }) => <pre className="mb-2 overflow-x-auto rounded bg-cyber-800 p-3 text-cyber-100">{children}</pre>,
            a: ({ href, children, ...props }) => {
              const match = String(href || "").match(/^#topic-(\d+)$/i);
              if (match) {
                const id = Number(match[1]);
                return (
                  <button
                    type="button"
                    className="cursor-pointer rounded px-1 text-cyber-300 underline decoration-cyber-400 underline-offset-2 hover:bg-cyber-800 hover:text-cyber-100"
                    onClick={() => {
                      onOpenLinkedTopic(id);
                    }}
                  >
                    {children}
                  </button>
                );
              }
              return (
                <a {...props} href={href} target="_blank" rel="noreferrer">
                  {children}
                </a>
              );
            },
          }}
        >
          {buildMarkdownWithTopicLinks(topic.content, titleToIdMap)}
        </ReactMarkdown>
      </article>
    </section>
  );
}
