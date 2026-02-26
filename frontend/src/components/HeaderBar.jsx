export default function HeaderBar() {
  return (
    <header className="fixed top-0 left-0 right-0 z-30 border-b border-cyber-700 bg-cyber-950/95 shadow-lg shadow-black/30 backdrop-blur">
      <div className="flex flex-col justify-center mx-auto max-w-7xxl items-center px-8 py-4">
        <h1 className="text-2xl font-bold tracking-wide text-cyber-100">CyberStudy Hub</h1>
        <p className="text-sm text-cyber-300">Plataforma para estudos de ciberseguranca.</p>
      </div>
    </header>
  );
}
