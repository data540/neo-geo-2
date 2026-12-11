---
id: analytics
titulo: Analytics
seccion: analytics
actualizado: 2026-12-11
---

# Analytics

## Para qué sirve
Cruza la visibilidad en IA con datos reales de Google: por qué búsquedas te encuentran en Google (Search Console), cuántas conversiones llegan desde cada IA (GA4) y cuánto cuesta cada una.

## Qué ves en pantalla
- Tarjetas de Search Console: **Impresiones**, **Clics**, **CTR medio** y **Posición media**.
- **Búsquedas en Google**: tabla con **Query**, **Clics**, **Impresiones** y **CTR**.
- **Cruce GEO ↔ SEO**: tus prompts frente a las búsquedas reales de Google. Los que no tienen búsquedas parecidas salen como **Sin tráfico real**.
- **Conversiones y CPA por LLM**: **LLM**, **Conversiones**, **Sesiones**, **Tasa conv.** y el coste por conversión de cada motor.
- Si el workspace no está conectado a Google, verás **Sin conexión con Google** y el botón **Ir a Settings**.

## Tarea: leer el cruce GEO ↔ SEO
**Cuándo usarlo:** para decidir qué prompts importan más.
1. En **Cruce GEO ↔ SEO**, los prompts con búsquedas reales en Google son temas con demanda demostrada: prioriza que tu marca aparezca en ellos.
2. Los marcados **Sin tráfico real** pueden seguir siendo útiles, pero tienen menos respaldo.

## Tarea: conectar Google (Integración Google)
**Cuándo usarlo:** la primera vez. Lo hace el owner del workspace, normalmente la agencia, desde [Settings](../10-settings/settings.md).
1. Da acceso de lectura en Search Console y GA4 al email de servicio que te indique quien administra Mentio.
2. Ve a **Settings** (o pulsa **Ir a Settings**) y, en **Integración Google**, rellena **Search Console — Site URL** (tal cual aparece en Search Console, por ejemplo `sc-domain:ejemplo.com`) y **GA4 — Property ID** (en GA4: Administrar → Detalles de la propiedad).
3. Pulsa **Guardar** y después **Refrescar datos ahora**. Verás «Refresco lanzado. Los datos aparecerán en unos minutos.».

**Errores frecuentes:**
- **«Solo owners y admins pueden cambiar la integración Google.»** Pídeselo a quien administra el workspace.
- **El botón dice «Guarda primero los identificadores»** Guarda el Site URL y el Property ID antes de refrescar.
- **Atribución de Gemini baja** El tráfico de AI Overviews se mezcla en GA4 con el de Google orgánico, así que casi no se le atribuyen conversiones.
