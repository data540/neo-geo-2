---
id: company-bio
titulo: Company Bio
seccion: company-bio
video: /guia/01-company-bio.mp4
duracion: ~1,5 min
actualizado: 2026-12-11
---

# Company Bio

## Para qué sirve
Es la ficha de tu marca: qué vende, a quién, cómo gana dinero y qué la diferencia. Mentio la usa como contexto para crear prompts en [GEO Research](../04-geo-research/geo-research.md) y para las [Recomendaciones](../05-recomendaciones/recomendaciones.md). Cuanto más precisa, mejores serán las preguntas que se monitorizan.

## Qué ves en pantalla
- Cabecera con el nombre y la web de la marca, y los botones **View Dashboard**, **See AI mentions**, **Edit** y **Generate from URL**.
- Cuatro tarjetas: **Confidence** (confianza del análisis: low, medium o high), **Analyzed** (fecha del análisis), **Products** y **Key Features** (cuántos hay).
- Bloques: **Business Overview** (con **Value Proposition**), **Target Audience**, **Products & Services**, **Business Model & Revenue** (**Pricing Strategy** y **Revenue Streams**), **Technology & Partnerships**, **User Experience & Content**, **Social Proof**, **Key Features** y **Analysis Info** (con **Pages Analyzed**, las páginas de la web que se leyeron).

## Tarea: generar la ficha desde la web (Generate from URL)
**Cuándo usarlo:** la ficha está vacía o la web de la marca ha cambiado mucho. Necesitas rol owner o admin.

1. Pulsa **Generate from URL**.
2. Espera unos segundos: Mentio lee la web del workspace y varias páginas internas, y la IA redacta la ficha.
3. Al terminar verás «Company Bio generada y guardada». Revisa **Confidence**: si es **low**, la web dio poca información y conviene corregir la ficha a mano.

**Errores frecuentes:**
- **«No hay dominio configurado en este workspace»** El workspace no tiene web. Pide a quien lo administra que la añada.
- **«No se pudo extraer contenido suficiente desde la URL»** o **«El contenido extraido es demasiado escaso»** La web no se deja leer (por ejemplo, porque bloquea visitas desde fuera de España o necesita JavaScript). Rellena la ficha a mano con **Edit**.
- **La ficha generada es genérica o no se parece a la marca** Pasa lo mismo: la web no se pudo leer bien. No la uses tal cual; corrígela con **Edit**.

## Tarea: corregir la ficha a mano (Edit)
**Cuándo usarlo:** quieres añadir un producto, matizar la propuesta de valor o corregir algo que la IA entendió mal.

1. Pulsa **Edit**. Los bloques pasan a ser editables.
2. Cambia el texto. En las listas (productos, características, partners…) escribe un elemento por línea.
3. Pulsa **Save**. Verás «Company Bio guardada».
4. Para salir sin guardar, pulsa **Cancel edit**.

## Tarea: ver los datos de la marca
- **View Dashboard** te lleva al [Dashboard](../02-dashboard/dashboard.md).
- **See AI mentions** te lleva a [Prompts](../03-prompts/prompts.md), donde ves pregunta a pregunta si la IA menciona tu marca.

## Guion del vídeo
Vídeo: `/guia/01-company-bio.mp4` · 1,5 min · demo: workspace Bwin (sin pulsar Generate from URL ni Save).

### Escena 1 — Qué es la Company Bio
**Voz:** «La Company Bio es la ficha de tu marca: qué vende, a quién y qué la diferencia. Mentio la usa para crear y priorizar las preguntas que monitoriza.»
**Pantalla:** menú → Company Bio → resaltar la cabecera con el nombre y la web.

### Escena 2 — Las tarjetas
**Voz:** «Arriba ves la confianza del análisis, cuándo se hizo y cuántos productos y características se detectaron.»
**Pantalla:** resaltar Confidence → Analyzed → Products → Key Features.

### Escena 3 — Los bloques
**Voz:** «Debajo están la propuesta de valor, el público, los productos, el modelo de negocio y las páginas de la web que se analizaron.»
**Pantalla:** resaltar Business Overview → bajar a Products & Services → Business Model & Revenue → Analysis Info.

### Escena 4 — Generar desde la web
**Voz:** «Con Generate from URL, la IA lee la web de la marca y rellena la ficha. Si la confianza sale baja, revísala a mano.»
**Pantalla:** subir arriba → resaltar «Generate from URL» sin pulsarlo.

### Escena 5 — Editar
**Voz:** «Para corregir algo, pulsa Edit, cambia el texto y guarda con Save. En las listas, un elemento por línea.»
**Pantalla:** clic en «Edit» → resaltar un bloque editable → resaltar «Save» → clic en «Cancel edit».
