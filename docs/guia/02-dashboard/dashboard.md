---
id: dashboard
titulo: Dashboard
seccion: dashboard
video: /guia/02-dashboard.mp4
duracion: ~2 min
actualizado: 2026-12-11
---

# Dashboard

## Para qué sirve
Es el resumen de cómo aparece tu marca en las respuestas de las IA: en cuántas sale, en qué posición, con qué tono y frente a qué competidores. Es la primera pantalla que conviene mirar cada semana.

## Qué ves en pantalla
- Selector de periodo: **Ayer**, **7D**, **30D**, **90D**, **6M**, **1Y** y **Max**.
- Botones **Exportar Excel**, **Ejecutar todos** y **Actualizar**.
- Tarjetas: **Visibility** (respuestas en las que aparece la marca), **Avg Position**, **Brand Mentions** y **Sentiment**, con la variación frente al periodo anterior.
- **Visibility Trends**: tabla día a día con **Queries completadas**, **Queries con marca**, **Visibilidad**, **SOV**, **Posicion media** y **Brand Consistency**.
- **Brand Visibility**: evolución de tu visibilidad.
- **Market Share**: reparto de menciones entre tu marca y los 10 competidores principales.
- **¿Cómo te están mencionando?**: tipos de mención (ver [Mención](../00-inicio/conceptos-clave.md#mención)).
- **Comparación entre LLMs**: tu rendimiento en cada motor. Haz clic en una fila para ver el dashboard de ese motor.
- **Competitor Share Trends**, **Top Competidores** (con su tendencia) y **Source Power Ranking** (dominios que citan las IA).
- **Evolución temporal**: gráfico con **Menciones de marca**, **Visibilidad (%)**, **Posición media** y **Consistencia (%)**; activa o desactiva cada línea.
- **Últimas ejecuciones**: las respuestas más recientes.

Si eliges **Gemini** en el selector de motor, aparece además **Contexto de mercado · superficies de IA**, con datos del AI Overview de Google.

## Tarea: revisar la visibilidad de tu marca
**Cuándo usarlo:** cada semana, o antes de una reunión con tu agencia.

1. Elige el periodo, por ejemplo **30D**.
2. Mira **Visibility** y **Avg Position**. La flecha indica si mejoran o empeoran frente al periodo anterior.
3. En **Market Share** y **Top Competidores**, mira quién te gana.
4. En **¿Cómo te están mencionando?**, comprueba si sales como **Recomendación principal** o solo como **Opción en lista**.
5. Para ver un motor concreto, haz clic en su fila de **Comparación entre LLMs** o usa el selector de motor de arriba.

**Errores frecuentes:**
- **Las tarjetas salen a 0 o con «—»** El periodo solo cuenta días completos y la marca empezó hoy, o el periodo elegido no tiene ejecuciones. Prueba con un periodo más largo. Ver [Periodo y días completos](../00-inicio/conceptos-clave.md#periodo-y-días-completos).
- **«Sin fuentes citadas en este periodo»** Los motores actuales casi no citan webs. Es normal.

## Tarea: descargar los datos en Excel (Exportar Excel)
1. Elige el periodo y el motor.
2. Pulsa **Exportar Excel**. Se descarga un libro con varias hojas: Resumen, Market Share, Tipos de mención, Top Competidores, Top Sources, Comparación LLMs y Tendencia diaria. Verás «Excel descargado».

## Tarea: lanzar todos los prompts ahora (Ejecutar todos)
**Cuándo usarlo:** casi nunca: los prompts ya se lanzan solos cada mañana. Solo si acabas de añadir muchos y no quieres esperar al día siguiente. Necesitas rol owner o admin, y cada ejecución tiene coste.

1. Pulsa **Ejecutar todos**. El botón muestra **Lanzando…**.
2. Pulsa **Actualizar** al cabo de unos minutos para ver los resultados.

**Errores frecuentes:**
- **«Límite diario de ejecuciones alcanzado. Inténtalo mañana.»** Ya se han lanzado hoy los prompts permitidos.

## Guion del vídeo
Vídeo: `/guia/02-dashboard.mp4` · 2 min · demo: workspace Bwin, periodo 7D (sin pulsar Ejecutar todos).

### Escena 1 — Periodo y tarjetas
**Voz:** «El Dashboard resume cómo apareces en las respuestas de la IA. Elige el periodo arriba y mira las cuatro tarjetas: visibilidad, posición media, menciones y sentimiento.»
**Pantalla:** menú → Dashboard → clic en «7D» → resaltar Visibility → Avg Position → Brand Mentions → Sentiment.

### Escena 2 — Día a día
**Voz:** «En la tabla de tendencias ves cada día cuántas respuestas hubo y en cuántas saliste.»
**Pantalla:** bajar a Visibility Trends → resaltar la tabla.

### Escena 3 — Competencia
**Voz:** «Market Share y Top Competidores te dicen quién se lleva las menciones. Y aquí ves si la IA te recomienda o solo te pone en una lista.»
**Pantalla:** resaltar Market Share → ¿Cómo te están mencionando?

### Escena 4 — Por motor
**Voz:** «La comparación entre LLMs muestra tu rendimiento en cada motor. Haz clic en una fila para centrarte en ese motor.»
**Pantalla:** resaltar Comparación entre LLMs → clic en la fila de ChatGPT → volver a All LLMs.

### Escena 5 — Exportar
**Voz:** «Y con Exportar Excel te llevas todos estos datos en un libro con varias hojas.»
**Pantalla:** subir arriba → resaltar «Exportar Excel».
