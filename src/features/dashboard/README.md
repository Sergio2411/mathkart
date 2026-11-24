# Feature: Dashboard

Panel de control principal para docentes, administradores y estudiantes.

## Responsabilidades
- **Docentes**: Gestión de exámenes, grupos, lanzamiento de partidas, historial de carreras
- **Administradores**: Todo lo anterior + gestión de usuarios, claves de acceso, cursos, niveles, logs de errores
- **Estudiantes**: Perfil RPG, historial personal, práctica en solitario
- Creación y edición de exámenes (CreateQuiz)

## Estructura interna
- `pages/` — Dashboard.jsx (panel principal), CreateQuiz.jsx (editor de exámenes)
- `hooks/` — useDashboardData (carga de datos Firestore), useDashboardActions (acciones CRUD)
- `components/` — Tabs del panel (ExamsTab, GroupsTab, RPGTab, etc.) y modales (LaunchModal, KeyModal, UserModal)

## API Pública
- `Dashboard` — Página del panel (ruta `/dashboard`)
- `CreateQuiz` — Editor de exámenes (rutas `/create`, `/edit/:quizId`)

## Comunicación con otros features
- Consume `useAuth()` de **auth** para rol y datos del usuario
- Consume `useTheme()` de **shared** para modo claro/oscuro
- Navega a **game** (`/lobby/:pin`, `/solo-game/:quizId/:difficulty`) al lanzar partidas
