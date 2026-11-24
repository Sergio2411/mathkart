---
name: crear-examenes
description: >-
  Usar esta habilidad cuando el usuario quiera crear exámenes/quizzes a partir de un documento
  (PDF, libro de texto, etc.) y subirlos directamente a Firebase Firestore para la app MathKart.
  El flujo incluye: analizar el contenido del documento página por página, generar preguntas
  (teóricas o ejercicios simples), agruparlas en exámenes de exactamente 10 preguntas según
  los rangos de páginas indicados, y subirlas a la base de datos indicando la página de origen.
---

# Crear Exámenes desde Documentos

Habilidad para generar exámenes de opción múltiple a partir de documentos y subirlos
a Firebase Firestore para la app MathKart. Se crea **un examen por cada rango de páginas**.
Cada examen contiene **exactamente 10 preguntas** (teóricas o ejercicios simples), indicando la página de origen en cada pregunta.

## Contexto

- **App**: MathKart (React + Vite + Firebase)
- **Base de datos**: Firestore, colección `quizzes`
- **Hosting**: https://quizzpreparatoriaciencias.web.app
- **Proyecto Firebase**: `mathkart-19e4a`

## Flujo de trabajo

### 1. Recibir instrucciones del usuario

El usuario indicará:
- **Documentos fuente**: Uno o más PDFs de los cuales extraer contenido.
- **Rangos de páginas por PDF**: Cada línea indica qué PDF y sus rangos (ver notación abajo).
- **Curso y nivel**: El curso y nivel del examen.
- **Restricciones**: Las preguntas deben ser autónomas (no requerir ver figuras del documento).

#### Notación multi-PDF con rangos de páginas

El usuario puede trabajar con **uno o varios PDFs a la vez**. Cada PDF se identifica por el
número con el que **empieza su nombre de archivo**.

**Formato de entrada:**

```
<número_pdf>: <rangos de páginas separados por espacios>
```

- El **número antes de los dos puntos** identifica el PDF (el archivo cuyo nombre empieza con ese número).
- Los **números después de los dos puntos** definen los rangos de páginas de ese PDF.
- Cada número define el **final de un rango**, y el primer rango **siempre empieza en la página 1**.
- **N números** = **N exámenes** para ese PDF.

**Ejemplo con un solo PDF:**

```
1: 10 25
```

Del PDF que empieza con "1" se crean 2 exámenes:
- Examen 1 → Págs. 1–10
- Examen 2 → Págs. 11–25

**Ejemplo con múltiples PDFs:**

```
1: 10 25
2: 11 15 30
3: 8 20
```

Se interpreta así:

| PDF | Entrada | Exámenes generados |
|-----|---------|--------------------|
| PDF que empieza con "1" | `10 25` | Examen 1: Págs. 1–10, Examen 2: Págs. 11–25 |
| PDF que empieza con "2" | `11 15 30` | Examen 1: Págs. 1–11, Examen 2: Págs. 12–15, Examen 3: Págs. 16–30 |
| PDF que empieza con "3" | `8 20` | Examen 1: Págs. 1–8, Examen 2: Págs. 9–20 |

**Regla de interpretación de rangos (aplica a cada PDF independientemente):**
- El primer rango va de la **página 1** hasta el **primer número**.
- Cada rango siguiente empieza en la **página siguiente al número anterior**.

**Más ejemplos de rangos:**

| Rangos | Examen 1 | Examen 2 | Examen 3 | Examen 4 |
|--------|----------|----------|----------|----------|
| `10 25` | Págs. 1–10 | Págs. 11–25 | — | — |
| `5 15 30` | Págs. 1–5 | Págs. 6–15 | Págs. 16–30 | — |
| `8 16 24 35` | Págs. 1–8 | Págs. 9–16 | Págs. 17–24 | Págs. 25–35 |
| `12` | Págs. 1–12 | — | — | — |

Los exámenes se nombran automáticamente como **Examen 1, Examen 2, Examen 3**, etc.
El título de cada examen debe ser descriptivo e incluir el **nombre del PDF**, el tema y el rango de páginas.
Si se solicitan exámenes adicionales, paralelos o de repaso para un **mismo rango de páginas**, nombrarlos incrementando el número de examen (ej: `Examen 2 (Págs. 1–4)`) o especificando la variante (ej: `Examen 1 - Variante B (Págs. 1–4)`).

> **IMPORTANTE**: Cada PDF se procesa de forma independiente. Los exámenes de cada PDF
> son separados y cada uno tiene sus propias preguntas basadas en su contenido.

