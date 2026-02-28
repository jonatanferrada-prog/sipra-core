import React from "react";
import { useNavigate } from "react-router-dom";
import { signInWithEmail } from "../lib/auth";

function isConfigured() {
  return Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY);
}

export default function Login() {
  const nav = useNavigate();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!isConfigured()) {
      setError("Falta configurar .env (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).");
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await signInWithEmail(email.trim(), password);
      if (error) throw error;

      // Sesión OK
      if (data.session) nav("/app", { replace: true });
      else setError("No se pudo iniciar sesión (sin sesión devuelta).");
    } catch (err: any) {
      setError(err?.message ?? "Error al iniciar sesión.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <div className="card">
        <div className="brand">
          <div className="logo">SIPRA</div>
          <div>
            <div className="h1">Acceso</div>
            <div className="muted">Ingresá con tu cuenta.</div>
          </div>
        </div>

        <form onSubmit={onSubmit} className="form">
          <label className="label">
            Email
            <input
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              placeholder="tu@email.com"
              autoComplete="email"
              required
            />
          </label>

          <label className="label">
            Contraseña
            <input
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              placeholder="••••••••"
              autoComplete="current-password"
              required
            />
          </label>

          {error && <div className="alert">{error}</div>}

          <button className="btn" type="submit" disabled={loading}>
            {loading ? "Ingresando…" : "Ingresar"}
          </button>

          <div className="hint">
            Si esto corre en un teléfono en campo, que sea rápido, claro y estable. Lo lindo viene después.
          </div>
        </form>
      </div>
    </div>
  );
}
