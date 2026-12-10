import { type FormEvent, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../auth";

export function LoginPage() {
  const { usuario, login } = useAuth();
  const location = useLocation();
  const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname || "/cadastro";
  const [email, setEmail] = useState("admin@7eoboi.local");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (usuario) {
    return <Navigate to={from} replace />;
  }

  async function entrar(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setErro(null);
    try {
      await login(email.trim(), senha);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha no login");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-arena-950 px-4">
      <form
        onSubmit={(e) => void entrar(e)}
        className="w-full max-w-md border border-gold-500/30 bg-arena-900 p-10"
      >
        <p className="font-display text-xs tracking-[0.5em] text-gold-500">SISTEMA</p>
        <h1 className="mt-1 font-display text-5xl font-extrabold tracking-[0.18em] text-gold-400">
          7EOBOI
        </h1>
        <p className="mt-2 text-stone-500">Acesso do administrador</p>
        <label className="mt-8 block text-xs tracking-[0.2em] text-stone-500">E-MAIL</label>
        <input
          required
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-1 w-full border border-arena-700 bg-arena-950 px-3 py-3 outline-none"
          autoComplete="username"
        />
        <label className="mt-4 block text-xs tracking-[0.2em] text-stone-500">SENHA</label>
        <input
          required
          type="password"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          className="mt-1 w-full border border-arena-700 bg-arena-950 px-3 py-3 outline-none"
          autoComplete="current-password"
        />
        {erro ? <p className="mt-4 text-sm text-red-400">{erro}</p> : null}
        <button
          disabled={busy}
          className="mt-8 w-full bg-gold-500 py-3 font-display text-xl font-bold tracking-[0.2em] text-arena-950 disabled:opacity-40"
        >
          ENTRAR
        </button>
        <p className="mt-6 text-center font-timer text-xs tracking-widest text-stone-600">
          v{__APP_VERSION__}
        </p>
      </form>
    </div>
  );
}
