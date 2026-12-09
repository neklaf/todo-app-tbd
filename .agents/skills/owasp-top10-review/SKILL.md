---
name: owasp-top10-review
description: >-
  Realiza una revisión defensiva de seguridad sobre código fuente según las
  categorías del OWASP Top 10. Úsala cuando el usuario pida auditar, revisar o
  comprobar código frontend, backend o full-stack en busca de vulnerabilidades
  de seguridad, riesgos del OWASP Top 10 o patrones de codificación inseguros.
---

# Revisión de Seguridad OWASP Top 10

Realiza una auditoría de seguridad defensiva y estructurada sobre el código
objetivo tomando como referencia las categorías del **OWASP Top 10 (2021)**,
centrándote en hallazgos verificables en los archivos reales y en remediaciones
accionables.

## Flujo de auditoría

1. **Mapear la superficie de ataque**:
   - Identifica la pila tecnológica, puntos de entrada, rutas, controladores,
     capa de acceso a datos, lógica de renderizado en cliente y archivos de
     configuración o middlewares.
   - Determina si el alcance de la revisión es solo frontend, solo backend o
     full-stack.

2. **Inspeccionar según la lista de verificación OWASP Top 10**:
   - Revisa las categorías aplicables en la
     [Lista de verificación OWASP Top 10](./references/owasp-top10-checklist.md).
   - Traza las entradas no confiables desde su origen (parámetros/cuerpo/cabeceras
     HTTP, entradas de URL/DOM, valores almacenados en base de datos) hasta su
     sumidero (`innerHTML` en DOM, consultas SQL/ORM, sistema de archivos,
     redirecciones, ejecución de comandos o respuestas de error).
   - Comprueba la configuración de seguridad (CORS, cabeceras HTTP de seguridad
     / CSP, manejo de errores y manifiestos de dependencias).

3. **Verificar los hallazgos antes de reportar**:
   - Confirma cada posible problema leyendo el código circundante exacto y
     comprobando si ya existe validación, escape, parametrización o middleware
     que lo mitigue.
   - No reportes problemas hipotéticos sin citar rutas de archivo y rangos de
     líneas exactos.

4. **Entregar un informe defensivo estructurado**:
   - Agrupa los hallazgos por severidad (**Crítica / Alta / Media / Baja /
     Informativa**) y asocia cada uno a su categoría OWASP Top 10 (por ejemplo,
     `A03:2021 - Injection`).
   - Para cada hallazgo, incluye:
     - **Ubicación**: enlace clicable al archivo y rango de líneas.
     - **Problema**: qué hace el código actualmente y por qué supone un riesgo.
     - **Remediación**: solución defensiva concreta (p. ej., `textContent`,
       consultas parametrizadas, cabeceras CSP, validación de entradas).
   - Mantén las recomendaciones en un plano estrictamente defensivo; no generes
     payloads funcionales ni scripts de explotación.
