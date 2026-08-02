# Tareas del roadmap

> **Versión:** 1 · **Estado:** propuesto · **Actualizado:** 2026-08-01
> El checklist de implementación. El "qué" vive en [`requirements.md`](./requirements.md);
> el "cómo" en [`design.md`](./design.md). Las rutas y símbolos citados o **existen hoy** en
> el repositorio, o llevan la marca **(a construir)** heredada del diseño.

## Cómo leer este documento

- Ordenado por **fase** (1 → 2 → 3) y dentro de cada fase por **slice** chico y verificable.
- Cada tarea tiene una casilla `[ ]`, un enunciado accionable, y la marca **(RED)** para el
  test que se escribe **primero** o **(GREEN)** para el código que lo hace pasar. Cuando una
  tarea no es de código (config, CI, autoría) va sin marca.
- **Regla TDD:** ninguna tarea GREEN se cierra sin su RED en verde; un caso válido y uno
  inválido por cada regla.
- Cada slice cierra con **Verificación** (el comando/gate que corre). Los comandos son los
  reales de `package.json`: `bun run gate` (`check → typecheck → test → validate:content →
  check:layout`), `bun run test`, `bun run typecheck`, `bun run build`, `bun run
  validate:content`, `bun run check:layout`.
- **Fase 1 primero** porque instala el andamiaje (CI + jsdom + cobertura) que las Fases 2 y 3
  necesitan para ser verificables. La Fase 3 arranca en paralelo con la Fase 2 pero **cierra
  después de la Fase 1** (necesita el registro de áreas). Ver [`requirements.md`
  §6](./requirements.md#6-dependencias-entre-fases).

---

## Fase 1 — Endurecer cimientos

> Instala el andamiaje sin tocar la capa de dominio. **Prerrequisito bloqueante de la Fase 2.**

### Slice 1.1 — Entorno de pruebas de presentación + cobertura (RNF-1.3, RNF-1.4)

- [ ] Agregar devDeps: `@vitest/coverage-v8`, `jsdom`, `@testing-library/react`,
      `@testing-library/user-event`, `@testing-library/jest-dom`.
- [ ] Crear `vitest.setup.ts` **(a construir)** que importe `@testing-library/jest-dom`.
- [ ] Agregar el bloque `test` a `vite.config.ts`: `environment: "jsdom"`, `setupFiles:
      ["./vitest.setup.ts"]`, `coverage: { provider: "v8", all: false, thresholds: { lines: 70,
      functions: 70, branches: 60, statements: 70 } }`. `all: false` + umbral inicial modesto
      para que los archivos aún sin test no arrastren la cobertura durante la Fase 1; el umbral
      definitivo (80/80/75/80 con `all: true`) se activa en el Cierre de la Fase 1.
- [ ] **(RED→GREEN)** Escribir un test mínimo de presentación que monte un componente en
      `jsdom` con `@testing-library/react`, confirmando que el entorno funciona.

**Verificación:** `bun run test` (con cobertura; el umbral no es 0).
**Bloquea a:** todos los slices con RED de presentación (1.4, 1.5, 1.6, 1.8) y las Fases 2–3.

### Slice 1.2 — Instalaciones reproducibles + build que typechea (RNF-1.2, RNF-1.5)

- [ ] Quitar `bun.lock` de `.gitignore` (hoy en la línea 6) y commitear `bun.lock`.
- [ ] Cambiar `"build"` de `"vite build"` a `"tsc --noEmit && vite build"` en `package.json`.

**Verificación:** `bun run build` (debe fallar ante un error de tipos).

### Slice 1.3 — Integración continua + pre-commit (RNF-1.1, RNF-1.6)

- [ ] Crear `.github/workflows/ci.yml` **(a construir)**: en cada pull request corre `bun
      install --frozen-lockfile`, `bun run gate` y `bun run build`.
- [ ] Crear `.githooks/pre-commit` **(a construir)** que invoca `bun run gate`.
- [ ] Agregar el script `"prepare": "git config core.hooksPath .githooks"` en `package.json`
      (sin dependencia de husky).

**Depende de:** 1.2 (`bun.lock` commiteado para `--frozen-lockfile`).
**Verificación:** `bun run gate` local; el workflow bloquea un PR que rompe una regla del gate.

### Slice 1.4 — Tests de `geometry.ts` + fix de `wrapTitle` (RF-1.3)

- [ ] **(RED)** Escribir `src/learning-tree/presentation/geometry.test.ts` **(a construir)**:
      1 válido + 1 inválido por función (`nodeBottom`, `nodeTop`, `orthogonalPath`,
      `canvasSize`, `wrapTitle`). El inválido clave: `wrapTitle` con **una sola palabra** más
      larga que `maxChars`.
- [ ] **(GREEN)** Corregir `wrapTitle` en `geometry.ts`: truncar también el caso de línea
      única a `maxChars - 1` + `…` (hoy la rama de truncado exige `second !== undefined`, que
      no ocurre con una sola palabra, y desborda).

**Depende de:** 1.1.
**Verificación:** `bun run test`.

### Slice 1.5 — Extraer selectores del árbol (RF-1.2)

- [ ] **(RED)** Escribir `src/learning-tree/presentation/selectors.test.ts` **(a construir)**
      con un fixture de área: `visibleItems` y `edgesFor` afirmables sin montar React (1
      válido + 1 inválido).
- [ ] **(GREEN)** Crear `src/learning-tree/presentation/selectors.ts` **(a construir)**
      moviendo `visibleItems(area, phaseId)`, `edgesFor(area, shown, state, selectedId)` y el
      tipo `Edge` (hoy embebidos y no exportados en `TreeCanvas.tsx`).
- [ ] **(GREEN)** `TreeCanvas.tsx` importa desde `selectors.ts` en vez de embeber la lógica.

**Depende de:** 1.1.
**Verificación:** `bun run test`, `bun run typecheck`.
**Bloquea a:** RF-2.5 (cableado limpio de `useAreaView`).

### Slice 1.6 — Extraer lógica de layout (RF-1.2)

- [ ] **(RED)** Escribir `src/learning-tree/presentation/layout.test.ts` **(a construir)**:
      cruce arista-sobre-nodo detectado vs. layout limpio.
- [ ] **(GREEN)** Crear `src/learning-tree/presentation/layout.ts` **(a construir)** moviendo
      `check(area)`, `boxesOf`, `verticalHits`, `horizontalHits` (hoy privados en
      `scripts/check-layout.ts`).
- [ ] **(GREEN)** `scripts/check-layout.ts` queda como CLI delgado que importa `check` e
      imprime.

**Depende de:** 1.1.
**Verificación:** `bun run test`, `bun run check:layout`.

### Slice 1.7 — Registro de áreas (RF-1.1)

- [ ] **(RED)** Escribir `src/areas/registry.test.ts` **(a construir)**: un área registrada se
      valida / un área ausente se reporta.
- [ ] **(GREEN)** Crear `src/areas/registry.ts` **(a construir)**: tipo `AreaRegistration` y
      `AREAS: readonly AreaRegistration[] = [ENGLISH_REGISTRATION]`, reusando `ENGLISH`,
      `CONTENT_VERSION` (`src/areas/english/index.ts`) y `ENGLISH_ACCEPTANCE`
      (`src/areas/english/acceptance/index.ts`).
- [ ] **(GREEN)** `scripts/validate-content.ts` recorre `AREAS` (mapear el arreglo `reports`
      sobre `AREAS`, no el literal `ENGLISH`); `runValidation(clock, write)` conserva el reloj
      inyectado.
- [ ] **(GREEN)** `scripts/check-layout.ts` recorre `AREAS` (sin literal `ENGLISH`).

**Depende de:** 1.6 (`check-layout` ya extraído), 1.1.
**Verificación:** `bun run validate:content`, `bun run check:layout`, `bun run test`.
**Bloquea a:** RF-2.6 (dashboard) y RF-3.3 (aceptación sobre el árbol completo).

### Slice 1.8 — Accesibilidad del panel y de la interfaz (RF-1.4)

- [ ] **(RED)** Escribir `labels.test.ts` **(a construir)** para `gateLabel`/`retentionLabel`.
- [ ] **(GREEN)** Crear `src/learning-tree/presentation/labels.ts` **(a construir)**:
      `gateLabel(gate)` → `Bloqueado / Disponible / En progreso / Dominado`;
      `retentionLabel(status)`.
- [ ] **(GREEN)** `ItemNode.tsx` usa `gateLabel`/`retentionLabel` en `aria-label`/tooltip (fin
      del enum en inglés dentro de la UI española).
- [ ] **(RED)** Escribir el test de `ProgressBar`: expone `role="progressbar"` con
      `aria-valuenow`, `aria-valuemin`, `aria-valuemax`, `aria-valuetext`.
- [ ] **(GREEN)** Crear `src/shared/ui/ProgressBar.tsx` **(a construir)**; reemplazar el `<div
      class="progress-bar">` de `App.tsx`.
- [ ] **(RED)** Escribir el test de interacción con `@testing-library` sobre el panel:
      `Escape` cierra y **devuelve el foco** al nodo que lo abrió; al abrir, el foco se
      traslada al interior.
- [ ] **(GREEN)** Crear `src/learning-tree/hooks/usePanelFocus.ts` **(a construir)** (foco al
      montar, listener `keydown` de `Escape` con limpieza al desmontar, restaurar foco al
      cerrar); cablear en `ItemDetail.tsx`.
- [ ] **(RED)** Escribir `tokens.test.ts` **(a construir)** que calcula el ratio de contraste
      y **falla** si `--text-faint` cae bajo 4.5:1 sobre `--surface`.
- [ ] **(GREEN)** Subir `--text-faint` a `#7d8593` (≈ 4.9:1 sobre `--surface`) en
      `src/shared/ui/tokens.css`.

**Depende de:** 1.1 (jsdom + `@testing-library`).
**Verificación:** `bun run test`, `bun run gate`.

### Cierre de la Fase 1

- [ ] Subir el umbral de cobertura a `80/80/75/80` con `all: true` en `vite.config.ts`, una vez
      aterrizados los tests de presentación de 1.4–1.8.
- [ ] **Cierre:** `bun run gate` y `bun run build` en verde. La Fase 2 queda habilitada.

---

## Fase 2 — Hacer la aplicación real

> Cablea el progreso persistido y elimina las rutas de datos muertas de `App.tsx`. **No
> reescribe ninguna función de la capa de dominio** (RNF-2.1). **Depende de la Fase 1 completa.**

### Slice 2.1 — `shared/result` (RNF-2.3)

- [ ] **(RED)** Escribir `result.test.ts` **(a construir)**: `ok(value)` y `err(error)`
      construyen las variantes discriminadas.
- [ ] **(GREEN)** Crear `src/shared/result/index.ts` **(a construir)**: `Result<T, E>`, `ok`,
      `err` (sin dependencias de la capa de dominio).

**Depende de:** Fase 1.
**Verificación:** `bun run test`.
**Bloquea a:** 2.2–2.6, 3.1 (todos usan `Result`).

### Slice 2.2 — Puerto `ProgressRepository` + serialización (RF-2.1, RNF-2.2, RNF-2.3)

- [ ] Extender `biome.json` con un override `noRestrictedImports` para `src/progress/data/**`
      (permite solo `progress/domain` y `shared`; deniega `react`/`react-dom` y rutas de
      presentación), replicando el patrón existente para `content-acceptance/domain`. Añadir el
      override equivalente para `src/recommendation/domain/**` y `src/dashboard/presentation/**`
      al crearlos (Slices 2.6 y 2.10). Sin esta regla, RNF-2.1 no es verificable.
- [ ] **(RED)** Escribir el test de ida y vuelta `serialize → deserialize → deepEqual` sobre
      `Progress` (arreglos, nunca `Map`).
- [ ] **(RED)** Escribir los tests de integridad P1–P5 reusando `checkIntegrity`: 1 válido + 1
      inválido por regla; un progreso corrupto **reporta y conserva, no borra**; solo P4
      (desajuste de esquema) impide cargar (`loadable === false`).
- [ ] **(RED)** Escribir el test: `load` de un progreso ausente devuelve `Result` de error
      (`{ kind: "notFound" }`), no una excepción.
- [ ] **(GREEN)** Crear `src/progress/data/progress-repository.ts` **(a construir)**:
      `LoadError`, `SaveError` y el puerto `ProgressRepository` (`load`/`save`/`export`/
      `import`), reusando `checkIntegrity`, `IntegrityReport`, `Progress` y
      `PROGRESS_SCHEMA_VERSION` de `progress/domain`.

**Depende de:** 2.1.
**Verificación:** `bun run test`.

### Slice 2.3 — Adaptador IndexedDB (RF-2.1, RNF-2.2)

- [ ] Agregar devDep `fake-indexeddb`.
- [ ] **(RED)** Escribir el test de integración en `jsdom` con `fake-indexeddb`: guardar y
      recuperar sobrevive la ida y vuelta (`deepEqual`).
- [ ] **(GREEN)** Crear `src/progress/data/indexeddb-repository.ts` **(a construir)**;
      persiste `schemaVersion` y `contentVersion`.

**Depende de:** 2.2, 1.1 (jsdom).
**Verificación:** `bun run test`.

### Slice 2.4 — Exportación firmada de respaldo (RF-2.3)

- [ ] **(RED)** Escribir el test `export → import` con `deepEqual`; el archivo exportado
      incluye `schemaVersion` y firma de integridad.
- [ ] **(GREEN)** Crear `src/progress/data/file-export.ts` **(a construir)** (exportación
      firmada + importación); cablear `import` en el puerto como capacidad de primer nivel.

**Depende de:** 2.2.
**Verificación:** `bun run test`.

### Slice 2.5 — `ArtifactStore` (RF-2.2)

- [ ] **(RED)** Escribir el test: `put` luego `get` por ruta relativa devuelve el mismo
      contenido; una ruta absoluta se rechaza.
- [ ] **(GREEN)** Crear `src/progress/data/artifact-store.ts` **(a construir)** (puerto,
      `StoreError`) reusando `ArtifactReference` (`{ kind: "file"; relativePath }`) de
      `src/progress/domain/types.ts`.
- [ ] **(GREEN)** Crear `src/progress/data/indexeddb-artifact-store.ts` **(a construir)** (el
      adaptador).

**Depende de:** 2.1, 2.3 (patrón IndexedDB).
**Verificación:** `bun run test`.

### Slice 2.6 — Cuellos de botella + explicabilidad (RF-2.8)

- [ ] **(RED)** Escribir `bottleneck.test.ts` **(a construir)**: un ítem de criticidad alta
      con retención baja aparece; un ítem irrelevante no.
- [ ] **(RED)** Escribir `reasons.test.ts` **(a construir)**: cada `Reason` produce su texto
      español **derivado**, no fijo.
- [ ] **(GREEN)** Crear `src/recommendation/domain/reasons.ts` **(a construir)**:
      `describeReason(reason): string`.
- [ ] **(GREEN)** Crear `src/recommendation/domain/bottleneck.ts` **(a construir)**: tipo
      `Bottleneck` y `bottlenecks(input)` cruzando `effectiveCriticalityOf` con
      `readRetention`; reusa `Reason`/`recommend` de `ranking.ts`.

**Depende de:** 2.1.
**Verificación:** `bun run test`.

### Slice 2.7 — Flujo de presentación de evidencia (RF-2.4)

- [ ] **(RED)** Escribir los tests del **eje de acceso** derivado: **todos** los requisitos
      con `verification.outcome === "passed"` → `mastered`; algunos pero no todos →
      `inProgress`; sin verificador satisfecho → nunca `mastered`.
- [ ] **(GREEN)** Implementar el flujo: agregar un `EvidenceSubmission` a
      `progress.submissions` y guardar vía `ProgressRepository.save`; el eje se **deriva** con
      `deriveMastery` + `gate` (nunca se guarda como estado).
- [ ] **(GREEN)** Cablear en `ItemDetail.tsx` la acción de presentar evidencia (artefacto vía
      `ArtifactStore` + requisito de evidencia + resultado del verificador).

**Depende de:** 2.2, 2.5.
**Verificación:** `bun run test`, `bun run gate`.

### Slice 2.8 — Cableado de los ejes reales / `useAreaView` (RF-2.5)

- [ ] **(RED)** Escribir el test de `evidenceRatio(area, progress)`: presentaciones aceptadas
      sobre requisitos (1 válido + 1 inválido).
- [ ] **(GREEN)** Extender `src/progress/domain/mastery.ts` con `evidenceRatio` derivado de
      `progress.submissions`.
- [ ] **(RED)** Escribir el test de `useAreaView`: `gate` y `retentionStatus` derivados por
      ítem (no arreglos vacíos); `newlyAvailable` por diff con el `ref` del estado previo.
- [ ] **(GREEN)** Crear `src/learning-tree/hooks/useAreaView.ts` **(a construir)** ensamblando
      `retention`, `progressRatios` y `newlyAvailable` reales con `Clock` inyectado (reusa
      `deriveMastery`, `masteredAt`, `readRetention`, `failedAttempts`, `newlyAvailable`).
- [ ] **(GREEN)** `App.tsx` consume `useAreaView`; **eliminar** las rutas de datos muertas
      (`retention = new Map()`, `progressRatios = new Map()`, `newlyAvailable = new Set()`).

**Depende de:** 2.2, 2.7, 1.1, 1.5 (selectores extraídos).
**Verificación:** `bun run test`, `bun run gate`.

### Slice 2.9 — Flujo de repaso y retención (RF-2.7)

- [ ] **(RED)** Escribir los tests con `fixedClock`: `retentionStatus` transita `fresh →
      fading → needsReview` por umbral; los `reviews` se **acumulan** (no se pisa el anterior);
      los dependientes de un ítem con retención caída **siguen habilitados** (la retención no
      re-bloquea el árbol).
- [ ] **(RED)** Escribir el test de interacción con `@testing-library` de `ReviewControl`: al
      registrar `solid/shaky/failed` se agrega un `ReviewEvent` a `progress.reviews` y se
      persiste vía `ProgressRepository.save`, sin pisar eventos previos.
- [ ] **(GREEN)** Crear `src/learning-tree/presentation/ReviewControl.tsx` **(a construir)**:
      registrar un `ReviewEvent` (`solid/shaky/failed`) en `progress.reviews` y guardar.

**Depende de:** 2.2, 2.8.
**Verificación:** `bun run test`.

### Slice 2.10 — Panel multi-área (RF-2.6)

- [ ] **(RED)** Escribir el test de `Dashboard`: cada área muestra `phaseCompletion` de su
      fase actual; un ítem en `needsReview` **sigue contando** como dominado; el **desafío de
      fase** se muestra aparte como binario.
- [ ] **(GREEN)** Crear `src/dashboard/presentation/AreaCard.tsx` **(a construir)** (avance de
      un área con `ProgressBar`).
- [ ] **(GREEN)** Crear `src/dashboard/presentation/Dashboard.tsx` **(a construir)**: recorre
      `AREAS`, carga cada progreso con `ProgressRepository.load(area.id)` y muestra
      `phaseCompletion(area, currentPhase(area, mastered), mastered)`.

**Depende de:** 2.2, 2.8, 1.7 (`AREAS`), 1.8 (`ProgressBar`).
**Verificación:** `bun run test`, `bun run gate`.

### Cierre de la Fase 2

- [ ] **Cierre:** `bun run gate` y `bun run build` en verde; `App.tsx` sin rutas de datos
      muertas.

---

## Fase 3 — Completar el currículum A2→C1

> Autoría de contenido y cierre editorial. **Arranca en paralelo con la Fase 2** (autoría y
> contrato no dependen de la persistencia) y **cierra después de la Fase 1** (necesita
> `AREAS`).

### Slice 3.1 — Contrato de datos `from-tree-v1` (RF-3.2)

- [ ] **(RED)** Escribir el test del contrato: 1 válido (JSON conforme → `Item[]`) y 1
      inválido (JSON malformado → `ContractError[]`).
- [ ] **(GREEN)** Crear `src/areas/english/content/from-tree-v1.ts` **(a construir)**:
      `ContractError` y `fromTreeV1(raw): Result<readonly Item[], readonly ContractError[]>`,
      traduciendo `tree-v1/english-tree.json`.
- [ ] **(GREEN)** El resultado del contrato pasa `validateArea` (E1–E16) y las advertencias
      A1–A5.

**Depende de:** 2.1 (`Result`). Puede arrancar en paralelo con la Fase 2.
**Verificación:** `bun run test`, `bun run validate:content`.

### Slice 3.2 — Confianza editorial por fase (RF-3.3)

- [ ] **(RED)** Escribir `trust.test.ts` **(a construir)**: una fase es `trusted` solo si
      todos sus ítems activos son `trusted` y con evidencia aceptada, sus **seis** dimensiones
      cubiertas, y su **desafío de fase** aceptado y cubriéndolas; en otro caso `provisional`.
      La confianza queda **separada** del ciclo de vida (`active`/`retired`) y del progreso.
- [ ] **(GREEN)** Crear `src/content-acceptance/domain/trust.ts` **(a construir)**:
      `phaseTrust(area, phaseId, ...): ContentTrust`.

**Depende de:** Fase 1 y el `content-acceptance` existente.
**Verificación:** `bun run test`.

### Slice 3.3 — Propiedad del grafo T1 (RNF-3.1)

- [ ] **(RED)** Extender `src/knowledge-space/domain/state.test.ts`: en un árbol válido con
      ítems sin dominar, `outerFringe` **nunca** está vacía; dominar un ítem nunca la reduce
      salvo que cierre el área (reusa `outerFringe`/`newlyAvailable`).

**Verificación:** `bun run test`.

### Slice 3.4 — Retiro sin borrado (RNF-3.2)

- [ ] **(RED)** Escribir el test: un ítem `retired` conserva su progreso histórico (P5 lo
      señala sin borrar), queda fuera de `outerFringe` (filtra por `isActive`) y del
      denominador de `phaseCompletion` (filtra por `isActive`); ningún identificador publicado
      se renombra.

**Verificación:** `bun run test`.

### Slice 3.5 — Autoría A2→C1 y cierre editorial (RF-3.1, RNF-3.3)

- [ ] Ampliar `ENGLISH.dimensions` de 2 a **seis** dimensiones (parte de la autoría, no de la
      infraestructura).
- [ ] Integrar `docs/curriculum/english-pre-a1-a1-catalog.md` como fuente.
- [ ] Autorar `src/areas/english/content/phase-02.ts … phase-NN.ts` **(a construir)**: cada
      ítem con **fuente** (entrada EGP/EVP o nivel CEFR), ≥1 **requisito de evidencia** y su
      **verificador**, y enunciado "puedo hacer X".
- [ ] Verificar el grafo sano del árbol completo con `findCycle`, `redundantEdges`,
      `topologicalOrder` (sin ciclos ni aristas redundantes).
- [ ] Correr la aceptación editorial C1–C11 sobre el árbol completo (agrega incidencias sin
      alterar E1–E16, A1–A5 ni P1–P5).

**Depende de:** 1.7 (`AREAS`), 3.1 (contrato), 3.2 (`trust`).
**Verificación:** `bun run gate` (`biome check`, `tsc --noEmit`, `vitest run`,
`validate:content`) sobre **todas** las áreas; un ítem sin fuente, sin verificador o con ciclo
bloquea el commit.

### Cierre de la Fase 3

- [ ] **Cierre:** `bun run gate` y `bun run build` en verde sobre el árbol completo A2→C1.

---

## Mapa de dependencias entre slices

- **1.1** habilita todo test de presentación (1.4, 1.5, 1.6, 1.8) y las Fases 2–3.
- **1.2** → **1.3** (lock commiteado para `--frozen-lockfile`).
- **1.5** (selectores) → **2.8** (cableado limpio de `useAreaView`).
- **1.7** (`AREAS`) → **2.10** (dashboard) y **3.5** (aceptación sobre el árbol completo).
- **1.8** (`ProgressBar`) → **2.10**.
- **2.1** (`Result`) → **2.2–2.6** y **3.1**.
- **2.2** (`ProgressRepository`) → **2.3, 2.4, 2.5, 2.7, 2.8, 2.9, 2.10**.
- **2.7** + **2.8** → **2.9** (repaso sobre progreso ya cableado).
- **3.1** + **3.2** → **3.5** (cierre editorial del árbol completo).
