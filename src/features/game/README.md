# Feature: Game

Toda la lógica de juego en tiempo real: vista del estudiante (client), vista del profesor (host), y modo solitario (solo).

## Responsabilidades
- **ClientGame**: Pantalla del estudiante en una partida (unirse, responder preguntas, ver resultados)
- **HostLobby**: Pantalla del profesor que controla la partida (lobby, iniciar, revelar, finalizar)
- **SoloGame**: Modo práctica individual contra bots

## Estructura interna
- `pages/` — ClientGame.jsx, HostLobby.jsx, SoloGame.jsx
- `hooks/` — useClientGame (lógica de estudiante), useHostLobby (lógica de profesor), useSoloGame (lógica solo)
- `components/client/` — UI del estudiante (ClientJoining, ClientRacing, ClientRhythm, etc.)
- `components/host/` — UI del profesor (HostLobbyView, HostRhythmActive, HostBossView, etc.)

## Modos de juego
- **RHYTHM**: Profesor controla el avance pregunta por pregunta
- **RACING**: Cada estudiante avanza a su propio ritmo
- **BOSS**: Similar a Racing pero con un jefe final que ataca

## API Pública
- `ClientGame` — Vista del estudiante (ruta `/game/:pin`)
- `HostLobby` — Vista del profesor (ruta `/lobby/:sessionId`)
- `SoloGame` — Modo solitario (ruta `/solo-game/:quizId/:difficulty`)

## Comunicación con otros features
- Consume `useAuth()` de **auth** para identificar al jugador
- Usa utilidades de **shared** (firebaseUtils, firebase config)
- Las partidas se lanzan desde **dashboard** vía navegación
