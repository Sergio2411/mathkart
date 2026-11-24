# Feature: Landing

Página de entrada pública de MathKart donde los estudiantes ingresan el PIN para unirse a una partida.

## Responsabilidades
- Mostrar la pantalla principal con el campo de PIN
- Redirigir al estudiante a `/game/:pin` al ingresar un código
- Enlace a login de docente/administrador

## API Pública
- `Landing` — Página principal (ruta `/`)

## Comunicación con otros features
- Consume `useAuth()` de **auth** para mostrar botón de Dashboard si ya hay sesión
