import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../auth";

export function RequireAuth() {
  const { usuario, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <p className="px-6 py-16 text-center text-stone-400">Carregando...</p>;
  }
  if (!usuario) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return <Outlet />;
}
