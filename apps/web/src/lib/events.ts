import { supabase } from "./supabaseClient";

export const EVENT_KINDS = [
  "patrullaje",
  "varamiento",
  "visita_inspeccion",
  "mantenimiento",
  "monitoreo_fauna",
  "educacion_ambiental",
  "incidente_seguridad",
  "general",
] as const;

export type EventKind = (typeof EVENT_KINDS)[number];
export type EventStatus = "abierto" | "cerrado";

export type SipraEvent = {
  id: string;
  org_id: string; // 👈 importante
  user_id: string;
  title: string;
  kind: EventKind | string;
  status: EventStatus | string;
  notes: string | null;
  occurred_at: string | null;
  created_at: string;
  updated_at: string | null;
};

const ORG_SLUG = import.meta.env.VITE_SIPRA_ORG_SLUG || "anp-puerto-lobos";

let cachedOrgId: string | null = null;

export async function getOrgId(): Promise<string> {
  if (cachedOrgId) return cachedOrgId;

  const { data, error } = await supabase
    .from("orgs")
    .select("id")
    .eq("slug", ORG_SLUG)
    .maybeSingle();

  if (error) throw error;
  if (!data?.id) {
    throw new Error(
      `No existe la organización con slug "${ORG_SLUG}". Creala en public.orgs o corregí VITE_SIPRA_ORG_SLUG.`
    );
  }

  cachedOrgId = data.id;
  return data.id;
}

export async function listEvents(): Promise<SipraEvent[]> {
  const orgId = await getOrgId();

  const { data, error } = await supabase
    .from("events")
    .select("*")
    .eq("org_id", orgId) // 👈 filtro clave
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []) as SipraEvent[];
}

export async function createEvent(payload: {
  title: string;
  kind: string;
  status: string;
  notes?: string;
  occurred_at?: string; // ISO string
}): Promise<void> {
  const orgId = await getOrgId();

  const { error } = await supabase.from("events").insert({
    org_id: orgId, // 👈 clave: sin esto, quedan huérfanos
    // user_id lo completa la DB con default auth.uid()
    title: payload.title,
    kind: payload.kind,
    status: payload.status,
    notes: payload.notes?.trim() ? payload.notes.trim() : null,
    occurred_at: payload.occurred_at ?? null,
  });

  if (error) throw error;
}

export async function deleteEvent(id: string): Promise<void> {
  const orgId = await getOrgId();

  const { error } = await supabase
    .from("events")
    .delete()
    .eq("id", id)
    .eq("org_id", orgId); // 👈 doble seguro

  if (error) throw error;
}