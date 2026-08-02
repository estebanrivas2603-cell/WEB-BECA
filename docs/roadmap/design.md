# Diseño del roadmap

> **Versión:** 1 · **Estado:** propuesto · **Actualizado:** 2026-08-01
> El "cómo" del roadmap completo. El "qué" vive en [`requirements.md`](./requirements.md).

Términos: [`../contexto/glosario.md`](../contexto/glosario.md).
Modelo: [`../spec/modelo-dominio.md`](../spec/modelo-dominio.md).
Arquitectura: [`../arquitectura/estructura.md`](../arquitectura/estructura.md).

> **Convención de este documento.** Toda ruta o símbolo citado o **existe hoy** en el
> repositorio, o lleva la marca explícita **(a construir)**. Los identificadores, tipos,
> rutas y firmas van en inglés; la prosa y los términos del glosario, en español.

## Índice

1. [Principios de diseño](#1-principios-de-diseño)
2. [Diseño por fase](#2-diseño-por-fase)
   - [Fase 1 — Endurecer cimientos](#fase-1--endurecer-cimientos)
   - [Fase 2 — Hacer la aplicación real](#fase-2--hacer-la-aplicación-real)
   - [Fase 3 — Completar el currículum A2→C1](#fase-3--completar-el-currículum-a2c1)
3. [Riesgos, mitigaciones y costo de reversión](#3-riesgos-mitigaciones-y-costo-de-reversión)
4. [Diagrama de dependencias actualizado](#4-diagrama-de-dependencias-actualizado)

---

## 1. Principios de diseño

Cuatro principios gobiernan cada decisión del roadmap. No son negociables: son las
restricciones ya tomadas en [`requirements.md` §4](./requirements.md#4-restricciones-y-decisiones-ya-tomadas)
y en [`estructura.md` §3–§4](../arquitectura/estructura.md).

### 1.1 Regla de dependencias — flechas hacia adentro

`knowledge-space/domain` no importa nada: ni React, ni el reloj, ni persistencia. Cada capa
nueva de este roadmap se ubica en el anillo exterior y depende **solo hacia adentro**:

| Módulo nuevo | Puede importar de |
|---|---|
| `src/shared/result/` **(a construir)** | Nada de la capa de dominio |
| `src/progress/data/` **(a construir)** | `progress/domain`, `shared` |
| `src/recommendation/domain/bottleneck.ts`, `reasons.ts` **(a construir)** | `knowledge-space`, `progress/domain` |
| `src/dashboard/presentation/` **(a construir)** | Todos los anteriores |
| `src/areas/registry.ts` **(a construir)** | Tipos de `knowledge-space` y de `content-acceptance` |

Biome hace cumplir la regla; una violación falla el `gate`. Esto exige un paso concreto:
extender `biome.json` con un override `noRestrictedImports` para `src/progress/data/**` (y para
`dashboard/presentation` y `recommendation/domain` al crearse), replicando el patrón que
`biome.json` ya define para `content-acceptance/domain` (ver Slice 2.2 de `tasks.md`). Así
**RNF-2.1** es verificable: si `progress/data` importara de presentación, el gate se
rompe. Consecuencia práctica heredada: si un test de la capa de dominio necesitara un mock, la regla se
rompió (ver [`estructura.md` §3](../arquitectura/estructura.md#3-regla-de-dependencias)).

### 1.2 Los estados se calculan, nunca se guardan

Los tres ejes se **derivan**, no se persisten:

- **Eje de acceso** → `gate(item, area, state, partial)` en `src/knowledge-space/domain/state.ts`.
- **Eje de retención** → `readRetention(...)` en `src/progress/domain/retention.ts` sobre
  `progress.reviews`.
- **Eje de visibilidad** → `revealedPhases(area, state)` en el mismo `state.ts`.

Lo único que se persiste es el **progreso** (`Progress`): presentaciones de evidencia
(`submissions`) y eventos de repaso (`reviews`). De ahí sale todo lo demás. Lo dominado de un
ítem jamás se guarda; se deriva vía `deriveMastery(area, progress)`
(`src/progress/domain/mastery.ts`). Esta es la traducción en código del **principio de
honestidad**.

> **Nota sobre retención.** `RetentionState` (`repetitions`, `stability`, `lastReviewedAt`)
> **no** es un campo de `Progress`: se recalcula desde `progress.reviews` con
> `computeRetentionState(...)`. Si una calibración futura exigiera persistir la estabilidad,
> se extiende `Progress` con un incremento de `PROGRESS_SCHEMA_VERSION` (hoy `2`) y una regla
> P nueva, nunca guardando un eje derivado a escondidas.

### 1.3 Contenido como código, progreso aparte

El contenido son `Item[]` tipados versionados en git; el progreso vive en IndexedDB y es el
**único dato irrecuperable**. De ahí:

- El progreso se serializa como **arreglos**, nunca como `Map` — `JSON.stringify(new Map())`
  da `{}` sin error (pérdida silenciosa). `Progress` ya cumple esto (`submissions`, `reviews`
  son arreglos en `src/progress/domain/types.ts`).
- Ciclos de vida distintos, capas distintas: el contenido evoluciona por **retiro**
  (`Lifecycle`), nunca por borrado; `ItemId` es permanente e **irreversible** de renombrar.
- La estrategia de respaldo (exportación firmada) es capacidad de **primer nivel** del puerto,
  no un extra.

### 1.4 Puertos y adaptadores

Todo lo del mundo exterior entra por puerto explícito y sale por `Result<T, E>` para lo
esperable (archivo faltante, progreso corrupto, fallo de almacenamiento); las excepciones
quedan para bugs. Los tres puertos:

- **Reloj** — `Clock` ya existe en `src/shared/clock.ts` (`systemClock`, `fixedClock`,
  `daysBetween`, `addDays`, `DAY_MS`). Se **reutiliza tal cual**; nunca se llama `Date.now()`
  en la capa de dominio.
- **Persistencia del progreso** — `ProgressRepository` **(a construir)**, firma en
  [`estructura.md` §4](../arquitectura/estructura.md#4-puertos-y-adaptadores).
- **Almacenamiento de artefactos** — `ArtifactStore` **(a construir)**, misma referencia.

---

## 2. Diseño por fase

### Fase 1 — Endurecer cimientos

Instala el andamiaje sin tocar la capa de dominio. Es prerrequisito bloqueante de la Fase 2.

#### MAPA DE REUSO

| Se reutiliza | Ruta exacta | Para |
|---|---|---|
| `ENGLISH`, `CONTENT_VERSION` | `src/areas/english/index.ts` | Primera entrada del registro de áreas |
| `ENGLISH_ACCEPTANCE` | `src/areas/english/acceptance/index.ts` | Manifiesto y política de aceptación por área |
| `validateArea` | `src/knowledge-space/index.ts` | Validación estructural E1–E16 / A1–A5 |
| `validateAcceptance` | `src/content-acceptance/index.ts` | Aceptación editorial en el registro |
| `formatValidationReport`, `hasValidationErrors` | `src/content-acceptance/report.ts` | Formateo del reporte y detección de errores |
| `systemClock`, `fixedClock` | `src/shared/clock.ts` | Inyección de reloj en `runValidation` (real vs. test) |
| `effectivePrerequisites`, `isActive` | `src/knowledge-space/index.ts` | Selección de ítems/aristas y `check-layout` |
| `nodeBottom`, `nodeTop`, `orthogonalPath`, `canvasSize`, `wrapTitle`, `GRID_X`, `GRID_Y`, `NODE_W`, `NODE_H` | `src/learning-tree/presentation/geometry.ts` | Bajo test en RF-1.3 |

#### QUÉ SE CONSTRUYE NUEVO

- **Registro de áreas** — `src/areas/registry.ts` **(a construir)**. Exporta
  `AREAS: readonly AreaRegistration[]`, única fuente de la lista de áreas (RF-1.1). Se evita
  el choque de nombre con el tipo existente `AreaRegistry` (vocabulario por área,
  `sourceKinds`/`evidenceTypes`) usando `AreaRegistration`:

  ```ts
  // src/areas/registry.ts  (a construir)
  import type { Area } from "../knowledge-space/index.js";
  import type { AcceptanceBundle } from "../content-acceptance/index.js"; // policy + manifest

  export type AreaRegistration = {
    readonly area: Area;
    readonly contentVersion: string;
    readonly acceptance: AcceptanceBundle;
  };

  export const AREAS: readonly AreaRegistration[] = [ENGLISH_REGISTRATION];
  ```

  `scripts/validate-content.ts` y `scripts/check-layout.ts` dejan de importar `ENGLISH`
  directamente y recorren `AREAS`. `runValidation(clock, write)` ya recibe el reloj inyectado:
  solo se cambia la construcción del arreglo `reports` para mapear sobre `AREAS` en vez del
  literal `ENGLISH`.

- **Selectores del árbol extraídos** — `src/learning-tree/presentation/selectors.ts`
  **(a construir)**. Se mueven `visibleItems(area, phaseId)` y `edgesFor(area, shown, state,
  selectedId)` (hoy embebidos y no exportados en `TreeCanvas.tsx`) más el tipo `Edge`.
  `TreeCanvas.tsx` los importa; el test los afirma sin montar React (RF-1.2).

- **Lógica de layout extraída** — `src/learning-tree/presentation/layout.ts` **(a construir)**.
  Se mueven `check(area)`, `boxesOf`, `verticalHits`, `horizontalHits` (hoy privados en
  `scripts/check-layout.ts`). El script queda como CLI delgado que importa `check` e imprime;
  la lógica pura se testea en vitest (RF-1.2).

- **Etiquetas de estado en español** — `src/learning-tree/presentation/labels.ts`
  **(a construir)**. `gateLabel(gate: Gate): string` → `Bloqueado / Disponible / En progreso /
  Dominado`; `retentionLabel(status: RetentionStatus): string`. Traduce el enum del **eje de
  acceso** para la interfaz (RF-1.4). Precedente de mensajes en español dentro del código:
  `src/progress/domain/integrity.ts` ya emite texto en español.

- **Primitiva de barra de progreso accesible** — `src/shared/ui/ProgressBar.tsx`
  **(a construir)**. Primitiva visual sin dominio (permitido en `shared/ui`); expone
  `role="progressbar"` con `aria-valuenow/min/max/valuetext`. La consumen `App.tsx` y el panel
  multi-área (RF-1.4, RF-2.6).

- **Hook de foco del panel** — `src/learning-tree/hooks/usePanelFocus.ts` **(a construir)**.
  Al abrir el panel traslada el foco a su interior; escucha `Escape` para cerrar y **devuelve
  el foco** al nodo que lo abrió (RF-1.4).

#### Interfaces (Fase 1)

```ts
// src/learning-tree/presentation/selectors.ts  (a construir)
export type Edge = {
  readonly key: string;
  readonly path: string;
  readonly satisfied: boolean;
  readonly soft: boolean;
  readonly touchesSelection: boolean;
};
export const visibleItems: (area: Area, phaseId: PhaseId) => readonly Item[];
export const edgesFor: (
  area: Area, shown: readonly Item[], state: KnowledgeState, selectedId: ItemId | undefined,
) => readonly Edge[];

// src/learning-tree/presentation/layout.ts  (a construir)
export const check: (area: Area) => readonly string[]; // cruces arista-sobre-nodo
```

#### Estrategia de tests (Fase 1)

- **Entorno de presentación (RNF-1.4).** Se agrega a `vite.config.ts` el bloque `test`:

  ```ts
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],        // @testing-library/jest-dom
    coverage: {
      provider: "v8",
      thresholds: { lines: 80, functions: 80, branches: 75, statements: 80 },
    },
  }
  ```

  Dependencias de desarrollo nuevas: `@vitest/coverage-v8`, `jsdom`,
  `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`
  (RNF-1.3, RNF-1.4).
- **Tests nuevos:** `selectors.test.ts` (fixture de área → ítems y aristas afirmables sin
  DOM, 1 válido + 1 inválido), `layout.test.ts` (cruce detectado vs. layout limpio),
  `geometry.test.ts` (RF-1.3: cada función geométrica con 1 válido y 1 inválido; el inválido
  clave es `wrapTitle` con **una sola palabra** más larga que `maxChars`), `registry.test.ts`
  (área registrada se valida / área ausente se reporta, RF-1.1), un test de interacción con
  `@testing-library` sobre el panel (Escape cierra y devuelve foco).
- **Corrección de `wrapTitle`.** Hoy una palabra única sobredimensionada **desborda**: la rama
  de truncado exige `second !== undefined`, que no ocurre con una sola palabra. Fix: truncar
  también el caso de línea única a `maxChars - 1` + `…`. El test inválido de RF-1.3 lo fija.

#### Accesibilidad — solución concreta por hallazgo del audit (RF-1.4)

| Hallazgo del audit | Solución concreta | Dónde |
|---|---|---|
| Panel sin focus management | `usePanelFocus`: al montar con ítem seleccionado, `focus()` al encabezado (o botón cerrar) | `hooks/usePanelFocus.ts` (a construir), `ItemDetail.tsx` |
| Sin `Escape` para cerrar | Listener `keydown` → `onClose()`; se limpia al desmontar | `hooks/usePanelFocus.ts` (a construir) |
| Foco perdido al cerrar | Guardar `document.activeElement` (o el nodo trigger) al abrir; `focus()` al cerrar | `hooks/usePanelFocus.ts` (a construir) |
| Barra de progreso sin rol | `ProgressBar` con `role="progressbar"`, `aria-valuenow={mastered}`, `aria-valuemin={0}`, `aria-valuemax={total}`, `aria-valuetext` | `shared/ui/ProgressBar.tsx` (a construir); reemplaza el `<div class="progress-bar">` de `App.tsx` |
| Contraste `--text-faint` #5a616d ≈ 2.9:1 (< AA 4.5) | Subir a `--text-faint: #7d8593` (≈ 4.9:1 sobre `--surface` #12151a; ≈ 5.3:1 sobre `--canvas` #0a0c0f) | `src/shared/ui/tokens.css` |
| Enum de estado en inglés en UI español | `gateLabel`/`retentionLabel` en `aria-label`/tooltip de `ItemNode` | `presentation/labels.ts` (a construir), `ItemNode.tsx` |

> Se agrega `tokens.test.ts` **(a construir)** que calcula el ratio de contraste y **falla**
> si `--text-faint` cae bajo 4.5:1 sobre `--surface`: la accesibilidad pasa a ser una regla
> que se rompe en rojo, no una nota.

#### Andamiaje de proceso (RNF-1.1, 1.2, 1.5, 1.6)

- **CI (RNF-1.1)** — `.github/workflows/ci.yml` **(a construir)**: en cada pull request corre
  `bun install --frozen-lockfile`, `bun run gate` (el script ya existe:
  `check → typecheck → test → validate:content → check:layout`) y `bun run build`.
- **`bun.lock` reproducible (RNF-1.2)** — quitar `bun.lock` de `.gitignore` (hoy en la línea
  6) y commitearlo. `--frozen-lockfile` en CI garantiza versiones idénticas.
- **Build que typechea (RNF-1.5)** — cambiar `"build"` de `"vite build"` a
  `"tsc --noEmit && vite build"` en `package.json`.
- **Pre-commit (RNF-1.6)** — `.githooks/pre-commit` **(a construir)** que invoca
  `bun run gate`, activado con `core.hooksPath` vía un script `"prepare": "git config
  core.hooksPath .githooks"`. Se evita agregar una dependencia de husky.

---

### Fase 2 — Hacer la aplicación real

Cablea la aplicación con progreso persistido real y elimina las rutas de datos muertas de
`App.tsx`. **No reescribe ninguna función de la capa de dominio** (RNF-2.1): todo se apoya en la capa de dominio
existente.

#### MAPA DE REUSO

| Se reutiliza | Ruta exacta | Para |
|---|---|---|
| `Progress`, `EvidenceSubmission`, `ReviewEvent`, `emptyProgress`, `PROGRESS_SCHEMA_VERSION`, `ArtifactReference` | `src/progress/domain/types.ts` | Forma persistida; artefactos referenciados |
| `checkIntegrity`, `IntegrityReport` | `src/progress/domain/integrity.ts` | Validación P1–P5 al cargar (RF-2.1) |
| `deriveMastery` | `src/progress/domain/mastery.ts` | Derivar lo dominado de las presentaciones (RF-2.4) |
| `masteredAt`, `failedAttempts` | `src/progress/domain/mastery.ts` | Entradas de `readRetention` |
| `readRetention`, `retentionStatus`, `computeRetentionState`, `DEFAULT_RETENTION` | `src/progress/domain/retention.ts` | Eje de retención (RF-2.5, RF-2.7) |
| `gate`, `newlyAvailable`, `outerFringe`, `phaseCompletion`, `currentPhase` | `src/knowledge-space/domain/state.ts` | Ejes de acceso, aperturas, porcentaje de fase |
| `effectiveCriticalityOf`, `normalise`, `criticalityOf` | `src/recommendation/domain/criticality.ts` | Criticidad para cuellos de botella (RF-2.8) |
| `recommend`, `Reason`, `RankingConfig`, `DEFAULT_RANKING` | `src/recommendation/domain/ranking.ts` | Recomendación; los `Reason` alimentan `reasons.ts` |
| `Clock`, `daysBetween`, `addDays` | `src/shared/clock.ts` | Retención y ritmo con reloj inyectado (RF-2.7) |

#### QUÉ SE CONSTRUYE NUEVO

- `src/shared/result/index.ts` **(a construir)** — tipo `Result<T, E>` y ayudantes
  (RNF-2.3). Sin dependencias de la capa de dominio.
- `src/progress/data/progress-repository.ts` **(a construir)** — el **puerto**.
- `src/progress/data/indexeddb-repository.ts` **(a construir)** — el **adaptador** IndexedDB.
- `src/progress/data/file-export.ts` **(a construir)** — **respaldo**: exportación firmada e
  importación (RF-2.3).
- `src/progress/data/artifact-store.ts` **(a construir)** — puerto `ArtifactStore`; adaptador
  `src/progress/data/indexeddb-artifact-store.ts` **(a construir)** (RF-2.2).
- `src/recommendation/domain/bottleneck.ts` **(a construir)** — cuellos de botella (RF-2.8).
- `src/recommendation/domain/reasons.ts` **(a construir)** — explicabilidad: `Reason` → texto
  español derivado (RF-2.8).
- `src/dashboard/presentation/Dashboard.tsx`, `AreaCard.tsx` **(a construir)** — panel
  multi-área (RF-2.6).
- `src/learning-tree/hooks/useAreaView.ts` **(a construir)** — ensambla los ejes reales para
  la interfaz y **elimina las rutas de datos muertas** de `App.tsx` (RF-2.5).
- `src/learning-tree/presentation/ReviewControl.tsx` **(a construir)** — registrar un evento
  de repaso (`solid/shaky/failed`) (RF-2.7).

#### Interfaces de puertos (coherentes con `estructura.md` §4)

```ts
// src/shared/result/index.ts  (a construir)
export type Result<T, E> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: E };
export const ok: <T>(value: T) => Result<T, never>;
export const err: <E>(error: E) => Result<never, E>;

// src/progress/data/progress-repository.ts  (a construir)
export type LoadError =
  | { readonly kind: "notFound" }
  | { readonly kind: "schemaMismatch"; readonly report: IntegrityReport } // P4 → no cargable
  | { readonly kind: "storageUnavailable"; readonly detail: string };
export type SaveError =
  | { readonly kind: "quotaExceeded" }
  | { readonly kind: "storageUnavailable"; readonly detail: string };

export type ProgressRepository = {
  // Firma exacta de estructura.md §4:
  readonly load: (areaId: AreaId) => Promise<Result<Progress, LoadError>>;
  readonly save: (progress: Progress) => Promise<Result<void, SaveError>>;
  readonly export: () => Promise<Blob>;
  // Extensión coherente con §4: RF-2.3 exige reimportar el respaldo firmado.
  readonly import: (file: Blob) => Promise<Result<Progress, LoadError>>;
};
```

`load` corre `checkIntegrity(area, progress)` (P1–P5): **reporta, no borra**; solo un P4
(desajuste de esquema) impide cargar (`loadable === false`); P1–P3/P5 se conservan y se
señalan, respetando `checkIntegrity` tal como está hoy.

```ts
// src/progress/data/artifact-store.ts  (a construir)
export type StoreError =
  | { readonly kind: "notFound" }
  | { readonly kind: "storageUnavailable"; readonly detail: string };

export type ArtifactStore = {
  // Firma exacta de estructura.md §4. Devuelve la ruta relativa persistida.
  readonly put: (ref: ArtifactReference, data: Blob) => Promise<Result<string, StoreError>>;
  readonly get: (relativePath: string) => Promise<Result<Blob, StoreError>>;
};
```

`ArtifactReference` **ya existe** (`src/progress/domain/types.ts`, exportado por
`src/progress/index.ts`): la variante `{ kind: "file"; relativePath }` obliga a rutas
**relativas a una raíz declarada** — nunca absolutas (RF-2.2).

```ts
// src/recommendation/domain/bottleneck.ts  (a construir)
export type Bottleneck = {
  readonly itemId: ItemId;
  readonly blocks: number;        // criticality efectiva (descendientes sin dominar)
  readonly retention: number;     // 0..1 del eje de retención
  readonly reason: Reason;        // reutiliza el tipo Reason de ranking.ts
};
export const bottlenecks: (input: RecommendationInput) => readonly Bottleneck[];

// src/recommendation/domain/reasons.ts  (a construir)
export const describeReason: (reason: Reason) => string; // texto español derivado
```

`bottlenecks` cruza `effectiveCriticalityOf` con `readRetention`, reutilizando la capa de dominio; la
razón es **derivada**, no un texto fijo (RF-2.8). `RecommendationInput`, `Reason` y `recommend`
ya existen en `src/recommendation/domain/ranking.ts`.

#### Cableado de los ejes reales (RF-2.5) — cómo mueren las rutas muertas

`App.tsx` hoy inicializa **vacíos**: `retention = new Map()`, `progressRatios = new Map()`,
`newlyAvailable = new Set()`. `useAreaView` **(a construir)** los reemplaza por valores
derivados del progreso real:

```ts
// src/learning-tree/hooks/useAreaView.ts  (a construir) — bosquejo
const { mastered, partial } = deriveMastery(area, progress);
const retention = new Map(area.items.map((it) => {
  const at = masteredAt(area, progress, it.id);
  const r  = readRetention(it.id, at, progress, failedAttempts(progress, it.id), clock);
  return [it.id, r.status];                       // RetentionStatus por ítem
}));
const progressRatios = evidenceRatio(area, progress); // presentaciones aceptadas / requisitos
const newlyAvailable = new Set(newlyAvailable_fn(area, prevState.current, mastered)); // diff
```

- `evidenceRatio(area, progress): ReadonlyMap<ItemId, number>` es una extensión menor de
  `src/progress/domain/mastery.ts` **(a construir)**: cuenta requisitos con presentación
  aceptada sobre el total, derivándolo de `progress.submissions`.
- `newlyAvailable(area, before, after)` **ya existe**; el hook guarda el estado previo en un
  `ref` para diferenciar aperturas entre renders.
- El reloj entra como `Clock` inyectado en el hook; nunca `Date.now()` en la capa de dominio (RF-2.7).

#### Flujo de presentación de evidencia y repaso (RF-2.4, RF-2.7)

- **Presentar evidencia:** se agrega un `EvidenceSubmission` a `progress.submissions` y se
  guarda vía `ProgressRepository.save`. El **eje de acceso** se **deriva** con
  `deriveMastery` + `gate`: `mastered` solo si **todos** los requisitos tienen presentación
  con `verification.outcome === "passed"`; con algunos pero no todos, `inProgress`; sin
  verificador satisfecho, nunca dominado. Nada de esto se guarda como estado.
- **Repaso:** se agrega un `ReviewEvent` a `progress.reviews` (se **acumulan**, no se pisa el
  anterior — `computeRetentionState` ordena y pliega el historial). La retención transita
  `fresh → fading → needsReview` por umbral (`retentionStatus`), y **no re-bloquea** el árbol:
  `gate`/`isEnabled` solo miran `state`, no la retención.

#### Panel multi-área (RF-2.6)

`Dashboard.tsx` recorre `AREAS` (registro de Fase 1), carga cada progreso con
`ProgressRepository.load(area.id)` y muestra por área
`phaseCompletion(area, currentPhase(area, mastered), mastered)`. Un ítem en `needsReview`
**sigue contando** como dominado en el porcentaje (la barra no retrocede sola —
`phaseCompletion` ya excluye el `phaseChallenge` del denominador y no mira retención); el
**desafío de fase** se muestra aparte como binario.

#### Estrategia de tests (Fase 2)

- **Ida y vuelta de serialización (RNF-2.2):** `serialize → deserialize → deepEqual` sobre
  `Progress`, y export→import con `deepEqual` (RF-2.3). Protege el dato irrecuperable.
- **Integridad P1–P5 (RF-2.1):** 1 caso válido y 1 inválido por regla, reutilizando
  `checkIntegrity`; verificar que un progreso corrupto **reporta y conserva**, no borra.
- **`ArtifactStore` (RF-2.2):** `put` luego `get` por ruta relativa devuelve el mismo
  contenido; una ruta absoluta se rechaza.
- **Capa de dominio nueva:** `bottleneck.test.ts` (ítem de criticidad alta con retención baja aparece;
  ítem irrelevante no) y `reasons.test.ts` (cada `Reason` produce su texto derivado).
- **Adaptador IndexedDB:** test de integración en `jsdom` con `fake-indexeddb` **(a
  construir como devDep)** para el round-trip real.
- **Reloj:** todos los tests de retención/ritmo usan `fixedClock` (determinismo).

---

### Fase 3 — Completar el currículum A2→C1

Autoría de contenido y cierre editorial. Arranca en paralelo con la Fase 2 (la autoría y el
contrato no dependen de la persistencia) y **cierra después de la Fase 1** (necesita el
registro de áreas para correr sobre el árbol completo).

#### MAPA DE REUSO

| Se reutiliza | Ruta exacta | Para |
|---|---|---|
| `Item`, `Source`, `Verifier`, `EvidenceRequirement`, `Phase`, `Lifecycle`, `isActive`, `isRetired` | `src/knowledge-space/domain/types.ts` | Forma de cada ítem autorado (RF-3.1) |
| `itemId`, `phaseId`, `requirementId`, `dimensionId`, `areaId` | `src/knowledge-space/domain/identifiers.ts` | Identificadores jerárquicos permanentes (RNF-3.2) |
| `validateArea` | `src/knowledge-space/index.ts` | E1–E16 / A1–A5 sobre el contrato (RF-3.2) |
| `validateAcceptance`, `report.ts` | `src/content-acceptance/index.ts` | Aceptación editorial C1–C11 (RF-3.3) |
| `outerFringe`, `newlyAvailable` | `src/knowledge-space/domain/state.ts` | Cobertura sin saltos, propiedad T1 (RNF-3.1) |
| `findCycle`, `redundantEdges`, `topologicalOrder` | `src/knowledge-space/domain/graph.ts` | Grafo sano en el árbol completo |
| `AREAS` (Fase 1) | `src/areas/registry.ts` (a construir en F1) | Correr todo sobre todas las áreas |

#### QUÉ SE CONSTRUYE NUEVO

- `src/areas/english/content/phase-02.ts … phase-NN.ts` **(a construir)** — ítems A2→C1 por
  fases; cada ítem con **fuente** (entrada EGP/EVP o nivel CEFR), ≥1 **requisito de
  evidencia** y su **verificador**; enunciado "puedo hacer X" (RF-3.1). Se integra
  `docs/curriculum/english-pre-a1-a1-catalog.md` (existe) como fuente.
- **Contrato de datos** `src/areas/english/content/from-tree-v1.ts` **(a construir)** —
  traduce `tree-v1/english-tree.json` (existe) a `readonly Item[]`, con validación tipada
  (RF-3.2):

  ```ts
  // src/areas/english/content/from-tree-v1.ts  (a construir)
  export type ContractError = { readonly path: string; readonly message: string };
  export const fromTreeV1: (raw: unknown) => Result<readonly Item[], readonly ContractError[]>;
  ```

  Falla de forma **explícita** ante datos que no respetan la forma del modelo; luego el
  resultado pasa `validateArea` (E1–E16) y las advertencias A1–A5.
- **Confianza editorial por fase** `src/content-acceptance/domain/trust.ts` **(a construir)** —
  `phaseTrust(area, phaseId, ...): ContentTrust` (`provisional | trusted`). `trusted` solo si
  todos los ítems activos de la fase son `trusted` **y** con evidencia aceptada, sus seis
  dimensiones están cubiertas, y el **desafío de fase** está aceptado y las cubre; en otro
  caso `provisional` (RF-3.3). La confianza editorial se mantiene **separada** del ciclo de
  vida (`active/retired`) y del progreso del aprendiz.

  > **Nota de autoría.** `ENGLISH` declara hoy **dos** dimensiones (`Gramática`, `Expresión
  > oral`). RF-3.3 exige **seis** dimensiones cubiertas por fase: ampliar `ENGLISH.dimensions`
  > es parte de la autoría A2→C1, no de la infraestructura.

#### Estrategia de tests (Fase 3)

- **Contrato (RF-3.2):** 1 caso válido (JSON conforme → `Item[]`) y 1 inválido (JSON
  malformado → `ContractError[]`).
- **Propiedad del grafo T1 (RNF-3.1):** en un árbol válido con ítems sin dominar,
  `outerFringe` **nunca** está vacía; dominar un ítem nunca la reduce salvo que cierre el área.
  Extiende `src/knowledge-space/domain/state.test.ts` reutilizando `outerFringe`/`newlyAvailable`.
- **Retiro (RNF-3.2):** un ítem `retired` conserva su progreso histórico (P5 lo señala sin
  borrar) y queda fuera de la frontera exterior (`outerFringe` filtra por `isActive`) y del
  denominador de porcentajes (`phaseCompletion` filtra por `isActive`).
- **Gate completo (RNF-3.3):** cada ítem autorado supera `biome check`, `tsc --noEmit`,
  `vitest run` y el validador de contenido; un ítem sin fuente, sin verificador o con ciclo
  (`findCycle`) bloquea el commit.

---

## 3. Riesgos, mitigaciones y costo de reversión

| # | Riesgo | Mitigación | Costo de revertir |
|---|---|---|---|
| R1 | Fuga de dependencias: un adaptador de `progress/data` importa de presentación o del reloj del sistema | Reglas de import de Biome en el `gate` (RNF-2.1); `Clock` inyectado, nunca `Date.now()` | **Bajo** — el puerto aísla el adaptador |
| R2 | Pérdida silenciosa del dato irrecuperable al serializar (`Map → {}`) | `Progress` ya usa arreglos; test round-trip obligatorio `serialize→deserialize→deepEqual` (RNF-2.2); exportación firmada de respaldo (RF-2.3) | **Bajo** — IndexedDB detrás de puerto |
| R3 | El árbol "miente": un ítem aparece dominado sin evidencia | Lo dominado, siempre **derivado** de `submissions` (`deriveMastery`); jamás persistido; P1–P5 reportan sin borrar | **Bajo** — no hay estado que revertir; se recalcula |
| R4 | Renombrar un `ItemId` publicado destruye el historial de progreso | Identificadores permanentes; evolución por **retiro** (`Lifecycle`), no por borrado; P5 conserva el progreso del ítem retirado | **Irreversible** — pensar despacio antes de publicar un ID |
| R5 | Prerrequisitos dejan de ser conjuntivos y se rompe T1/T2 | Conjuntivos por diseño (`effectivePrerequisites`); propiedad T1 bajo test (RNF-3.1) | **Alto** — ver `spec/validacion-arbol.md` §3 |
| R6 | La aceptación editorial infla el `gate` y lo vuelve lento | C1–C11 corren offline en el paso 4 del gate, agrupadas con límite de detalle; P1–P5 no se imprime en el gate | **Bajo** — es un validador determinista más |
| R7 | Contrato `tree-v1 → Item[]` acepta datos malformados en silencio | Contrato tipado que devuelve `Result<Item[], ContractError[]>` y falla explícito; 1 test válido + 1 inválido (RF-3.2) | **Bajo** — el contenido sigue siendo código, no base de datos |
| R8 | Deriva de accesibilidad (contraste, foco) reintroducida en un cambio futuro | `tokens.test.ts` falla bajo 4.5:1; test de interacción para Escape/foco; CI en cada PR (RNF-1.1) | **Bajo** — son tests y tokens |
| R9 | Instalaciones no reproducibles enmascaran fallos solo-en-CI | `bun.lock` commiteado + `--frozen-lockfile` en CI (RNF-1.2) | **Bajo** — un archivo versionado |

Alineado con [`estructura.md` §8](../arquitectura/estructura.md#8-decisiones-y-sus-reversas):
Vite, SVG propio, IndexedDB y contenido-como-código son **baratos** de revertir porque la
lógica no conoce el framework y el contenido está aislado del render; prerrequisitos
conjuntivos e `ItemId` permanentes son los dos que **no** lo son.

---

## 4. Diagrama de dependencias actualizado

Las flechas apuntan **hacia adentro**. En **negrita**, lo que agrega este roadmap.

```
  ┌───────────────────────── presentación ─────────────────────────┐
  │  learning-tree/presentation      **dashboard/presentation**     │
  │  (TreeCanvas, ItemDetail,        **(Dashboard, AreaCard)**       │
  │   **selectors, layout, labels,                                   │
  │    ReviewControl**)                                              │
  │  **learning-tree/hooks (usePanelFocus, useAreaView)**            │
  └───────┬─────────────────────────────────────────────┬───────────┘
          │                                              │
          ▼                                              ▼
   recommendation ──────────────┐              **areas/registry (AREAS)**
   (criticality, goal, ranking,  │                       │
    **bottleneck, reasons**)     │                       │
          │                      ▼                        │
          │              progress/domain                  │
          │   (mastery, retention, integrity, types)      │
          │                      ▲                         │
          │        **progress/data (a construir)**         │
          │   **ProgressRepository · IndexedDB adapter**   │
          │   **ArtifactStore · file-export (respaldo)**   │
          │                      │  importa de shared ─────┼──► **shared/result**
          ▼                      ▼                         ▼        (Result<T,E>)
   knowledge-space/domain  ◄──────────────────  content-acceptance
   (graph, state, types,          ▲             (validation C1–C11,
    validation, identifiers)      │              **trust.ts**)
        NO depende de nada        │                        │
                                  └── shared/clock (Clock) ─┘
                                      systemClock · fixedClock
```

- `knowledge-space/domain` sigue sin importar **nada** (ni React, ni reloj, ni persistencia).
- `progress/data` **(a construir)** solo importa de `progress/domain` y `shared` (RNF-2.1).
- `shared/result` **(a construir)** y `shared/clock` (existe) no dependen de nada de la capa de dominio.
- `dashboard/presentation` **(a construir)** vive en el anillo más exterior y consume
  `AREAS`, `ProgressRepository` y la capa de dominio; nunca al revés.
