# SIPRA Core — BASE v1 (starter)

Este paquete es un **starter robusto** para iniciar SIPRA desde cero (Opción B: arranque limpio).
Incluye:
- React + Vite + TypeScript
- React Router
- Supabase client único
- Auth mínimo estable (login/logout + sesión)
- Rutas protegidas (`ProtectedRoute`)
- Estructura lista para sumar módulos (Eventos, Fotos, etc.)

## Cómo usar
1) Copiá esta carpeta dentro de tu repo en: `apps/web/` (o subila completa si tu repo está vacío)
2) `cp .env.example .env` y completá variables
3) `npm install`
4) `npm run dev`

## Variables de entorno
- VITE_SUPABASE_URL
- VITE_SUPABASE_ANON_KEY
