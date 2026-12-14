---
id: prompts
titulo: Prompts
seccion: prompts
orden: 1
video: /guia/03-prompts.mp4
duracion: ~2,5 min
actualizado: 2026-12-11
---

# Prompts

## Para qué sirve
Aquí están las preguntas que Mentio lanza cada día a los motores de IA y lo que respondió cada uno: si te mencionó, en qué posición, con qué tono y a qué competidores nombró. Es la vista de detalle del [Dashboard](../02-dashboard/dashboard.md).

## Qué ves en pantalla
- Título **Prompts** con el número de prompts activos, y los botones **Subida masiva** y **Añadir prompt**.
- En algunas marcas, el selector **Producto** para ver solo los prompts de una línea de negocio (**Todos los prompts** muestra todos).
- Tarjetas de los últimos 7 días completos: **Menciones de marca**, **Posición media**, **Consistencia de marca** y **Cobertura de LLMs**.
- **Leyenda de visibilidad**: el color de cada fila. **Top visibility** = mencionada en 1ª posición; **Mencionada** = mencionada, pero no la primera; **Solo competidores** = salen competidores y tú no; **Sin datos** = ninguna marca mencionada.
- Buscador **Buscar prompt…** y tabla con **Prompt**, **Estado**, **País**, **Posición**, **SOV**, **Sentiment**, **Brand Consistency**, **Etiquetas** y **Activo**. Pulsa una cabecera para ordenar. Abajo, **Mostrar más**.
- Al seleccionar filas aparecen **Ejecutar seleccionados** y **Eliminar seleccionados**.

## Tarea: ver qué respondió la IA a un prompt
**Cuándo usarlo:** quieres saber por qué no apareces en una pregunta o qué competidores salen.

1. Busca el prompt con **Buscar prompt…** o ordena por **Posición**.
2. Haz clic en la fila para desplegar el detalle: **Competitors** (marcas nombradas en la última ejecución), **Sources** (webs citadas) y **Respuestas** (el texto completo de cada motor).
3. Fíjate en el color: las filas **Solo competidores** son las preguntas donde más tienes que ganar.

## Tarea: añadir un prompt (Añadir prompt)
**Cuándo usarlo:** quieres monitorizar una pregunta concreta. Para crear muchas de golpe a partir de tu marca, usa [GEO Research](../04-geo-research/geo-research.md). Necesitas rol owner o admin.

1. Pulsa **Añadir prompt**.
2. En **Pregunta conversacional**, escribe la pregunta como la haría un usuario real a una IA, sin nombrar tu marca. Por ejemplo: «¿Qué casa de apuestas tiene mejores cuotas para LaLiga?».
3. Elige el **País de referencia**.
4. Pulsa **Añadir prompt**. Verás «Prompt añadido correctamente». Se lanzará en la ejecución de mañana.

**Errores frecuentes:**
- **«No puedes crear prompts que mencionen «…». Este workspace solo permite monitorizar tu propia marca.»** En este workspace no se pueden crear preguntas que nombren a otras marcas. Reformula la pregunta sin la marca.

## Tarea: importar muchos prompts (Subida masiva)
1. Pulsa **Subida masiva**. Se abre **Importar prompts**.
2. Sube un **Archivo** (CSV, Excel o TXT, una pregunta por fila) o pega las preguntas en **Texto plano, una linea por prompt**. Puedes combinar ambos.
3. Elige el **Pais**.
4. Marca **Importar y ejecutar automáticamente** solo si quieres lanzarlos ya, sin esperar a mañana (tiene coste).
5. Pulsa **Importar prompts**.

**Errores frecuentes:**
- **«Formato no soportado. Usa CSV, Excel o TXT.»** Guarda el archivo en uno de esos formatos.
- **«No se detectaron prompts para importar»** El archivo o el texto está vacío, o las preguntas no están una por línea.
- **«Todos los prompts mencionaban otras marcas…»** Ver el error de la tarea anterior.

## Tarea: pausar o activar un prompt
**Cuándo usarlo:** una pregunta deja de interesar, pero quieres conservar su histórico. Necesitas rol owner o admin.

1. En la columna **Activo**, pulsa el interruptor de la fila (**Pausar prompt** / **Activar prompt**).
2. Un prompt pausado no se lanza en las siguientes ejecuciones; su histórico se conserva.

## Tarea: lanzar prompts ahora
**Cuándo usarlo:** acabas de añadir o cambiar prompts y no quieres esperar a la ejecución automática de mañana. Tiene coste. Necesitas rol owner o admin.

- Uno: pulsa **Ejecutar prompt** (el botón de reproducir) en su fila. Verás «Prompt en cola de ejecución».
- Varios: selecciónalos con las casillas y pulsa **Ejecutar seleccionados (n)**.

La columna **Estado** pasa por **En cola**, **Ejecutando** y **Completado** (o **Fallido**).

**Errores frecuentes:**
- **«Límite diario de ejecuciones alcanzado. Inténtalo mañana.»** Ya se ha lanzado hoy el máximo de ejecuciones del workspace.
- **«No hay LLMs habilitados en este workspace»** Ningún motor está activo. Ver [Settings](../10-settings/settings.md).

## Tarea: eliminar prompts
**Atención:** se borran también todos sus resultados. Si solo quieres dejar de lanzarlo, mejor [páusalo](#tarea-pausar-o-activar-un-prompt).

1. Uno: pulsa **Eliminar prompt** (la papelera) en su fila y confirma en **¿Eliminar este prompt?**.
2. Varios: selecciónalos y pulsa **Eliminar seleccionados (n)**.

## Tarea: etiquetar prompts
En la columna **Etiquetas**, añade una etiqueta existente o quítala. Para crear etiquetas, ver [Etiquetas](etiquetas.md).

## Guion del vídeo
Vídeo: `/guia/03-prompts.mp4` · 2,5 min · demo: workspace Bwin (sin guardar ni ejecutar nada).

### Escena 1 — La lista de prompts
**Voz:** «En Prompts están las preguntas que lanzamos cada día a las IA. Arriba tienes las cifras de la última semana completa.»
**Pantalla:** menú → Prompts → resaltar el título con los prompts activos → resaltar las tarjetas.

### Escena 2 — Los colores
**Voz:** «El color de cada fila te dice qué pasó: verde intenso si saliste el primero, verde claro si saliste, y naranja si solo salieron tus competidores.»
**Pantalla:** resaltar la Leyenda de visibilidad → resaltar dos filas de colores distintos.

### Escena 3 — Qué respondió la IA
**Voz:** «Haz clic en una pregunta para ver los competidores que se nombraron y la respuesta completa de cada motor.»
**Pantalla:** buscar «LaLiga» → clic en la fila → resaltar Competitors → Respuestas.

### Escena 4 — Añadir un prompt
**Voz:** «Para añadir una pregunta, pulsa Añadir prompt y escríbela como la haría un usuario real, sin nombrar tu marca.»
**Pantalla:** clic en «Añadir prompt» → escribir una pregunta de ejemplo → resaltar País de referencia → Cancelar.

### Escena 5 — Subida masiva
**Voz:** «Si tienes muchas, usa Subida masiva: sube un Excel o pega una pregunta por línea.»
**Pantalla:** clic en «Subida masiva» → resaltar Archivo y el cuadro de texto → Cancelar.

### Escena 6 — Pausar
**Voz:** «Y si una pregunta ya no te interesa, páusala con el interruptor. Deja de lanzarse, pero conservas su histórico.»
**Pantalla:** resaltar el interruptor de la columna Activo sin pulsarlo.