### 2. Analizar el documento página por página

Antes de generar preguntas, **leer y analizar cada página del documento** dentro del rango
correspondiente. Para cada página, identificar qué tipo de contenido tiene.

#### Herramientas recomendadas para inspección de PDFs

- **Documentos de texto estándar**: Extraer texto respetando el diseño:
  ```bash
  pdftotext -f <inicio> -l <fin> -layout "<archivo.pdf>" -
  ```
- **Pizarras digitales, diapositivas o tablas/diagramas**: Las pizarras virtuales exportadas a PDF suelen perder la alineación de tablas o el orden de lectura en texto plano. Se recomienda renderizar las páginas a imágenes PNG para analizarlas visualmente:
  ```bash
  pdftoppm -png -r 150 -f <inicio> -l <fin> "<archivo.pdf>" /tmp/page
  ```
  Inspeccionar las imágenes generadas con la herramienta de lectura de archivos y eliminarlas al concluir (`rm -f /tmp/page*.png`).

> **IMPORTANTE: Páginas a omitir**
>
> NO crear preguntas para páginas vacías, con solo un título, o con solo bordes decorativos.
> Para el resto de páginas, se pueden crear preguntas tanto de **teoría** como de **ejercicios simples**.

| Contenido de la página | Acción |
|------------------------|--------|
| **Solo un título sin contenido real** | ⛔ **OMITIR** — No crear pregunta |
| **Solo marco/borde decorativo** | ⛔ **OMITIR** — No crear pregunta |
| **Teoría (definiciones, propiedades, fórmulas, clasificaciones)** | ✅ Crear preguntas teóricas |
| **Ejercicios o ejemplos resueltos** | ✅ Crear ejercicios simples basados en el contenido |
| **Teoría + Ejemplos** | ✅ Crear preguntas teóricas y/o ejercicios simples |
| **Título del tema + texto explicativo** | ✅ Preguntas teóricas: ¿De qué trata el tema? ¿Cuál es el objetivo? |
| **Definición** (ej: "Un triángulo es...") | ✅ Preguntas de definición: ¿Qué es un triángulo? |
| **Propiedad o teorema** | ✅ Preguntas teóricas sobre la propiedad o teorema |
| **Fórmula** | ✅ Preguntas sobre la fórmula y/o ejercicios de aplicación directa |
| **Figura o diagrama con explicación** | ✅ Preguntas sobre lo que la figura ilustra (SIN referenciar la figura) |
| **Clasificación o tipos** | ✅ Preguntas sobre los tipos o categorías presentadas |
| **Tabla de datos teóricos** | ✅ Preguntas sobre los datos o relaciones mostradas |

### 3. Generar las preguntas (teóricas y ejercicios simples)

**Regla fundamental: Cada examen debe contener EXACTAMENTE 10 preguntas.** Las preguntas pueden ser teóricas o ejercicios simples (cálculos directos que se resuelven mentalmente o con pocos pasos).

Se distribuyen las 10 preguntas cubriendo el rango de páginas del examen de la forma más uniforme posible.
**En cada pregunta se debe indicar obligatoriamente de qué página proviene** al inicio del texto.

Cada pregunta debe seguir esta estructura:

```json
{
  "id": 1,
  "text": "Texto de la pregunta",
  "options": ["Opción A", "Opción B", "Opción C", "Opción D"],
  "correctAnswer": 0
}
```

**Reglas para las preguntas:**
- **Exactamente 10 preguntas por examen**: Ni más, ni menos.
- **Tipos de preguntas permitidos**: Preguntas teóricas (definiciones, propiedades, teoremas, clasificaciones) y ejercicios simples (cálculos directos, aplicación de fórmulas, resolver operaciones básicas).
- **Ejercicios simples**: Son problemas cortos que pueden resolverse mentalmente o con pocos pasos. NO incluir problemas largos o que requieran múltiples pasos complejos.
- **Distribución equilibrada**: Distribuir las 10 preguntas a lo largo de todo el rango de páginas, cubriendo la mayor cantidad de contenido posible.
- **Indicar la página**: El texto de la pregunta DEBE indicar de qué página se extrajo (ej: "(Pág. 3) ¿Qué es un triángulo?").
- Deben poder responderse **SIN ver el documento original**.
- No usar "según la figura de la página X" ni referencias visuales.
- Nivel adecuado al curso (deducirlo del contenido).
- `correctAnswer` es el índice (0–3) de la opción correcta.
- **Equilibrio de alternativas (A, B, C, D)**: Distribuir las respuestas correctas de forma balanceada a lo largo del examen (aproximadamente 2 a 3 respuestas por cada índice: 0, 1, 2 y 3) para evitar patrones predecibles o acumulación en una misma opción.
- Pueden usar LaTeX con `$...$` para fórmulas (ej: `$x^2 + 3x = 0$`). Al escribir el script de subida en JavaScript, **escapar siempre las barras invertidas** con doble contrabarra (ej: `$\\frac{a}{b}$`, `$\\text{ m}$`), ya que de lo contrario combinaciones como `\t` o `\f` se convierten en caracteres especiales (tabuladores) que rompen el renderizado KaTeX en el frontend.
- El `id` de las preguntas debe ser secuencial del 1 al 10 dentro de cada examen.

