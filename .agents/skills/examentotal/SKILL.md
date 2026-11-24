---
name: examentotal
description: >-
  Usar esta habilidad cuando el usuario proporcione una lista de preguntas identificadas por códigos
  (ej: [COD-01], P1, etc.) y un documento PDF de referencia, para buscar y verificar las respuestas correctas
  en dicho PDF, formular las opciones de respuesta y generar el examen listo para ser implementado o subido
  a Firestore en la app MathKart.
---

# Examen Total: Generación de Exámenes desde Lista con Códigos y PDF

Habilidad para procesar y crear exámenes estructurados en **MathKart** con subida directa a Firebase Firestore, utilizando la Visión Multimodal de la IA (`view_file`) sobre documentos PDF de clase o pizarra.

Soporta dos modalidades de entrada:
- **Modo 1 (Lista con Códigos)**: El usuario provee los enunciados/temas de las preguntas con sus códigos y el PDF de referencia.
- **Modo 2 (Automático por Páginas Seleccionadas)**: El usuario únicamente indica el PDF y la lista de números de páginas para cada examen (ej. `PDF 2: EXAMEN 1: 2 3 4 6`). La IA analiza visualmente cada página seleccionada, formula automáticamente la pregunta teórica o conceptual más importante con sus 4 alternativas, y genera el examen.

---

## 1. Contexto de MathKart

- **App**: MathKart (React + Vite + Firebase)
- **Base de datos**: Cloud Firestore
- **Colección principal**: `quizzes`
- **Profesor por defecto**:
  - `teacher_id`: `2Ec8RLZSSPfcBAWNaWKZ2sZvMcB2`
  - `teacher_name`: `profesorciencias0001`
- **Cursos habituales**: Geometría, RM, Álgebra, Aritmética, Física, Química, etc.
- **Niveles habituales**: Primaria A+, Secundaria, Superior

---

## 2. Modos de Entrada

### Modo 1: Lista de Preguntas con Códigos
El usuario suministra:
1. Enunciados o títulos de las preguntas con sus códigos (`[COD-01]`, etc.).
2. Documento PDF de referencia.

### Modo 2: Automático por Páginas Seleccionadas (Recomendado)
El usuario suministra:
```text
PDF <número o nombre>:
EXAMEN 1: <páginas separadas por espacios>
EXAMEN 2: <páginas separadas por espacios>
EXAMEN 3: <páginas separadas por espacios>
```
*Ejemplo:*
```text
PDF 2:
EXAMEN 1: 2 3 4 6
EXAMEN 2: 9 12 13 15
EXAMEN 3: 18 21 24 25 26
```
En este modo:
- No es necesario que el usuario escriba los enunciados de las preguntas.
- La IA inspecciona directamente las páginas indicadas mediante Visión de IA (`view_file`).
- Por cada página listada, la IA extrae el concepto, definición, caso o teorema principal y formula una pregunta autónoma de opción múltiple con 4 alternativas y fórmulas LaTeX.
- Asigna correlativamente los códigos: `[COD-01]`, `[COD-02]`, etc., siempre incluyendo la página en el enunciado: `[COD-01] (Pág. X) ...`.

---

## 3. Flujo de Trabajo

### Paso 1: Identificación del PDF y Metadatos
- Identificar el PDF fuente (por el número con que inicia su nombre o ruta en `C:\Users\sgfer\Documents\PREPARATORIA CIENCIAS\CLASES\CLASES ORIGINALES`).
- Deducir el Curso y Nivel a partir de la carátula o encabezado de las diapositivas (ej: "Grupo: Secundaria", "Geometría").
- Definir un título descriptivo para cada examen indicando el tema y número de examen.

---

### Paso 2: Inspección y Verificación con la Visión de la IA (view_file)

> ⚠️ **REGLA CRÍTICA**: **NO USAR SCRIPTS DE PYTHON** (`fitz`, `PyMuPDF`, `pypdf`, etc.) para extraer información del documento.
> Los PDFs de clases, pizarras y ejercicios contienen notación matemática, fórmulas con fracciones, exponentes, símbolos geométricos ($\angle$, $\triangle$, $\square$) y diagramas que se corrompen o pierden al extraerlos como texto plano con Python.
> **SIEMPRE usar la Visión Multimodal de la IA** llamando a `view_file` directamente sobre el archivo PDF.

Para cada pregunta de la lista:
1. **Inspeccionar el documento con Visión Multimodal (`view_file`)**:
   - Abrir el PDF mediante `view_file` indicando la ruta absoluta (`AbsolutePath`).
   - La visión de la IA analiza visualmente cada diapositiva/pizarra reconociendo con exactitud fórmulas, ecuaciones, diagramas y texto manuscrito o tipográfico.
2. **Validar la respuesta correcta**:
   - Extraer la respuesta teórica, fórmula o resultado fundamentado visualmente en la pizarra del PDF.
   - Registrar la **página exacta** del PDF donde se visualizó la información.
