---
id: settings
titulo: Settings
seccion: settings
actualizado: 2026-12-11
---

# Settings

## Para qué sirve
Configurar qué motores de IA se consultan, con qué modelo y cuántos prompts al día, y conectar Google. Solo la ve el owner del workspace.

## Qué ves en pantalla
- **LLM Settings** → **Daily prompt allocation**: una fila por motor con su interruptor (activado o **Disabled**), el **Model** y los **Prompts per day**, y el botón **Save**.
- **Integración Google**: ver [Analytics](../08-analytics/analytics.md#tarea-conectar-google-integración-google).

## Tarea: cambiar los motores o el número de prompts al día
**Cuándo usarlo:** quieres dejar de consultar un motor, cambiar de modelo o subir el límite diario. Cada ejecución tiene coste.

1. En **Daily prompt allocation**, activa o desactiva cada motor.
2. Elige el **Model** (la lista viene de OpenRouter, el servicio que conecta con las IA).
3. Ajusta **Prompts per day**: cuántos prompts como máximo se lanzan al día en ese motor. Si tienes más prompts activos que este número, no se lanzarán todos.
4. Pulsa **Save**. Verás «LLM settings saved».

**Errores frecuentes:**
- **«Only owners and admins can change LLM settings.»** Tu rol no lo permite.
- **«No se pudo cargar modelos de OpenRouter»** Fallo de conexión; recarga la página.