**Ejemplos de preguntas teóricas:**

- **Página 2 con título "Triángulos" y teoría** →
  `"text": "(Pág. 2) ¿Cuál es el tema principal que se estudia en esta sección?"`

- **Página 3 con definiciones** →
  `"text": "(Pág. 3) ¿Qué es un triángulo?"`

**Ejemplos de ejercicios simples:**

- **Página 4 con fórmula del área de un triángulo** →
  `"text": "(Pág. 4) Calcula el área de un triángulo con base 6 cm y altura 4 cm."`

- **Página 7 con operaciones con fracciones** →
  `"text": "(Pág. 7) ¿Cuánto es $\\frac{3}{4} + \\frac{1}{2}$?"`

- **Página 10 con ecuaciones lineales** →
  `"text": "(Pág. 10) Resuelve: $2x + 6 = 14$"`

#### Estrategia de densidad para rangos pequeños (< 10 páginas)

Cuando el rango asignado contenga pocas páginas (por ejemplo, de 1 a 4 páginas):
- Distribuir las 10 preguntas asignando entre 2 y 3 preguntas por página útil.
- Variar la tipología para no saturar el examen con un único formato:
  1. **Concepto o definición**: Pregunta directa sobre la regla o definición explicada.
  2. **Estructura y partes**: Preguntas sobre nombres, componentes o posiciones (ej: parte entera vs decimal, orden en el tablero posicional).
  3. **Aplicación o ejercicio simple**: Problema corto de cálculo numérico derivado del ejemplo presentado (resolución en 1 o 2 pasos).
  4. **Lectura, escritura o equivalencia**: Cómo se lee, escribe o interpreta el número o expresión.

### 4. Obtener el `teacher_id` correcto

El profesor principal es:
- **Email**: `profesorciencias0001@gmail.com`
- **UID en Firestore**: `2Ec8RLZSSPfcBAWNaWKZ2sZvMcB2`
- **Nombre**: `profesorciencias0001`

> **IMPORTANTE**: Siempre usar el `teacher_id` real del profesor, NO un valor genérico.
> Si el UID cambia o hay otro profesor, consultar la colección `users` en Firestore.

### 5. Crear el script de subida

Crear un archivo temporal `upload_quizzes.js` en la raíz del proyecto con esta estructura.
El array `quizzes` debe contener **un objeto por cada rango/examen**:

```javascript
import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, serverTimestamp } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDmLreekeMfRlXsUiu3FLABYTMkWYL7d8Q",
  authDomain: "mathkart-19e4a.firebaseapp.com",
  projectId: "mathkart-19e4a",
  storageBucket: "mathkart-19e4a.firebasestorage.app",
  messagingSenderId: "248297710586",
  appId: "1:248297710586:web:b0fb99866941d96303fa43",
  measurementId: "G-SD1SKR9QXX",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Un examen por cada rango de páginas
const quizzes = [
  {
    title: "Tema - Examen 1 (Págs. 1–10)",  // Título descriptivo con tema y rango
    course: "Curso (ej: Geometría, Álgebra, RM)",
    level: "Nivel (ej: Primaria A+, Secundaria, Superior)",
    teacher_id: "2Ec8RLZSSPfcBAWNaWKZ2sZvMcB2",
    teacher_name: "profesorciencias0001",
    active: true,
    questions: [
      // EXACTAMENTE 10 preguntas (teóricas + ejercicios simples)
      { id: 1, text: "(Pág. 1) Pregunta teórica", options: ["A","B","C","D"], correctAnswer: 0 },
      { id: 2, text: "(Pág. 2) Ejercicio simple", options: ["A","B","C","D"], correctAnswer: 1 },
      { id: 3, text: "(Pág. 3) Pregunta teórica", options: ["A","B","C","D"], correctAnswer: 2 },
      // ... hasta id: 10 (siempre 10 preguntas)
    ]
  },
  {
    title: "Tema - Examen 2 (Págs. 11–25)",
    course: "Curso",
    level: "Nivel",
    teacher_id: "2Ec8RLZSSPfcBAWNaWKZ2sZvMcB2",
    teacher_name: "profesorciencias0001",
    active: true,
    questions: [
      // EXACTAMENTE 10 preguntas (teóricas + ejercicios simples) del rango 11–25
    ]
  }
];

async function upload() {
  for (const q of quizzes) {
    try {
      q.created_at = serverTimestamp();
      q.updated_at = serverTimestamp();
      const docRef = await addDoc(collection(db, "quizzes"), q);
      console.log("Uploaded: ", docRef.id, " - ", q.title);
    } catch (e) {
      console.error("Error: ", e);
    }
  }
  process.exit(0);
}
upload();
```

