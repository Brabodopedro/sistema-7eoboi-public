import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api } from "./api";
import type { Usuario } from "./types";

type AuthContextValue = {
  usuario: Usuario | null;
  loading: boolean;
  login: (email: string, senha: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ativo = true;
    api
      .me()
      .then((atual) => {
        if (ativo) setUsuario(atual);
      })
      .catch(() => {
        if (ativo) setUsuario(null);
      })
      .finally(() => {
        if (ativo) setLoading(false);
      });

    function onUnauthorized() {
      setUsuario(null);
    }
    window.addEventListener("auth:unauthorized", onUnauthorized);
    return () => {
      ativo = false;
      window.removeEventListener("auth:unauthorized", onUnauthorized);
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      usuario,
      loading,
      login: async (email: string, senha: string) => {
        setUsuario(await api.login(email, senha));
      },
      logout: async () => {
        try {
          await api.logout();
        } finally {
          setUsuario(null);
        }
      },
    }),
    [usuario, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth deve ser usado dentro de AuthProvider");
  return ctx;
}
