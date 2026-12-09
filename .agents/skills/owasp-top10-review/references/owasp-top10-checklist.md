# Lista de verificación OWASP Top 10 (2021) para revisión de código

Usa esta referencia durante el paso 2 de la revisión para inspeccionar el
código de forma sistemática, centrándote en las categorías aplicables a la
arquitectura del proyecto.

## A01:2021 – Broken Access Control (Pérdida de control de acceso)
- Ausencia de comprobaciones de autenticación o autorización en rutas o
  endpoints (p. ej., manejadores `GET`, `POST`, `PUT`, `DELETE` sin control de
  usuario o rol).
- Referencias directas a objetos inseguras (IDOR): consultar o modificar
  registros mediante un `:id` enviado por el cliente sin verificar pertenencia.
- Configuración CORS demasiado permisiva (`cors()` con comodín `*` cuando hay
  credenciales o endpoints sensibles).
- Path traversal en endpoints de descarga o subida de archivos (`path.join`/`fs`
  con entradas sin sanitizar).

## A02:2021 – Cryptographic Failures (Fallos criptográficos)
- Secretos, claves de API, secretos JWT o credenciales de base de datos
  hardcodeados en el código fuente o en archivos `.env` subidos al repositorio.
- Contraseñas almacenadas en texto plano o con hashes débiles (MD5, SHA-1,
  SHA-256 sin sal) en lugar de `bcrypt`, `scrypt` o `argon2`.
- Datos sensibles transmitidos por HTTP sin cifrar o expuestos en el
  almacenamiento del navegador (`localStorage`/`sessionStorage`) o en logs.

## A03:2021 – Injection (Inyección: SQLi, XSS, comandos)
- **XSS en DOM / almacenado / reflejado (Frontend)**:
  - Interpolación sin escapar en `innerHTML`, `outerHTML`, `insertAdjacentHTML`
    o `document.write()`.
  - Funciones de escape incompletas (p. ej., escapar `<` y `>` pero no comillas
    `"` ni `'` al usarlas dentro de atributos HTML).
  - URLs inseguras en `href` / `src` (p. ej., esquemas `javascript:`) o uso de
    `eval()` / `new Function()`.
  - **Solución**: Usar `document.createElement()` + `.textContent` / `.dataset`,
    o un sanitizador contrastado cuando sea imprescindible renderizar HTML.
- **Inyección SQL (Backend)**:
  - Concatenación de cadenas o template literals en consultas SQL en lugar de
    consultas parametrizadas o query builders seguros.
- **Inyección de comandos / rutas / plantillas**:
  - Pasar entradas del usuario a `child_process.exec`, `eval` o plantillas sin
    escapar.

## A04:2021 – Insecure Design (Diseño inseguro)
- Ausencia de limitación de peticiones (rate limiting) en endpoints sensibles o
  costosos.
- Falta de reglas de negocio o límites de tipo y longitud en el servidor
  (confiar únicamente en atributos HTML del cliente como `required` o
  `maxlength`).

## A05:2021 – Security Misconfiguration (Configuración de seguridad incorrecta)
- Falta de cabeceras HTTP de seguridad (`Content-Security-Policy`,
  `X-Content-Type-Options`, `X-Frame-Options` / `frame-ancestors`,
  `Referrer-Policy`) — por ejemplo, Express sin `helmet` ni `<meta>` CSP.
- Respuestas de error detalladas que exponen trazas de pila (stack traces),
  errores SQL o rutas internas al cliente.
- Modos de depuración activos o credenciales por defecto en entornos de
  producción.

## A06:2021 – Vulnerable and Outdated Components (Componentes vulnerables y desactualizados)
- Dependencias desactualizadas o con vulnerabilidades conocidas en
  `package.json` o lockfiles.
- Scripts de terceros cargados desde CDN sin fijar versión ni Subresource
  Integrity (`integrity="..."` y `crossorigin="anonymous"`).

## A07:2021 – Identification and Authentication Failures (Fallos de identificación y autenticación)
- Políticas de contraseñas débiles, ausencia de protección frente a fuerza bruta
  o cookies de sesión inseguras (sin `HttpOnly`, `Secure` o `SameSite`).
- Tokens predecibles o sin expiración ni validación adecuada.

## A08:2021 – Software and Data Integrity Failures (Fallos en la integridad de software y datos)
- Deserialización de JSON o datos no confiables sin validación de esquema ni
  protección frente a *prototype pollution* (`__proto__`, `constructor`,
  `prototype`).
- Carga de scripts o recursos externos sin verificación de integridad.

## A09:2021 – Security Logging and Monitoring Failures (Fallos en el registro y monitoreo de seguridad)
- Errores silenciados (bloques `catch` que ignoran fallos) o ausencia de logs
  de auditoría para acciones relevantes de seguridad (fallos de autenticación,
  denegaciones de acceso, borrado de datos).
- Registro de datos sensibles (contraseñas, tokens, datos personales) en texto
  plano en los logs.

## A10:2021 – Server-Side Request Forgery (SSRF)
- Peticiones HTTP (`fetch`, `axios`, etc.) desde el servidor usando URLs
  aportadas por el usuario sin validar, permitiendo acceder a servicios internos
  o metadatos en la nube.
