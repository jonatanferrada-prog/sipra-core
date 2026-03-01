import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  createEvent,
  deleteEvent,
  EVENT_KINDS,
  listEvents,
  SipraEvent,
} from "../lib/events";

function labelKind(kind: string) {
  const map: Record<string, string> = {
    patrullaje: "Patrullaje",
    varamiento: "Varamiento",
    visita_inspeccion: "Visita / Inspección",
    mantenimiento: "Mantenimiento",
    monitoreo_fauna: "Monitoreo de fauna",
    educacion_ambiental: "Educación ambiental",
    incidente_seguridad: "Incidente / Seguridad",
    general: "General",
  };
  return map[kind] ?? kind;
}

export default function Events() {
  const nav = useNavigate();

  const [events, setEvents] = useState<SipraEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Form
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<string>("patrullaje");
  const [status, setStatus] = useState<string>("abierto");
  const [notes, setNotes] = useState("");
  const [useNow, setUseNow] = useState(true);
  const [occurredAt, setOccurredAt] = useState<string>("");

  const canSubmit = useMemo(() => {
    return title.trim().length >= 3 && !creating && !loading;
  }, [title, creating, loading]);

  async function load() {
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await listEvents();
      setEvents(data);
    } catch (e: any) {
      setErrorMsg(e?.message ?? "Error cargando eventos");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleCreate() {
    if (!canSubmit) return;
    setCreating(true);
    setErrorMsg(null);

    try {
      const iso =
        useNow
          ? new Date().toISOString()
          : occurredAt
          ? new Date(occurredAt).toISOString()
          : null;

      await createEvent({
        title: title.trim(),
        kind,
        status,
        notes,
        occurred_at: iso ?? undefined,
      });

      // Reset form
      setTitle("");
      setNotes("");
      setKind("patrullaje");
      setStatus("abierto");
      setUseNow(true);
      setOccurredAt("");

      await load();
    } catch (e: any) {
      setErrorMsg(e?.message ?? "Error creando evento");
    } finally {
      setCreating(false);
    }
  }

  async function handleDelete(id: string) {
    if (deletingId) return;
    const ok = confirm("¿Eliminar este evento? (No hay vuelta atrás)");
    if (!ok) return;

    setDeletingId(id);
    setErrorMsg(null);
    try {
      await deleteEvent(id);
      await load();
    } catch (e: any) {
      setErrorMsg(e?.message ?? "Error eliminando evento");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="page">
      <div className="card" style={{ maxWidth: 900 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
          <div>
            <div className="h1">Eventos</div>
            <div className="muted">Registro operativo — aislado por usuario (RLS)</div>
          </div>
          <button onClick={() => nav("/home")}>Volver</button>
        </div>

        {/* FORM */}
        <div
          style={{
            marginTop: 16,
            padding: 12,
            border: "1px solid #e6e6e6",
            borderRadius: 12,
          }}
        >
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <div style={{ flex: "1 1 260px" }}>
              <div className="muted" style={{ marginBottom: 6 }}>Título</div>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej: Patrullaje Punta Pórfido"
                style={{ width: "100%" }}
              />
            </div>

            <div style={{ flex: "0 0 220px" }}>
              <div className="muted" style={{ marginBottom: 6 }}>Tipo</div>
              <select value={kind} onChange={(e) => setKind(e.target.value)} style={{ width: "100%" }}>
                {EVENT_KINDS.map((k) => (
                  <option key={k} value={k}>
                    {labelKind(k)}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ flex: "0 0 160px" }}>
              <div className="muted" style={{ marginBottom: 6 }}>Estado</div>
              <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ width: "100%" }}>
                <option value="abierto">Abierto</option>
                <option value="cerrado">Cerrado</option>
              </select>
            </div>
          </div>

          <div style={{ marginTop: 10 }}>
            <div className="muted" style={{ marginBottom: 6 }}>Notas</div>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Detalles: sector, observaciones, acciones, etc."
              rows={3}
              style={{ width: "100%" }}
            />
          </div>

          <div style={{ marginTop: 10, display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <input
                type="checkbox"
                checked={useNow}
                onChange={(e) => setUseNow(e.target.checked)}
              />
              Usar fecha/hora actual
            </label>

            {!useNow ? (
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <span className="muted">Fecha/hora:</span>
                <input
                  type="datetime-local"
                  value={occurredAt}
                  onChange={(e) => setOccurredAt(e.target.value)}
                />
              </div>
            ) : null}

            <div style={{ marginLeft: "auto", display: "flex", gap: 10 }}>
              <button onClick={load} disabled={loading || creating || !!deletingId}>
                {loading ? "Cargando..." : "Recargar"}
              </button>
              <button onClick={handleCreate} disabled={!canSubmit}>
                {creating ? "Guardando..." : "Guardar evento"}
              </button>
            </div>
          </div>

          <div className="muted" style={{ marginTop: 8 }}>
            Tip: título mínimo 3 caracteres.
          </div>
        </div>

        {errorMsg && (
          <div style={{ marginTop: 12, padding: 10, borderRadius: 10, border: "1px solid #ddd" }}>
            <b>Error:</b> {errorMsg}
          </div>
        )}

        {/* LIST */}
        <div style={{ marginTop: 14 }}>
          {loading ? (
            <div className="muted">Cargando…</div>
          ) : events.length === 0 ? (
            <div className="muted">No hay eventos todavía.</div>
          ) : (
            <ul style={{ margin: 0, paddingLeft: 18 }}>
              {events.map((ev) => (
                <li key={ev.id} style={{ marginBottom: 10 }}>
                  <b>{ev.title}</b>{" "}
                  <span className="muted">
                    — {labelKind(String(ev.kind ?? "general"))} — {ev.status}
                    {ev.occurred_at ? ` — ${new Date(ev.occurred_at).toLocaleString()}` : ""}
                    {ev.notes ? ` — ${ev.notes}` : ""}
                  </span>{" "}
                  <button
                    style={{ marginLeft: 10 }}
                    onClick={() => handleDelete(ev.id)}
                    disabled={creating || loading || deletingId === ev.id}
                  >
                    {deletingId === ev.id ? "Eliminando..." : "Eliminar"}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}