### 6. Ejecutar y limpiar

```bash
node upload_quizzes.js
rm upload_quizzes.js
```

### 7. Desplegar (opcional)

Si el usuario lo pide o si hubo cambios en el código fuente:

```bash
npm run deploy
```

### 8. Verificación

- Confirmar que se crearon **tantos exámenes como rangos** indicó el usuario.
- Verificar que cada examen tiene **exactamente 10 preguntas**.
- Verificar que las preguntas son **teóricas o ejercicios simples** (no problemas complejos).
- Verificar que el texto de cada pregunta incluya su **página de origen**.
- Confirmar que están asignados al profesor correcto.
- Verificar que los títulos incluyen el rango de páginas correspondiente.

## Resumen rápido del proceso

**Con un solo PDF:**
```
Usuario escribe:
1: 10 25 40
       ↓
PDF "1..." → Se crean 3 exámenes:
  Examen 1 → Págs. 1–10  → 10 preguntas (teóricas + ejercicios simples)
  Examen 2 → Págs. 11–25 → 10 preguntas (teóricas + ejercicios simples)
  Examen 3 → Págs. 26–40 → 10 preguntas (teóricas + ejercicios simples)
```

**Con múltiples PDFs:**
```
Usuario escribe:
1: 10 25
2: 8 15 30
       ↓
PDF "1..." → Se crean 2 exámenes:
  Examen 1 → Págs. 1–10  → 10 preguntas (teóricas + ejercicios simples)
  Examen 2 → Págs. 11–25 → 10 preguntas (teóricas + ejercicios simples)

PDF "2..." → Se crean 3 exámenes:
  Examen 1 → Págs. 1–8   → 10 preguntas (teóricas + ejercicios simples)
  Examen 2 → Págs. 9–15  → 10 preguntas (teóricas + ejercicios simples)
  Examen 3 → Págs. 16–30 → 10 preguntas (teóricas + ejercicios simples)
```

## Cursos y Niveles existentes en Firestore

Para asegurar la compatibilidad con los filtros del Dashboard de MathKart, utilizar los valores en **MAYÚSCULAS** tal como están registrados en Firestore:

- **Cursos (`courses`)**:
  - `ALGEBRA`
  - `ARITMETICA`
  - `GEOMETRIA`
  - `RM`
  - `TRIGONOMETRIA`
  - `FISICA`
  - `QUIMICA`
- **Niveles (`levels`)**:
  - `PRIMARIA A+`
  - `PRIMARIA A1`
  - `BASICO`
  - `AVANZADO`
  - `SUPERIOR`

## Errores comunes

| Error | Causa | Solución |
|-------|-------|----------|
| Exámenes no aparecen | `teacher_id` incorrecto | Actualizar con el UID real del profesor |
| `correctAnswer` fuera de rango | Índice > 3 o < 0 | Usar valores 0–3 |
| Preguntas no se parsean | Formato JSON inválido | Verificar estructura de cada pregunta |
| Faltan indicaciones de página | La IA olvidó poner la página | Recordar a la IA que inicie con (Pág. X) en cada pregunta |
| Examen con más o menos de 10 preguntas | No se respetó el límite | Cada examen debe tener EXACTAMENTE 10 preguntas |
| Ejercicios demasiado complejos | Se incluyó un problema largo | Solo ejercicios simples (resolución mental o pocos pasos) |
| Fórmula KaTeX rota o con saltos extraños | No se escapó la contrabarra en JS (`\frac`, `\text`) | Usar siempre doble barra (`\\frac`, `\\text`) en los scripts `.js` |
| Clave de respuestas predecible | Casi todas las respuestas son la misma opción | Distribuir uniformemente (2 a 3 por cada índice: 0, 1, 2, 3) |
