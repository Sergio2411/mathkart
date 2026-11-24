# Optimización Total de MathKart — "Funciona hasta en una patata"

## Objetivo

Convertir MathKart en una aplicación robusta que funcione en **dispositivos de gama baja**, con **internet intermitente o lento**, que **continúe su sesión aunque el navegador se cierre**, que sea **compatible con cualquier navegador moderno**, y **responsiva para móvil, tablet, laptop y PC**.

Además: **los estudiantes solo descargan el código del juego que el profesor eligió**, no todo el juego completo.

---

## Diagnóstico del Estado Actual

### 🔴 Problema CRÍTICO: Todo el juego se descarga siempre

```
ClientGame.jsx (99KB) ──┬── import * as THREE       ← Three.js ~600KB (siempre)
                        ├── import RaceGame          ← 25KB + Three.js interno
                        └── import PlatformGame      ← 24KB + Three.js interno
```

**Resultado actual:** Un estudiante en modo RHYTHM (solo texto, sin 3D) descarga **~650KB extra** de Three.js que nunca usa. Un estudiante en PLATFORM descarga **también** el código de RACE, y viceversa.

**Resultado deseado:** Solo se descarga lo que el profesor eligió.

### Mapa de chunks propuesto

| Modo elegido por el profesor | Chunks descargados por el estudiante |
|---|---|
| `RHYTHM` | `ClientGame` (orquestador ~15KB) — **sin Three.js** |
| `RACE` | `ClientGame` + `RaceGame` + `Three.js` (~650KB total) |
| `PLATFORM` | `ClientGame` + `PlatformGame` + `Three.js` (~650KB total) |

> Si el profesor elige RHYTHM, los estudiantes en dispositivos lentos se ahorran ~650KB. ¡Una mejora enorme!

### Otros problemas detectados

| Problema detectado | Impacto |
|---|---|
| `import * as THREE` en `ClientGame.jsx` línea 2 — importación estática | Three.js se descarga siempre |
| `import RaceGame` e `import PlatformGame` estáticos en `ClientGame.jsx` | Ambos juegos se descargan siempre |
| `import * as THREE` en `RaceGame.jsx` línea 2 y `PlatformGame.jsx` línea 2 | Three.js duplicado en el bundle |
| Cada `new Audio(...)` (7 audios) creado al montar el componente | RAM innecesaria antes del juego |
| `activePower` en el array de deps de `onSnapshot` | Re-suscripción en cada cambio de poder |
| No hay Service Worker / PWA | Sin red = pantalla en blanco |
| Sin reintentos en escrituras (`updateDoc`) | Respuestas perdidas en internet inestable |
| `alert()` y `confirm()` nativos extensamente | No funcionan en WebViews de Android |
| `window.devicePixelRatio` sin máximo estricto | Lag severo en GPUs integradas |
| Sin `touch-action: manipulation` en botones | Delay de 300ms en iOS |
| Sin PWA manifest ni iconos | No se puede instalar como app |

---

## Open Questions

> [!IMPORTANT]
> **¿Deseas activar la funcionalidad de PWA/installable app?**
> Esto permitiría que los estudiantes "instalen" MathKart en su celular como si fuera una app nativa, y que funcione con sesiones guardadas offline. Solo requiere que el sitio esté en HTTPS (Firebase Hosting ya lo da).

> [!IMPORTANT]
> **¿Los juegos 3D (Three.js) deben mantenerse en dispositivos muy lentos?**
> En dispositivos de gama muy baja (Android 2016, 512MB RAM), Three.js puede crashear el tab. Propongo un **fallback 2D automático** si WebGL no está disponible o si el dispositivo tiene menos de 2GB de RAM estimada. ¿Está de acuerdo?

---

## Cambios Propuestos

### 1. PWA — Progressive Web App

#### [NEW] `public/manifest.json`
- Define nombre, iconos, colores y modo `standalone`
- Permite "Agregar a pantalla de inicio" en Android/iOS

#### [MODIFY] `index.html`
- Agregar `<link rel="manifest">`, `<meta theme-color>`, `<meta apple-mobile-web-app-capable>`
- Registrar el Service Worker
- Optimizar el tag de MathJax para carga diferida (`defer` en lugar de `async`)
- Añadir `<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">` para evitar zoom accidental en móvil

#### [NEW] `public/sw.js` — Service Worker
- **Cache-first** para assets estáticos (CSS, JS, iconos, fuentes)
- **Network-first con fallback** para peticiones a Firebase
- Guarda la última versión de la app para uso offline
- Muestra pantalla de "sin conexión" elegante en lugar de página en blanco
- Estrategia **stale-while-revalidate** para actualizar caché en background

