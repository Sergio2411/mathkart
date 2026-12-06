# 🏎️ MathKart — La Carrera del Conocimiento

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=flat-square&logo=vite&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-12-FFCA28?style=flat-square&logo=firebase&logoColor=black)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-5-6E9F18?style=flat-square&logo=vitest&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-Ready-5A0FC8?style=flat-square)

**MathKart** es una plataforma educativa gamificada de matemáticas en tiempo real diseñada para el aula. Permite a docentes lanzar sesiones multijugador con PIN o código QR mientras los estudiantes compiten en distintos modos de juego con renderizado matemático profesional (**MathJax / LaTeX**), avatares personalizables, progresión RPG y reportes exportables en PDF.

---

## 📸 Capturas de Pantalla

### Pantalla de Inicio (Acceso rápido por PIN)
Los estudiantes pueden unirse directamente a una sala en vivo ingresando el PIN de la partida desde cualquier dispositivo.

![Pantalla de inicio de MathKart](docs/screenshots/landing.png)

### Portal de Acceso (Estudiantes, Docentes y Administradores)
Acceso diferenciado por grupo y contraseña para estudiantes, panel docente y autenticación con Google para administración.

![Portal de inicio de sesión de MathKart](docs/screenshots/login.png)

---

## 🎮 Modos de Juego

### Multijugador en Tiempo Real (Host + Clientes)
- **🏁 Carrera Kart (`Racing`)**: Los estudiantes responden preguntas matemáticas para acelerar su kart hasta la meta mientras el docente proyecta la pista en vivo (`HostRacingView` / `ClientRacing`).
- **👾 Batalla contra Jefe (`Boss Arena` & `Boss Rhythm`)**: La clase coopera para derrotar a un jefe mediante respuestas correctas, ataques sincronizados y animaciones de impacto (`HostBossView` / `ClientBossArena` / `ClientBossRhythm`).
- **🎵 Modo Ritmo (`Rhythm`)**: Rondas cronometradas con fase de respuesta y revelación simultánea (`HostRhythmActive` / `HostRhythmReveal` / `ClientRhythm`).
- **💥 Team Blaster**: Competencia por equipos (`HostTeamBlasterView` / `ClientTeamBlaster`).
- **📝 Dictado Matemático (`Dictado`)**: Flujo guiado pregunta por pregunta controlado por el docente (`HostDictadoActive` / `ClientDictado`).
- **📣 Modo Espectador**: Vista en tiempo real con panel de porras y animaciones (`SpectatorBattleView` / `SpectatorCheerPanel`).

### Modo Individual
- **🧱 Solo Voxel (`SoloGame`)**: Práctica autónoma por niveles de dificultad (`PracticeTab` / `SoloVoxelGame`) para reforzar temas fuera del aula.

---

## 🛠️ Funcionalidades Principales

- **Renderizado Matemático LaTeX**: Soporte completo mediante `mathjax-full` para fracciones, raíces, exponentes, sistemas de ecuaciones y notación científica.
- **Panel Docente y Administrativo (`Dashboard`)**:
  - Creación, edición e importación de exámenes (`CreateQuiz`, `ExamsTab`).
  - Lanzamiento de salas con **PIN** y **código QR** (`LaunchModal`, `react-qr-code`).
  - Gestión de grupos, estudiantes, docentes y llaves de acceso (`GroupsTab`, `UsersTab`, `TeachersTab`, `KeysTab`).
  - Historial de partidas, retroalimentación y exportación de reportes a **PDF** (`RoomsHistoryTab`, `HistoryTab`, `jspdf`, `jspdf-autotable`).
  - Registro y monitoreo de errores para administración (`ErrorsTab`).
- **Experiencia Estudiantil y RPG**:
  - Personalizador de avatares por piezas y tienda interna (`AvatarTab`, `StoreTab`, `RPGTab`, `AvatarCustomizerModal`).
  - Solucionario y retroalimentación al finalizar cada partida (`ClientFinished`, `FinishedSolutionsTab`, `FinishedFeedbackTab`).
- **Rendimiento, Seguridad y Resiliencia**:
  - Code splitting con `React.lazy` y `Suspense` por ruta/modo de juego.
  - Limitador de tasa en cliente (`clientRateLimiter`) y bloqueo entre pestañas para evitar escrituras duplicadas en Firestore.
  - Reglas de seguridad declarativas en `firestore.rules` e índices en `firestore.indexes.json`.
  - Soporte **PWA** (`public/manifest.json`, `public/sw.js`) y detección de estado de conexión (`ConnectionStatus`).

