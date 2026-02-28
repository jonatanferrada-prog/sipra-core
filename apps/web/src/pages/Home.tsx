import React from "react";
import { useNavigate } from "react-router-dom";
import { signOut } from "../lib/auth";
import { supabase } from "../lib/supabaseClient";

export default function Home() {
  const nav = useNavigate();
  const [email, setEmail] = React.useState<string>("");

  React.useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getUser();
      setEmail(data.user?.email ?? "");
    })();
  }, []);

  async function onLogout() {
    await signOut();
    nav("/login", { replace: true });
  }

  return (
    <div className="page">
      <div className="card">
        <div className="topbar">
          <div>
            <div className="h1">SIPRA</div>
            <div className="muted">BASE v1 — núcleo estable</div>
          </div>
          <button className="btn secondary" onClick={onLogout}>
            Salir
          </button>
        </div>

        <div className="section">
          <div className="kpi">
            <div className="kpiTitle">Usuario</div>
            <div className="kpiValue">{email || "—"}</div>
          </div>

          <div className="grid">
            <div className="tile">
              <div className="tileTitle">Eventos</div>
              <div className="tileText">Próximo: CRUD + RLS.</div>
            </div>
            <div className="tile">
              <div className="tileTitle">Fotos</div>
              <div className="tileText">Próximo: storage + miniaturas.</div>
            </div>
            <div className="tile">
              <div className="tileTitle">Reportes</div>
              <div className="tileText">Próximo: informes PDF institucionales.</div>
            </div>
            <div className="tile">
              <div className="tileTitle">Catálogo</div>
              <div className="tileText">Próximo: especies / fichas.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