---

### 2. Optimización de Firebase / Escrituras Offline

#### [MODIFY] `src/config/firebase.js`
- Firestore ya tiene `persistentLocalCache` ✅ (lecturas offline funcionan)
- Agregar manejo de errores con **retry exponencial** en escrituras críticas
- Exportar función `safeUpdateDoc` que reintenta automáticamente con backoff

#### [NEW] `src/utils/firebaseUtils.js`
- `safeUpdateDoc(docRef, data, maxRetries=3)` — reintenta escrituras en internet inestable
- `isOnline()` — detecta estado de conexión
- Hook `useOnlineStatus()` — banner "Sin conexión" cuando se pierde el internet

---

### 3. Code Splitting por modo de juego (⭐ la optimización más importante)

Esta es la reestructuración central. Se divide en dos partes:

#### [MODIFY] `src/pages/ClientGame.jsx` — convertir en "orquestador inteligente"

Eliminar todos los imports estáticos de Three.js y de los componentes de juego. El archivo pasa de 99KB a ~15KB de lógica pura (Firebase + estados).

```js
// ❌ ELIMINAR estas líneas del tope:
import * as THREE from 'three';
// Y también el componente RaceGame incrustado (~1000 líneas)

// ✅ AGREGAR: lazy imports condicionales basados en el modo que llegue de Firebase
const RaceGame   = React.lazy(() => import('../components/RaceGame'));
const PlatformGame = React.lazy(() => import('../components/PlatformGame'));
// RhythmGame ya es puro JSX — no necesita Three.js, se incluye directo
```

**Flujo de carga para el estudiante:**
1. Entra a `/game/123456` → descarga solo `ClientGame.jsx` (~15KB)
2. Se conecta a Firebase → recibe `sessionData.mode = "RACE"`
3. **Solo en ese momento** descarga `RaceGame.jsx` + `Three.js`
4. Si el modo fuera `RHYTHM` → nunca descarga Three.js

```jsx
// En el render del estado RACING:
{gameMode === "PLATFORM" ? (
  <Suspense fallback={<LoadingGame />}>
    <PlatformGame {...commonProps} />
  </Suspense>
) : (
  <Suspense fallback={<LoadingGame />}>
    <RaceGame {...commonProps} />
  </Suspense>
)}
```

#### [MODIFY] `src/components/RaceGame.jsx` — Three.js como import estático (correcto ahora que es lazy)

Como `RaceGame.jsx` ya solo se carga si el modo es RACE, el `import * as THREE from 'three'` dentro de ese archivo está bien — Vite lo pondrá en un chunk separado automáticamente.

Cambios adicionales en `RaceGame.jsx`:
- Reducir `setPixelRatio` a `Math.min(devicePixelRatio, 1)` para gama baja
- Reducir `decoCount` de 300 a 150 en dispositivos con memoria baja

#### [MODIFY] `src/components/PlatformGame.jsx` — ídem, Three.js en chunk separado

Mismos cambios de pixel ratio y decoraciones.

#### [MODIFY] `vite.config.js` — definir chunk manual para Three.js

```js
build: {
  rollupOptions: {
    output: {
      manualChunks: {
        // Three.js en su propio chunk compartido entre Race y Platform
        'vendor-three': ['three'],
        // Firebase en su propio chunk
        'vendor-firebase': ['firebase/app', 'firebase/firestore', 'firebase/auth'],
      }
    }
  }
}
```

**Resultado en el bundle de producción:**
```
dist/
  assets/
    index-[hash].js          ← App shell ~50KB (React + Router)
    vendor-firebase-[hash].js ← Firebase ~120KB
    vendor-three-[hash].js    ← Three.js ~600KB  ← Solo se descarga si el juego es 3D
    RaceGame-[hash].js        ← Lógica 3D carrera ~25KB
    PlatformGame-[hash].js    ← Lógica 3D plataforma ~24KB
    Dashboard-[hash].js       ← Solo para profesores ~72KB
    HostLobby-[hash].js       ← Solo para profesores ~41KB
```

> Un estudiante en RHYTHM solo descarga: `index` + `vendor-firebase` + `ClientGame` ≈ **185KB total** en lugar de los ~835KB actuales. Una reducción del **78%**.

#### [MODIFY] `src/pages/ClientGame.jsx` — otros arreglos

**Bug crítico — dependency array de onSnapshot:**
```js
// ANTES (se re-subscribe en cada cambio de poder):
}, [pin, navigate, activePower]);

// DESPUÉS:
}, [pin, navigate]);  // activePower se lee via ref, no genera re-subscripción
```

