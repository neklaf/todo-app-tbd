---
trigger: always_on
description: Reglas de flujo de trabajo para aplicar Trunk-Based Development (TBD) en este proyecto.
---

# Reglas de Trunk-Based Development (TBD)

Este proyecto sigue **Trunk-Based Development (TBD)**. Al proponer cambios, commits, ramas o flujos de trabajo en Git, debes cumplir siempre las siguientes reglas:

## 1. Rama principal única (`main`)
- La rama `main` es el único *trunk* y debe mantenerse **siempre estable, funcional y lista para desplegar**.
- No crear ni proponer ramas permanentes paralelas (como `develop`, `staging` o `release/*` de larga vida).

## 2. Integración frecuente y ramas de corta duración
- Trabaja preferiblemente con **cambios pequeños e incrementales** directamente sobre `main` o mediante ramas muy cortas (*short-lived feature branches*) enfocadas en una única tarea.
- Si se crea una rama, debe fusionarse de vuelta a `main` lo antes posible (idealmente en el mismo día o en menos de 7 días) y eliminarse tras el merge.
- Mantén cualquier rama corta sincronizada con `main` con frecuencia (por ejemplo, usando `git pull --rebase origin main`) para evitar conflictos grandes.

## 3. Commits pequeños y atómicos
- Cada commit debe representar un cambio lógico completo, pequeño y fácil de revisar o revertir.
- No mezcles refactorizaciones grandes, formateo masivo o tareas no relacionadas en un mismo commit.
- Usa mensajes de commit claros y descriptivos en imperativo.

## 4. El trunk nunca se rompe (verificación obligatoria)
- Antes de integrar cambios en `main` (o recomendar un `git commit` / `git push` / `git merge`), verifica que la suite de pruebas pasa ejecutando:
  ```bash
  npm test
  ```
- Si algún test falla o el servidor no arranca correctamente, no integres el cambio en `main` hasta corregirlo.

## 5. Funcionalidades grandes en incrementos seguros
- Si una funcionalidad no cabe en un cambio pequeño, divídela en pasos incrementales que no rompan la aplicación existente.
- Cuando sea necesario ocultar trabajo aún incompleto en `main`, utiliza **feature flags** (por ejemplo, variables de entorno o configuración) o el patrón **Branch by Abstraction** en lugar de mantener ramas abiertas durante días.
