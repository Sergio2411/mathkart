# Graph Report - mathkart  (2026-10-29)

## Corpus Check
- 111 files · ~81,627 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .css 2, .rules 1)

## Summary
- 464 nodes · 1299 edges · 24 communities (19 shown, 5 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 23 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- useAuth
- CustomAvatar
- eslint.config.js
- lucide-react
- useClientGame.js
- CustomAvatar.jsx
- dependencies
- feedbackPdfExport.js
- manifest.json
- fix_quizzes.js
- generate_teacher_guide.py
- sw.js
- Cambios Propuestos
- devDependencies
- ClientFinished.jsx
- Feature: Game
- scripts
- vite
- React + Vite
- postcss@^8.5.6
- Feature: Landing
- ClientGame.jsx

## God Nodes (most connected - your core abstractions)
1. `react` - 55 edges
2. `CustomAvatar` - 52 edges
3. `lucide-react` - 51 edges
4. `useAuth()` - 29 edges
5. `MathRenderer` - 26 edges
6. `safeUpdateDoc()` - 26 edges
7. `firebase` - 24 edges
8. `ClientGame()` - 22 edges
9. `Dashboard()` - 17 edges
10. `react-router-dom` - 16 edges

## Surprising Connections (you probably didn't know these)
- `Mapa de chunks propuesto` --references--> `ClientGame()`  [INFERRED]
  implementation_plan.md → src/features/game/pages/ClientGame.jsx
- `[MODIFY] `vite.config.js` — definir chunk manual para Three.js` --references--> `ClientGame()`  [INFERRED]
  implementation_plan.md → src/features/game/pages/ClientGame.jsx
- `[MODIFY] `src/config/firebase.js`` --references--> `safeUpdateDoc()`  [INFERRED]
  implementation_plan.md → src/shared/utils/firebaseUtils.js
- `Plan de Ejecución` --references--> `ClientGame()`  [INFERRED]
  implementation_plan.md → src/features/game/pages/ClientGame.jsx
- `[NEW] `src/utils/firebaseUtils.js`` --references--> `useOnlineStatus()`  [INFERRED]
  implementation_plan.md → src/shared/ui/ConnectionStatus.jsx

## Import Cycles
- None detected.

## Communities (24 total, 5 thin omitted)

### Community 0 - "useAuth"
Cohesion: 0.09
Nodes (37): firebase, react, react-router-dom, sonner, App(), ClientGame, CreateQuiz, Dashboard (+29 more)

### Community 1 - "CustomAvatar"
Cohesion: 0.08
Nodes (51): QuestionCard(), BossAttackOverlay(), BossHeroAvatar(), ClientBossArena(), ClientBossRhythm, OPTION_COLORS, OPTION_LABELS, KART_COLORS (+43 more)

### Community 2 - "eslint.config.js"
Cohesion: 0.14
Nodes (19): devDependencies, autoprefixer@^10.4.23, eslint@^9.39.1, eslint-config-prettier@^10.1.8, @eslint/js@^9.39.1, eslint-plugin-react@^7.37.5, eslint-plugin-react-hooks@^7.0.1, eslint-plugin-react-refresh@^0.4.24 (+11 more)

### Community 3 - "lucide-react"
Cohesion: 0.08
Nodes (28): lucide-react, DashboardModals(), ErrorsTab(), ExamsTab(), GroupsTab(), HistoryTab(), KeyModal(), KeysTab() (+20 more)

### Community 4 - "useClientGame.js"
Cohesion: 0.17
Nodes (16): MOTIVATIONAL_EMOJIS, MOTIVATIONAL_PHRASES, SUCCESS_EMOJIS, SUCCESS_PHRASES, useClientGame(), acquireTabLock(), answerBucket, canJoinGame() (+8 more)

### Community 5 - "CustomAvatar.jsx"
Cohesion: 0.22
Nodes (23): AvatarTab(), AvatarCustomizerModal(), ClientJoining(), AvatarAccessory(), AvatarBody(), AvatarEyes(), AvatarHorns(), AvatarMouth() (+15 more)

### Community 6 - "dependencies"
Cohesion: 0.11
Nodes (18): dependencies, clsx@^2.1.1, firebase@^12.7.0, lucide-react@^0.562.0, mathjax-full@^3.2.1, react@^19.2.0, react-dom@^19.2.0, react-qr-code@^2.2.0 (+10 more)

### Community 7 - "feedbackPdfExport.js"
Cohesion: 0.20
Nodes (8): jspdf@^4.2.1, jspdf-autotable@^5.0.9, jspdf, jspdf-autotable, TeacherSidebar(), CATEGORY_LABELS, exportAllFeedbackAsPdf(), RATING_LABELS

### Community 8 - "manifest.json"
Cohesion: 0.17
Nodes (11): background_color, categories, description, display, icons, lang, name, orientation (+3 more)

### Community 9 - "fix_quizzes.js"
Cohesion: 0.29
Nodes (5): app, correctQuiz, db, firebaseConfig, idsToDelete

### Community 14 - "Cambios Propuestos"
Cohesion: 0.05
Nodes (38): 1. PWA — Progressive Web App, 2. Optimización de Firebase / Escrituras Offline, 3. Code Splitting por modo de juego (⭐ la optimización más importante), 4. Responsividad Móvil — `index.css` + componentes, 5. Optimización de Dashboard.jsx, 6. Optimización de Vite (build), 7. Banner de Estado de Conexión, 8. Optimización de MathJax (+30 more)

### Community 15 - "devDependencies"
Cohesion: 0.12
Nodes (16): babel-plugin-react-compiler@^1.0.0, firebase-tools@^15.23.0, prettier@^3.9.6, tailwindcss@^3.4.17, @types/react@^19.2.5, @types/react-dom@^19.2.3, name, private (+8 more)

### Community 16 - "ClientFinished.jsx"
Cohesion: 0.33
Nodes (12): ClientFinished, CATEGORIES, FinishedFeedbackTab(), RATINGS, FinishedRankingItem(), FinishedSolutionsTab(), checkHasFinished(), getAccumulatedTime() (+4 more)

### Community 17 - "Feature: Game"
Cohesion: 0.33
Nodes (5): Comunicación con otros features, Estructura interna, Feature: Game, Modos de juego, Responsabilidades

### Community 18 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, build, deploy, dev, format, format:check, lint, preview

### Community 19 - "vite"
Cohesion: 0.33
Nodes (4): vite@^7.2.4, @vitejs/plugin-react@^5.1.1, vite, @vitejs/plugin-react

### Community 20 - "React + Vite"
Cohesion: 0.50
Nodes (3): Expanding the ESLint configuration, React Compiler, React + Vite

### Community 22 - "Feature: Landing"
Cohesion: 0.40
Nodes (4): API Pública, Comunicación con otros features, Feature: Landing, Responsabilidades

### Community 23 - "ClientGame.jsx"
Cohesion: 0.15
Nodes (18): ClientDictado(), ClientDictadoWaiting(), ClientRacing, ClientRhythm, OPTION_COLORS, OPTION_LABELS, ClientRhythmReveal, OPTION_COLORS (+10 more)

## Knowledge Gaps
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `useAuth` to `CustomAvatar`, `lucide-react`, `useClientGame.js`, `CustomAvatar.jsx`, `dependencies`, `feedbackPdfExport.js`, `devDependencies`, `ClientFinished.jsx`, `ClientGame.jsx`?**
  _High betweenness centrality (0.175) - this node is a cross-community bridge._
- **Are the 5 inferred relationships involving `useAuth()` (e.g. with `API Pública` and `Comunicación con otros features`) actually correct?**
  _`useAuth()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **Should `useAuth` be split into smaller, more focused modules?**
  _Cohesion score 0.09471153846153846 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `lucide-react` to `useAuth`, `CustomAvatar`, `CustomAvatar.jsx`, `dependencies`, `feedbackPdfExport.js`, `devDependencies`, `ClientFinished.jsx`, `ClientGame.jsx`?**
  _High betweenness centrality (0.120) - this node is a cross-community bridge._
- **Should `CustomAvatar` be split into smaller, more focused modules?**
  _Cohesion score 0.08175438596491227 - nodes in this community are weakly interconnected._
- **Why does `safeUpdateDoc()` connect `useAuth` to `CustomAvatar`, `lucide-react`, `useClientGame.js`, `CustomAvatar.jsx`, `Cambios Propuestos`, `ClientGame.jsx`?**
  _High betweenness centrality (0.091) - this node is a cross-community bridge._
- **Should `eslint.config.js` be split into smaller, more focused modules?**
  _Cohesion score 0.1368421052631579 - nodes in this community are weakly interconnected._