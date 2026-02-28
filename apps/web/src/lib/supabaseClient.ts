import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

if (!url || !anonKey) {
  // No tiramos error duro para permitir levantar UI y ver el mensaje en Login,
  // pero dejamos un warning bien explícito.
  console.warn(
    "[SIPRA] Falta configurar VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY. Revisá .env"
  );
}

export const supabase = createClient(url ?? "", anonKey ?? "", {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});
