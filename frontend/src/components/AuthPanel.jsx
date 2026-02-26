import { useState } from "react";

export default function AuthPanel({ username, onLogin, onLogout }) {
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      await onLogin(form.username, form.password);
      setForm({ username: "", password: "" });
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="rounded-lg border border-cyber-700 bg-cyber-950/70 p-4">
      {username ? (
        <div className="flex items-center justify-between">
          <p className="text-sm text-cyber-200">
            Logado como <strong>{username}</strong>
          </p>
          <button className="rounded bg-cyber-500 px-3 py-1 text-sm font-semibold text-cyber-100 hover:bg-cyber-400" onClick={onLogout}>
            Sair
          </button>
        </div>
      ) : (
        <form className="space-y-2" onSubmit={handleSubmit}>
          <p className="text-sm text-cyber-200">Login para criar ou editar conteudo</p>
          <input
            className="w-full rounded border border-cyber-600 bg-cyber-900 px-3 py-2 text-sm text-cyber-100 placeholder:text-cyber-300"
            placeholder="Usuario"
            value={form.username}
            onChange={(e) => setForm((s) => ({ ...s, username: e.target.value }))}
          />
          <input
            type="password"
            className="w-full rounded border border-cyber-600 bg-cyber-900 px-3 py-2 text-sm text-cyber-100 placeholder:text-cyber-300"
            placeholder="Senha"
            value={form.password}
            onChange={(e) => setForm((s) => ({ ...s, password: e.target.value }))}
          />
          {error ? <p className="text-xs text-red-300">{error}</p> : null}
          <button className="rounded bg-cyber-500 px-3 py-2 text-sm font-semibold text-cyber-100 hover:bg-cyber-400" type="submit">
            Entrar
          </button>
        </form>
      )}
    </div>
  );
}
