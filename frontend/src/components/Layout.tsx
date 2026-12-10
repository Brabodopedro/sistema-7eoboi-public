import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../auth";

const modules = [
  { to: "/cadastro", label: "CADASTRO" },
  { to: "/prova", label: "PROVA" },
  { to: "/configuracao", label: "CONFIGURAÇÃO" },
];

export function Layout() {
  const { usuario, logout } = useAuth();

  return (
    <div className="min-h-screen bg-arena-950 text-stone-100">
      <header className="sticky top-0 z-30 border-b border-gold-500/20 bg-arena-950/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-6 py-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-display text-xs tracking-[0.5em] text-gold-500">SISTEMA</p>
            <h1 className="font-display text-4xl font-extrabold leading-none tracking-[0.18em] text-gold-400">
              7EOBOI
            </h1>
            <p className="mt-1 font-timer text-xs tracking-widest text-stone-600">v{__APP_VERSION__}</p>
          </div>
          <div className="flex flex-wrap items-end gap-6">
            <nav className="flex gap-8 font-display text-xl font-semibold tracking-[0.28em]">
              {modules.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    isActive
                      ? "border-b-2 border-gold-400 pb-1 text-gold-300"
                      : "border-b-2 border-transparent pb-1 text-stone-400 hover:text-stone-200"
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="flex items-center gap-3 pb-1">
              <span className="hidden text-xs tracking-[0.16em] text-stone-500 sm:inline">
                {usuario?.nome}
              </span>
              <button
                type="button"
                onClick={() => void logout()}
                className="border border-gold-500/40 px-3 py-1 font-display tracking-[0.16em] text-gold-300"
              >
                SAIR
              </button>
            </div>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-6">
        <Outlet />
      </main>
    </div>
  );
}
