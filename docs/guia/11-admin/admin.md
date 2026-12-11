---
id: admin
titulo: Admin
seccion: admin
actualizado: 2026-12-11
---

# Admin

## Para qué sirve
Revisar las ejecuciones una a una, cuánto cuestan y la base de conocimiento de las recomendaciones. Solo la ve el owner del workspace.

## Qué ves en pantalla
Cuatro pestañas:
- **Logs de ejecución**: cada ejecución con **Fecha**, **Prompt**, **Modelo**, **Provider**, **Input**, **Output** (tokens), **Coste**, **Duración**, **Estado** y la **Respuesta del LLM**.
- **Costes**: **Coste total** (**OpenRouter + SerpAPI**) para **7 días**, **30 días**, **90 días** o **Todo**, y el **Desglose por proveedor** con **Tokens entrada** y **Tokens salida**.
- **Knowledge Base**: **Archivos indexados** de la base de conocimiento GEO, con **Total Chunks**, **Total Tokens**, **Archivos** y **Última actualización**.
- **Zona peligrosa**: eliminar el workspace.

## Tarea: revisar el coste del workspace
1. Abre la pestaña **Costes**.
2. Elige el periodo. El total suma lo que cuestan las consultas a las IA (OpenRouter) y los datos de Google (SerpAPI).

## Tarea: ver por qué falló una ejecución
1. Abre **Logs de ejecución**.
2. Busca las filas con estado **failed** y abre la respuesta para ver el error. Si son muchas el mismo día, avisa a quien administra Mentio.

## Tarea: reindexar la base de conocimiento
Pulsa **🔄 Reindexar Knowledge Base** en la pestaña **Knowledge Base**. Úsalo solo si te lo pide quien administra Mentio.

## Tarea: eliminar el workspace (Zona peligrosa)
**Atención:** irreversible. Se borran prompts, ejecuciones, menciones, métricas, fuentes y configuración.
1. Abre **Zona peligrosa**, escribe el slug del workspace para confirmar.
2. Pulsa **Eliminar workspace definitivamente**.
