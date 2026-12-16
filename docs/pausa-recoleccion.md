# Pausa temporal de la recogida de datos

La recogida queda pausada por defecto. Los dashboards, exportaciones e histórico continúan disponibles. No se eliminan ejecuciones, prompts, datos ni credenciales.

- El cron de Supabase conserva su horario, pero tras autenticarse sale antes de leer la cola con `skipped: collection_paused`. Los jobs de los flujos de medición, GEO Research y refresco externo de Google/SerpApi no recogen datos durante la pausa.
- Las ejecuciones manuales no pueden iniciar una recogida. También se bloquean las llamadas de inferencia/embeddings a OpenRouter y los fetches externos de captura de perfil y SERP a nivel de cliente, como segunda barrera. Las consultas de metadatos de modelos y el cálculo de métricas a partir de datos guardados no se deshabilitan.
- No activar ni rellenar huecos automáticamente. Para reanudar, con autorización, establecer `MENTIO_COLLECTION_ENABLED=true` en la configuración privada del entorno correspondiente y volver a desplegar. Confirmar la primera tanda programada en los logs y comprobar cobertura por workspace/modelo. Una medición nueva no sustituye un corte histórico.

No supone un cambio de facturación en OpenRouter ni cancela posibles llamadas externas a Mentio ya en curso antes del despliegue.
