export default function ConfirmDeleteModal({ isOpen, title, onCancel, onConfirm, loading = false }) {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <div className="w-full max-w-md rounded-lg border border-cyber-700 bg-cyber-950 p-5 shadow-2xl">
        <h3 className="text-lg font-semibold text-cyber-100">Confirmar exclusao</h3>
        <p className="mt-2 text-sm text-cyber-200">
          Deseja excluir <strong>{title || "este item"}</strong>? Esta acao nao pode ser desfeita.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="rounded border border-cyber-500 px-3 py-2 text-sm text-cyber-100 hover:bg-cyber-800 disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="rounded border border-red-400 bg-red-500/20 px-3 py-2 text-sm font-semibold text-red-200 hover:bg-red-500/30 disabled:opacity-50"
          >
            {loading ? "Excluindo..." : "Excluir"}
          </button>
        </div>
      </div>
    </div>
  );
}