---

## 🧩 Muestras

### Ejemplo de contenido matemático soportado
Las preguntas y opciones admiten expresiones LaTeX en línea o en bloque procesadas por `MathRenderer`:

```latex
Resuelve la ecuación cuadrática:
$$x^2 - 5x + 6 = 0$$

Opciones:
A) $x_1 = 2,\; x_2 = 3$
B) $x_1 = -2,\; x_2 = -3$
C) $x_1 = 1,\; x_2 = 6$
D) $x_1 = -1,\; x_2 = 6$
```

### Arquitectura de Alto Nivel

```mermaid
flowchart LR
    U[Estudiante / Docente] -->|PIN o Login| App[React 19 + Router]
    App -->|Lazy Routes| Landing[Landing / ClientGame]
    App -->|AuthContext| Dash[Dashboard / CreateQuiz]
    App -->|Host| Lobby[HostLobby]
    App -->|Solo| Solo[SoloGame]
    Landing & Dash & Lobby & Solo -->|Rate Limiter + Sync| FB[(Firebase Auth & Firestore)]
```

### Rutas de la Aplicación (`src/app/App.jsx`)

| Ruta | Acceso | Descripción |
| :--- | :--- | :--- |
| `/` | Público | Landing con entrada directa por PIN |
| `/game/:pin` | Público | Sala de juego del estudiante en vivo |
| `/login` | Público | Portal de acceso (Estudiante, Docente, Admin) |
| `/dashboard` | Protegido | Panel principal según rol |
| `/create` / `/edit/:quizId` | Protegido | Editor de cuestionarios y preguntas LaTeX |
| `/lobby/:sessionId` | Protegido | Vista de anfitrión (Host) para dirigir la partida |
| `/solo-game/:quizId/:difficulty` | Protegido | Modo de práctica individual por dificultad |

---

## 🚀 Instalación y Desarrollo Local

### Requisitos previos
- **Node.js** 18+ y `npm`
- Un proyecto de **Firebase** con Authentication y Cloud Firestore habilitados

### 1. Clonar e instalar dependencias
```bash
git clone https://github.com/Sergio2411/mathkart.git
cd mathkart
npm install
```

### 2. Configurar variables de entorno
Crea un archivo `.env.local` en la raíz del proyecto con las credenciales de tu app web de Firebase:

```env
VITE_FIREBASE_API_KEY=tu_api_key
VITE_FIREBASE_AUTH_DOMAIN=tu_proyecto.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=tu_proyecto_id
VITE_FIREBASE_STORAGE_BUCKET=tu_proyecto.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=tu_sender_id
VITE_FIREBASE_APP_ID=tu_app_id
```

### 3. Comandos disponibles

```bash
npm run dev          # Inicia el servidor de desarrollo (Vite)
npm test             # Ejecuta la suite de pruebas unitarias (Vitest)
npm run lint         # Verifica reglas de ESLint
npm run format:check # Verifica formato con Prettier
npm run build        # Genera el bundle de producción en dist/
npm run deploy       # Compila y despliega en Firebase Hosting
```

---

## 📁 Estructura del Proyecto

```text
mathkart/
├── docs/screenshots/        # Capturas de pantalla para documentación
├── public/                  # Recursos estáticos, sonidos, manifest.json y sw.js
├── scripts/                 # Scripts de mantenimiento y utilidades
├── src/
│   ├── app/                 # Configuración raíz, App.jsx y rutas
│   ├── assets/              # Recursos gráficos internos
│   ├── features/
│   │   ├── auth/            # Autenticación, AuthContext y Login
│   │   ├── dashboard/       # Panel docente/estudiante/admin, parser y PDF
│   │   ├── game/            # Modos de juego (Host, Client, Boss, Solo) y hooks
│   │   └── landing/         # Página principal con ingreso por PIN
│   └── shared/              # Componentes UI, avatares, MathRenderer y utilidades
├── firestore.rules          # Reglas de seguridad de Cloud Firestore
├── firestore.indexes.json   # Índices compuestos de Firestore
├── firebase.json            # Configuración de Firebase Hosting y Firestore
└── package.json             # Dependencias y scripts del proyecto
```
