import { useEffect, useMemo, useRef, useState } from "react";

const initialState = { title: "", content: "" };

function findLinkTrigger(text, cursorPosition) {
  const beforeCursor = text.slice(0, cursorPosition);
  const start = beforeCursor.lastIndexOf("[[");
  if (start < 0) {
    return null;
  }

  const segment = beforeCursor.slice(start + 2);
  if (segment.includes("]]")) {
    return null;
  }
  if (segment.includes("\n")) {
    return null;
  }

  return {
    start,
    cursor: cursorPosition,
    query: segment.trim().toLowerCase(),
  };
}

export default function TopicForm({ label, onSubmit, disabled, initialData, topicSuggestions = [] }) {
  const [form, setForm] = useState(initialData || initialState);
  const [error, setError] = useState("");
  const [linkTrigger, setLinkTrigger] = useState(null);
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(0);
  const textareaRef = useRef(null);

  useEffect(() => {
    setForm(initialData || initialState);
  }, [initialData]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      await onSubmit(form);
      setForm(initialState);
    } catch (err) {
      setError(err.message);
    }
  }

  const filteredSuggestions = useMemo(() => {
    if (!linkTrigger) {
      return [];
    }
    const source = topicSuggestions;
    if (!linkTrigger.query) {
      return source.slice(0, 8);
    }
    return source
      .filter((item) => item.title.toLowerCase().includes(linkTrigger.query))
      .slice(0, 8);
  }, [form.title, linkTrigger, topicSuggestions]);

  function updateLinkAutocomplete(text, cursorPosition) {
    const trigger = findLinkTrigger(text, cursorPosition);
    setLinkTrigger((prev) => {
      const hasChanged =
        (!prev && !!trigger) ||
        (!!prev && !trigger) ||
        (prev && trigger && (prev.start !== trigger.start || prev.query !== trigger.query));

      if (hasChanged) {
        setActiveSuggestionIndex(0);
      }
      return trigger;
    });
  }

  function applySuggestion(suggestion) {
    if (!linkTrigger) {
      return;
    }

    const token = `[[${suggestion.title}::${suggestion.id}]]`;
    const start = linkTrigger.start;
    const end = linkTrigger.cursor;
    const nextContent = `${form.content.slice(0, start)}${token}${form.content.slice(end)}`;

    setForm((prev) => ({ ...prev, content: nextContent }));
    setLinkTrigger(null);

    requestAnimationFrame(() => {
      if (!textareaRef.current) {
        return;
      }
      const nextPos = start + token.length;
      textareaRef.current.focus();
      textareaRef.current.setSelectionRange(nextPos, nextPos);
    });
  }

  function handleContentChange(value, cursorPosition) {
    setForm((s) => ({ ...s, content: value }));
    updateLinkAutocomplete(value, cursorPosition);
  }

  function handleTextareaKeyDown(event) {
    if (!linkTrigger || filteredSuggestions.length === 0) {
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveSuggestionIndex((prev) => (prev + 1) % filteredSuggestions.length);
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveSuggestionIndex((prev) => (prev - 1 + filteredSuggestions.length) % filteredSuggestions.length);
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      applySuggestion(filteredSuggestions[activeSuggestionIndex]);
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      setLinkTrigger(null);
    }
  }

  function handleTextareaKeyUp(event) {
    if (["ArrowDown", "ArrowUp", "Enter", "Escape"].includes(event.key)) {
      return;
    }
    updateLinkAutocomplete(event.currentTarget.value, event.currentTarget.selectionStart || 0);
  }

  return (
    <form className="space-y-2 rounded-lg border border-cyber-700 bg-cyber-950/70 p-4" onSubmit={handleSubmit}>
      <h3 className="text-sm font-semibold text-cyber-300">{label}</h3>
      <input
        className="w-full rounded border border-cyber-600 bg-cyber-900 px-3 py-2 text-sm text-cyber-100 placeholder:text-cyber-300"
        placeholder="Titulo"
        value={form.title}
        onChange={(e) => setForm((s) => ({ ...s, title: e.target.value }))}
        required
      />
      <textarea
        ref={textareaRef}
        className="h-28 w-full rounded border border-cyber-600 bg-cyber-900 px-3 py-2 text-sm text-cyber-100 placeholder:text-cyber-300"
        placeholder="Anotacoes e conteudo (use [[ para sugerir links internos)"
        value={form.content}
        onChange={(e) => handleContentChange(e.target.value, e.target.selectionStart || 0)}
        onClick={(e) => updateLinkAutocomplete(form.content, e.currentTarget.selectionStart || 0)}
        onKeyUp={handleTextareaKeyUp}
        onKeyDown={handleTextareaKeyDown}
      />
      {linkTrigger ? (
        <div className="rounded border border-cyber-700 bg-cyber-900/90 p-2">
          <p className="mb-1 text-xs text-cyber-300">Sugestoes de topicos para [[...]]</p>
          {filteredSuggestions.length === 0 ? (
            <p className="text-xs text-cyber-300">Nenhum topico encontrado.</p>
          ) : (
            <div className="space-y-1">
              {filteredSuggestions.map((item, index) => (
                <button
                  type="button"
                  key={item.id}
                  className={`w-full rounded px-2 py-1 text-left text-xs ${
                    index === activeSuggestionIndex
                      ? "bg-cyber-500 text-cyber-100"
                      : "bg-cyber-800 text-cyber-200 hover:bg-cyber-700"
                  }`}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => applySuggestion(item)}
                >
                  <span className="font-semibold">{item.title}</span>
                  <span className="ml-2 text-cyber-300/80">
                    {item.kind}
                    {item.parentTitle ? ` de ${item.parentTitle}` : ""}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      ) : null}
      {error ? <p className="text-xs text-red-300">{error}</p> : null}
      <button
        disabled={disabled}
        className="rounded bg-cyber-500 px-3 py-2 text-sm font-semibold text-cyber-100 hover:bg-cyber-400 disabled:cursor-not-allowed disabled:opacity-50"
        type="submit"
      >
        Salvar
      </button>
    </form>
  );
}
