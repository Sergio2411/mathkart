---
name: odd
description: Metodología ODD (Organic Driven Development) para desarrollo asistido por IA en MathKart. Establece las reglas de exploración antes de modificar (read-by-default), cero burocracia SDD (anti-waterfall), iteración modular orgánica, optimización de tokens y verificación de cambios quirúrgicos.
---

# ODD — Organic Driven Development (Gentleman Programming)

Metodología de desarrollo orientada a agentes de código e inteligencia artificial, diseñada por Alan Buscaglia (**Gentleman Programming**). Su objetivo es garantizar un crecimiento estructurado, limpio y controlado del código base, erradicando el desperdicio de tokens y las alucinaciones provocadas por especificaciones burocráticas sobrediseñadas.

---

## 1. Principios Fundamentales

### 🚫 Cero Burocracia SDD (Anti-Waterfall)
- **No a los documentos monolíticos previos:** No generar planes rígidos de 50 páginas ni arquitecturas teóricas masivas antes de tocar el código real.
- **Sin "One-Shots" ciegos:** Las soluciones complejas no se construyen en un único prompt gigante; crecen de manera iterativa y comprobable.

### 🔍 Read-by-Default (Exploración Previa Obligatoria)
- **Consulta del Grafo primero:** Si existe `graphify-out/graph.json`, ejecutar siempre `python -m graphify query "<concepto>"` para ubicar de inmediato las dependencias, llamadas y componentes involucrados sin especular.
- **Inspección antes de acción:** Todo ciclo de trabajo inicia en modo **solo lectura**. Se exploran archivos relevantes, tipos y dependencias para disipar la incertidumbre real antes de proponer o aplicar cambios.
- **Cero suposiciones:** No inventar nombres de funciones, colecciones de Firestore o props que no existan en el repositorio.

### 🌱 Crecimiento Orgánico y Modular
- El código se expande de manera natural a partir de lo que ya funciona.
- Cada modificación debe ser atómica, comprensible y evaluable mediante un `git diff` limpio.

### ⚡ Clasificación de Tareas
- **Tareas Pequeñas (Bajo riesgo, alcance acotado):** Se resuelven directamente inline, con cambios mínimos y verificación inmediata.
- **Features Sustanciales (Multi-componente, alto impacto):** Se gestionan con un documento de feature ligero y reanudable que mantiene el contexto esencial sin quemar cuotas innecesarias.

### 🎯 Optimización de Tokens y Contexto
- Mantener el contexto limpio.
- No volcar archivos completos si solo se necesita una sección.
- Evitar bucles de ejecución o comandos innecesarios en la terminal.

---

## 2. Flujo de Trabajo en MathKart

Cuando el usuario solicite una tarea bajo la metodología ODD:

1. **Fase 1: Exploración (Read-Only)**
   - Leer los archivos involucrados (por ejemplo, `HostLobbyView.jsx`, `ClientDictado.jsx`, hooks, reglas).
   - Identificar puntos de integración, contratos de datos y posibles efectos colaterales.

2. **Fase 2: Propuesta Concisa**
   - Presentar un resumen breve y enfocado del cambio exacto a realizar (sin planes interminables).
   - Si hay dudas de diseño o UX, validar con el usuario.

3. **Fase 3: Implementación Quirúrgica**
   - Aplicar el cambio usando herramientas de edición precisas (`replace_file_content` o `multi_replace_file_content`).
   - Respetar la arquitectura existente (`src/features/*` y `src/shared/*`).

4. **Fase 4: Verificación**
   - Comprobar que no se rompa la compilación (`npm run build`).
   - Revisar que la consola y los linters permanezcan libres de errores críticos.
