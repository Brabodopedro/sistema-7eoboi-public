import { Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { RequireAuth } from "./components/RequireAuth";
import { CadastroPage } from "./pages/CadastroPage";
import { ConfiguracaoPage } from "./pages/ConfiguracaoPage";
import { LoginPage } from "./pages/LoginPage";
import { ProvaDetailPage } from "./pages/ProvaDetailPage";
import { ProvaPage } from "./pages/ProvaPage";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireAuth />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Navigate to="/cadastro" replace />} />
          <Route path="/cadastro" element={<CadastroPage />} />
          <Route path="/cadastro/:id" element={<ProvaDetailPage />} />
          <Route path="/prova" element={<ProvaPage />} />
          <Route path="/configuracao" element={<ConfiguracaoPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
