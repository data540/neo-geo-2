---
id: geo-research
titulo: GEO Research
seccion: prompt-research
video: /guia/04-geo-research.mp4
duracion: ~1 min
actualizado: 2026-12-11
---

# GEO Research

## Para qué sirve
Crear de una vez un conjunto de preguntas (prompts) bien pensado para tu marca: la IA propone candidatos a partir de la [Company Bio](../01-company-bio/company-bio.md) y de tus competidores, revisa que cubran todo el recorrido del cliente y los ordena por importancia. Tú eliges cuáles activar. Necesitas rol owner o admin.

## Qué ves en pantalla
Un asistente de cuatro pasos (**Contexto**, **Candidatos**, **Cobertura** y **Priorizar**), con **← Volver** para ir al paso anterior.

## Tarea: crear prompts con el asistente
**Cuándo usarlo:** al dar de alta una marca, al lanzar un producto o cuando la lista de prompts se ha quedado corta. Para una sola pregunta, usa [Añadir prompt](../03-prompts/prompts.md#tarea-añadir-un-prompt-añadir-prompt).

### 1. Contexto de la marca
1. Revisa los campos. Si ves **Contexto pre-rellenado**, vienen de la Company Bio y de Competidores: **Nombre de la marca**, **Dominio web**, **Descripción de la marca**, **País**, **Ciudad o mercado principal**, **Segmento de operaciones**, **Productos y servicios principales**, **Audiencia objetivo** y **Diferenciadores de la marca**.
2. Elige el **Número de prompts a generar** (de 15 a 60).
3. Pulsa **Generar prompts candidatos**. Puede tardar uno o dos minutos (**Generando prompts con IA…**). Si la IA no responde, verás un aviso: vuelve a intentarlo más tarde.
   - Atajo: **🪄 Auto-generar todo** hace los cuatro pasos seguidos y te deja directamente en el último. Mientras trabaja ves el progreso; puedes pararlo con **Cancelar generación**.

### 2. Prompts candidatos generados
1. Cada tarjeta muestra la pregunta, su etapa del recorrido (**Top**, **Middle** o **Bottom**: descubrimiento, comparación o decisión), si nombra tu marca (**Con marca**) o un competidor (**Con competidor**), y tres notas: **Prioridad**, **IA** (probabilidad de que se pregunte a una IA) y **Estratégico**.
2. Marca los que te interesen (o **Seleccionar todos** / **Deseleccionar**).
3. Pulsa **Auditar cobertura (n prompts)**.

### 3. Auditoría de cobertura
1. Mira la nota de **Cobertura**, los **Huecos de cobertura** (temas sin preguntas), los **Prompts recomendados** para cubrirlos y los **Prompts débiles o duplicados**.
2. Pulsa **Continuar → Priorizar prompts**.

### 4. Ranking y activación
1. La lista sale ordenada de más a menos prioritario. Cada uno indica el riesgo de que tu marca no aparezca: **Riesgo alto**, **Riesgo medio** o **Riesgo bajo**.
2. Marca los que quieras monitorizar y pulsa **Activar n prompts**.
3. Verás «¡Prompts activados correctamente!». Se lanzarán en la próxima ejecución diaria y aparecerán en [Prompts](../03-prompts/prompts.md).

**Errores frecuentes:**
- **«El pipeline encontró un error. Por favor, inténtalo de nuevo.»** Fallo puntual de la IA. Vuelve a pulsar el botón.
- **«Prompts activados. Se omitieron n que mencionaban otras marcas…»** En este workspace no se monitorizan preguntas que nombren a otras marcas; esas se descartan.
- **«No se encontraron candidatos seleccionados»** No marcaste ninguno antes de continuar.

## Guion del vídeo
Vídeo: `/guia/04-geo-research.mp4` · ~1 min · demo: workspace Ocaso. Solo se recorre el paso 1 y se explican los pasos 2–4 sobre el indicador; no se pulsa «Generar» (no se llama a la IA ni se guarda nada).

### Escena 1 — El contexto
**Voz:** «GEO Research crea preguntas para tu marca con ayuda de la IA. El primer paso ya viene relleno con la ficha de tu marca y tus competidores; revísalo.»
**Pantalla:** menú → GEO Research → resaltar «Contexto pre-rellenado» → bajar por los campos.

### Escena 2 — Generar candidatos
**Voz:** «Elige cuántas preguntas quieres y pulsa Generar prompts candidatos. La IA tarda uno o dos minutos.»
**Pantalla:** bajar al deslizador «Número de prompts a generar» → ponerlo en 15 → resaltar «Generar prompts candidatos» sin pulsarlo.

### Escena 3 — Elegir candidatos
**Voz:** «En el paso Candidatos verás una tarjeta por pregunta, con su etapa de compra y su prioridad. Marca las que te interesen.»
**Pantalla:** subir arriba → resaltar el paso 2 «Candidatos» del indicador.

### Escena 4 — Cobertura
**Voz:** «En Cobertura, la auditoría te dice qué temas quedan sin cubrir y qué preguntas sobran por débiles o repetidas.»
**Pantalla:** resaltar el paso 3 «Cobertura».

### Escena 5 — Activar
**Voz:** «Por último, en Priorizar las preguntas salen ordenadas por prioridad. Marca las que quieras y pulsa Activar: se monitorizarán desde mañana.»
**Pantalla:** resaltar el paso 4 «Priorizar».
