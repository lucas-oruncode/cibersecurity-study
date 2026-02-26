export default function HomePage({ isLoggedIn, onStartCreate }) {
  return (
    <section className="rounded-lg border border-cyber-700 bg-cyber-950/70 p-6">
      <h2 className="text-2xl font-semibold text-cyber-100">Pagina de Estudos em Ciberseguranca</h2>
      <p className="mt-3 text-sm leading-6 text-cyber-300">
        Este projeto organiza topicos e subtopicos de estudo para consolidar conceitos de seguranca ofensiva,
        defensiva, redes, engenharia reversa e boas praticas de desenvolvimento seguro.
      </p>
      <p className="mt-3 text-sm leading-6 text-cyber-300">
        Visitantes podem visualizar todo o conteudo. Apenas usuarios autenticados podem criar e editar topicos.
      </p>
      <button
        onClick={onStartCreate}
        disabled={!isLoggedIn}
        className="mt-5 rounded bg-cyber-500 px-4 py-2 text-sm font-semibold text-cyber-100 hover:bg-cyber-400 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Adicionar novo topico
      </button>
      {!isLoggedIn ? <p className="mt-2 text-xs text-cyber-300">Faca login para habilitar criacao.</p> : null}
    </section>
  );
}
