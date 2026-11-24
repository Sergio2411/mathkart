# Feature: Auth

Gestiona la autenticación y autorización de usuarios de MathKart.

## Responsabilidades
- Login con credenciales (usuario/contraseña) para estudiantes
- Login con Google para administradores y docentes
- Registro de nuevos estudiantes
- Gestión de claves de acceso para vincular cuentas
- Persistencia de sesión vía `localStorage`

## API Pública
- `AuthProvider` — Context Provider que envuelve la app
- `useAuth()` — Hook para acceder al usuario, rol y funciones de auth
- `Login` — Página de inicio de sesión

## Comunicación con otros features
- **Todos los features** consumen `useAuth()` para verificar el usuario y rol actual
- No depende de ningún otro feature (solo de `shared/`)
