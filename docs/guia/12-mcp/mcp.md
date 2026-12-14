---
id: mcp
titulo: MCP
seccion: mcp
actualizado: 2026-12-11
---

# MCP

## Para qué sirve
Conectar este workspace a Claude o ChatGPT para preguntarles por tus datos en lenguaje natural («¿cómo ha ido mi visibilidad este mes frente a mis competidores?»). La conexión es de solo lectura. La ven los roles owner y admin.

## Qué ves en pantalla
- **Servidor MCP**: la **URL del servidor**.
- **Generar API key**, con un campo para el nombre de la key y el botón **Generar**.
- **Ejemplo para Claude Code** e **Instrucciones para pegar en un LLM**, con botones **Copiar**.
- La lista de keys (**Activa** o **Revocada**) y de conexiones OAuth, cada una con **Revocar**.

## Tarea: conectar Claude o ChatGPT
1. En **Generar API key**, pon un nombre que identifique dónde la usarás (por ejemplo «Claude Desktop de Ana») y pulsa **Generar**.
2. **Copia la key en ese momento**: solo se muestra una vez. Verás «API key creada».
3. Copia la **URL del servidor** y, si usas Claude Code, el **Ejemplo para Claude Code**. Para otros clientes, sigue las **Instrucciones para pegar en un LLM**.
4. En tu cliente de IA, añade un servidor MCP con esa URL y esa key.

## Tarea: quitar un acceso (Revocar)
Pulsa **Revocar** en la key o en la conexión OAuth. Deja de funcionar al momento. Verás «Key revocada» o «Conexión revocada».

**Errores frecuentes:**
- **Perdiste la key** No se puede recuperar. Revócala y genera otra.