3. **Crear o estructurar las 4 alternativas**:
   - Si el usuario ya entregó las 4 opciones, identificar cuál es la correcta (`correctAnswer`: 0, 1, 2 o 3).
   - Si solo entregó la pregunta abierta, generar **1 respuesta correcta** y **3 distractores verosímiles** pero claramente incorrectos.
4. **Reglas de redacción**:
   - Mantener el **código original** y la **página de origen** en el texto:
     `"[COD-01] (Pág. X) Enunciado de la pregunta"`
   - Las preguntas deben ser **autónomas** (deben entenderse sin necesidad de ver figuras o diagramas externos).
   - Notación matemática: Usar LaTeX encerrado en `$..$` (ej: `$x^2 - 4 = 0$`, `$\frac{a}{b}$`).

---

### Paso 3: Estructura de Datos en MathKart

Cada pregunta debe estructurarse así:

```json
{
  "id": 1,
  "code": "COD-01",
  "text": "[COD-01] (Pág. 12) ¿Cuál es la propiedad fundamental de los triángulos isósceles?",
  "options": [
    "Tienen dos lados y dos ángulos congruentes",
    "Tienen sus tres lados iguales",
    "Tienen un ángulo recto",
    "Sus tres lados son escalenos"
  ],
  "correctAnswer": 0
}
```

*Nota: `correctAnswer` es un entero base 0 (0 = A, 1 = B, 2 = C, 3 = D).*

El examen completo en Firestore:

```javascript
{
  title: "Álgebra - Examen Total 1",
  course: "Álgebra",
  level: "Secundaria",
  teacher_id: "2Ec8RLZSSPfcBAWNaWKZ2sZvMcB2",
  teacher_name: "profesorciencias0001",
  active: true,
  questions: [ /* array de preguntas */ ]
}
```

---

### Paso 4: Subida Directa a Firestore con Script

Crear un script temporal `upload_examentotal.js` en la raíz del proyecto:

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

const examData = {
  title: "Título del Examen",
  course: "Curso",
  level: "Nivel",
  teacher_id: "2Ec8RLZSSPfcBAWNaWKZ2sZvMcB2",
  teacher_name: "profesorciencias0001",
  active: true,
  questions: [
    {
      id: 1,
      code: "COD-01",
      text: "[COD-01] (Pág. 5) ¿Pregunta...?",
      options: ["Opción A", "Opción B", "Opción C", "Opción D"],
      correctAnswer: 0
    }
    // ...resto de preguntas con sus códigos y páginas
  ]
};

async function upload() {
  try {
    examData.created_at = serverTimestamp();
    examData.updated_at = serverTimestamp();
    const docRef = await addDoc(collection(db, "quizzes"), examData);
    console.log("¡Examen subido con éxito! ID:", docRef.id);
  } catch (error) {
    console.error("Error al subir examen:", error);
  }
  process.exit(0);
}

upload();
```

Ejecutar y limpiar:
```bash
node upload_examentotal.js
rm upload_examentotal.js
```

> 💡 **Nota para evitar alertas del editor (LSP didOpen / didClose)**:
> Usar el prefijo `upload_*.js` o la carpeta `.tmp/` (configurados en `files.watcherExclude` de `.vscode/settings.json`), o ejecutar directamente en memoria con `node --input-type=module -e "..."` para evitar disparar eventos del Language Server del IDE.

---

## 4. Directrices de Inspección Visual de Documentos con la Visión de la IA

Para analizar el PDF, se debe usar la herramienta `view_file` directamente sobre el archivo PDF:

```json
{
  "AbsolutePath": "C:\\Users\\...\\documento.pdf"
}
```

### ¿Por qué Visión de la IA y NO scripts de Python?
1. **Fidelidad de símbolos y fórmulas**: Símbolos como $\angle$, $\triangle$, $\overline{AB}$, fracciones complejas y exponentes se reconocen visualmente de forma exacta sin caracteres corruptos ni pérdida de codificación.
2. **Comprensión de gráficos y pizarras**: Las pizarras de clase organizan el contenido en columnas, recuadros y diagramas que Python mezcla o corta erróneamente. La visión de la IA comprende la estructura visual de cada diapositiva/pizarra tal cual fue diseñada.
3. **Paginación exacta**: La visión de la IA identifica directamente los números de página y el orden visual de las pizarras.

---

## 5. Checklist de Validación antes de Subir

- [ ] Todas las preguntas de la lista tienen su código asignado (`[COD-XX]`).
- [ ] Se indicó la página de origen del PDF (`(Pág. X)`).
- [ ] La respuesta correcta está fundamentada en el texto del PDF.
- [ ] Cada pregunta tiene exactamente 4 opciones válidas.
- [ ] `correctAnswer` está entre 0 y 3.
- [ ] Las fórmulas matemáticas están en formato LaTeX válido (`$...$`).
- [ ] Ninguna pregunta depende de figuras o imágenes no visibles.
- [ ] Asignado al profesor correcto (`2Ec8RLZSSPfcBAWNaWKZ2sZvMcB2`).
- [ ] Limpieza del script temporal realizada.