**Audios — lazy initialization:**
```js
// ANTES: 7 audios creados al montar
const correctAudio = useRef(new Audio("/sounds/correct.webm"));

// DESPUÉS: solo se crean cuando se usan
const correctAudioRef = useRef(null);
const playCorrect = () => {
  if (!correctAudioRef.current) correctAudioRef.current = new Audio("/sounds/correct.webm");
  correctAudioRef.current.currentTime = 0;
  correctAudioRef.current.play().catch(() => {});
};
```

**Reemplazar `alert()`/`confirm()` por modales propios** — necesario para WebViews de Android (Teams, Zoom, WhatsApp).

---

### 4. Responsividad Móvil — `index.css` + componentes

#### [MODIFY] `src/index.css`
- Agregar `touch-action: manipulation` en botones para eliminar delay de 300ms en iOS
- Mejorar `scrollbar` para que no aparezca en móvil
- Fuente del sistema optimizada: `-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`
- Clases de utilidad para `safe-area-inset` (notch de iPhone)

#### [MODIFY] `src/pages/ClientGame.jsx` — UI móvil
- Botones de respuesta más grandes en móvil (`min-h-[60px]`)
- Avatar y controles ajustados para pantallas <400px
- Texto de preguntas escalado mejor en pantalla pequeña

#### [MODIFY] `src/pages/HostLobby.jsx` — UI móvil
- Panel de controles en columna en móvil (`flex-col sm:flex-row`)
- PIN de acceso más legible en móvil

---

### 5. Optimización de Dashboard.jsx

#### [MODIFY] `src/pages/Dashboard.jsx`
- Agregar `loading="lazy"` a imágenes de avatar (`<img loading="lazy">`)
- Reemplazar `alert`/`confirm` nativos por modales/toasts propios
- Tabla de historial con scroll horizontal en móvil (`overflow-x-auto`)

---

### 6. Optimización de Vite (build)

#### [MODIFY] `vite.config.js`
- Activar **code splitting** manual para separar Three.js en su propio chunk
- Configurar **terser** para minificación agresiva en producción
- Activar **compression** de assets (gzip/brotli)
- Límite de chunk warning aumentado a 1000kB

---

### 7. Banner de Estado de Conexión

#### [NEW] `src/components/ConnectionStatus.jsx`
- Banner compacto en la parte superior cuando se pierde internet
- Ícono animado de reconexión
- Se oculta automáticamente al recuperar conexión

#### [MODIFY] `src/App.jsx`
- Integrar `<ConnectionStatus />` globalmente

---

### 8. Optimización de MathJax

#### [MODIFY] `index.html`
- Cambiar de CDN externo a **carga condicional** — solo si la pregunta contiene `$` o `\(`
- Agregar `crossorigin="anonymous"` ya está, pero también `referrerpolicy="no-referrer"`

---

## Plan de Ejecución

| # | Tarea | Prioridad | Ahorro estimado |
|---|---|---|---|
| 1 | **Code splitting**: `ClientGame` lazy-imports juegos por modo | 🔴 Crítico | −78% descarga para RHYTHM |
| 2 | **`vite.config.js`**: manual chunks para Three.js y Firebase | 🔴 Crítico | Bundle optimizado |
| 3 | Fix bug `activePower` en deps de `onSnapshot` | 🔴 Crítico | Estabilidad |
| 4 | Lazy init de audios (7 audios → bajo demanda) | 🔴 Crítico | −RAM al cargar |
| 5 | `safeUpdateDoc` con retry automático | 🟠 Alto | Internet inestable |
| 6 | Service Worker + PWA manifest | 🟠 Alto | Offline + instalable |
| 7 | Banner de estado de conexión global | 🟠 Alto | UX offline |
| 8 | Reducir `pixelRatio` máximo a 1 en 3D | 🟠 Alto | GPU gama baja |
| 9 | Responsividad móvil (`touch-action`, botones grandes) | 🟡 Medio | Móvil |
| 10 | Reemplazar `alert()`/`confirm()` por modales | 🟡 Medio | WebViews Android |
| 11 | `loading="lazy"` en imágenes del Dashboard | 🟢 Bajo | Red lenta |

---

## Verificación

### Automático
- `npm run build` — verificar que el bundle compile sin errores
- Revisar que Three.js quede en chunk separado

### Manual (Lighthouse)
- Performance score > 85 en móvil
- PWA score > 90
- Probar en Chrome DevTools → "Network throttling: Slow 3G"
- Probar desconectando el WiFi durante una partida — las respuestas deben guardarse al reconectar
