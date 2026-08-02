# Requisitos del roadmap

> **Versión:** 1 · **Estado:** propuesto · **Actualizado:** 2026-08-01
> El "qué" del roadmap completo. El "cómo" vive en el documento de diseño.

Términos: [`../contexto/glosario.md`](../contexto/glosario.md).
Modelo: [`../spec/modelo-dominio.md`](../spec/modelo-dominio.md).
Arquitectura: [`../arquitectura/estructura.md`](../arquitectura/estructura.md).

## Índice

1. [Contexto y objetivo](#1-contexto-y-objetivo)
2. [Alcance](#2-alcance)
3. [Requisitos por fase](#3-requisitos-por-fase)
4. [Restricciones y decisiones ya tomadas](#4-restricciones-y-decisiones-ya-tomadas)
5. [Fuera de alcance](#5-fuera-de-alcance)
6. [Dependencias entre fases](#6-dependencias-entre-fases)

---

## 1. Contexto y objetivo

El sistema es un sistema operativo de aprendizaje personal cuyo objetivo declarado es
preparar al aprendiz para la beca MEXT (Japón). Modela el conocimiento de cada área
—Inglés, Japonés, Matemáticas, y las que se agreguen— como un árbol de aprendizaje con
rigor real, no como un curso ni una lista de tareas.

El núcleo del sistema es el **principio de honestidad**: un ítem se **domina** solo cuando
cada **requisito de evidencia** tiene una **presentación de evidencia** aceptada por su
**verificador**. El tiempo dedicado no domina. *Un árbol que miente es peor que no tener
árbol.* La base teórica es Knowledge Space Theory (Doignon y Falmagne, 1985); *"no quiero
saltos"* se formaliza como un **learning space** bien graduado.

Hoy el modelo y la capa de dominio están sanos, sin ciclos y testeados, pero la aplicación
no está viva: `App.tsx` cablea **retención**, porcentajes y `newlyAvailable` con arreglos
vacíos (rutas de datos muertas), no hay persistencia real del progreso, no hay CI, y el
árbol autorado cubre solo la Fase 1 de Inglés. Este roadmap cierra esas deudas sin
reconstruir lo que ya funciona.

---

## 2. Alcance

El roadmap se ejecuta en **tres fases secuenciadas**:

- **Fase 1 — Endurecer cimientos.** Andamiaje de calidad: integración continua, bloqueo de
  dependencias reproducible, cobertura con umbral real, entorno de pruebas de presentación,
  accesibilidad del panel de detalle, build que verifica tipos, registro de áreas, gancho
  de pre-commit, y extracción de la lógica de grafo/geometría a módulos testeables.
- **Fase 2 — Hacer la aplicación real.** Persistencia del progreso por puerto y adaptador,
  almacenamiento de artefactos, exportación firmada de respaldo, flujo de presentación de
  evidencia, cableado de los ejes calculados reales en la interfaz (eliminar las rutas de
  datos muertas), panel multi-área, flujo de repaso y retención, y recomendación con
  cuellos de botella explicables.
- **Fase 3 — Completar el currículum A2→C1.** Pipeline de autoría por fases con fuentes
  CEFR/Cambridge (EGP/EVP), contrato de datos entre el árbol autorado y la aplicación, y
  ejecución de la aceptación editorial C1–C11 sobre el árbol completo.

Cada requisito lleva un identificador estable (`RF-<fase>.<n>` funcional, `RNF-<fase>.<n>`
no funcional). Los identificadores no se reciclan.

---

## 3. Requisitos por fase

### Fase 1 — Endurecer cimientos

#### RF-1.1 — Registro de áreas

**El sistema DEBE** procesar todas las áreas desde un registro único, no con el área Inglés
codificada a mano en los scripts.

**COMO** mantenedor **QUIERO** que la validación recorra un registro de áreas **PARA**
sumar un área nueva sin editar `scripts/validate-content.ts` ni `scripts/check-layout.ts`.

- **Dado** un registro que contiene solo Inglés, **cuando** se agrega una segunda área al
  registro, **entonces** ambos scripts la validan sin ningún cambio de código.
- Checklist:
  - [ ] No queda ningún literal del identificador de un área codificado en los scripts.
  - [ ] El registro es la única fuente de la lista de áreas.
  - [ ] Un caso válido (área registrada, se valida) y uno inválido (área no registrada, se
        reporta) están cubiertos por tests.

#### RF-1.2 — Lógica de grafo y layout extraída y testeable

**El sistema DEBE** exponer la lógica de selección del árbol (hoy embebida en
`TreeCanvas.tsx` como `visibleItems` y `edgesFor`) y la lógica de `scripts/check-layout.ts`
como funciones puras exportadas.

- **Dado** un fixture de área, **cuando** se invoca la selección de ítems visibles y de
  aristas, **entonces** el resultado se puede afirmar sin montar React ni el DOM.
- Checklist:
  - [ ] `visibleItems` y `edgesFor` viven fuera del componente y se importan.
  - [ ] `check-layout` exporta su lógica de comprobación además de su ejecución CLI.
  - [ ] Un caso válido y uno inválido por función extraída.

#### RF-1.3 — Tests de `geometry.ts`

**El sistema DEBE** cubrir con tests `geometry.ts`, crítico para `check-layout`, incluyendo
el caso hoy sin manejar en `wrapTitle`.

- **Dado** un título de una sola palabra más larga que el ancho disponible, **cuando**
  `wrapTitle` la procesa, **entonces** la parte o trunca en vez de desbordar (caso inválido
  que hoy falla).
- Checklist:
  - [ ] Un caso válido (título multipalabra que envuelve normalmente) y uno inválido
        (palabra única sobredimensionada) por cada función geométrica.

#### RF-1.4 — Accesibilidad del panel de detalle y de la interfaz

**El sistema DEBE** hacer accesible el panel de detalle del ítem y los indicadores de
progreso.

**COMO** aprendiz que navega con teclado **QUIERO** cerrar el panel y no perder el foco
**PARA** operar el árbol sin ratón.

- **Dado** el panel de detalle abierto, **cuando** el aprendiz presiona `Escape`,
  **entonces** el panel se cierra y el foco vuelve al nodo que lo abrió.
- **Dado** el panel recién abierto, **entonces** el foco se traslada a su interior (focus
  management).
- **Dado** un indicador de porcentaje de fase, **entonces** expone `role="progressbar"` con
  `aria-valuenow`, `aria-valuemin` y `aria-valuemax`.
- Checklist:
  - [ ] El contraste del texto atenuado alcanza al menos 4.5:1 (WCAG AA); el valor actual
        (~2.9:1) queda descartado.
  - [ ] Los estados del **eje de acceso** se muestran traducidos al español en la interfaz
        (Bloqueado / Disponible / En progreso / Dominado), no con el código en inglés.

#### RNF-1.1 — Integración continua

**El sistema DEBE** correr el quality gate y el build en cada pull request de forma
automática.

- **Dado** un pull request que rompe una regla del gate, **cuando** corre CI, **entonces**
  el pull request queda bloqueado.
- Checklist:
  - [ ] Existe workflow en `.github/workflows/`.
  - [ ] Ejecuta `biome check`, `tsc --noEmit`, `vitest run` y el validador de contenido.

#### RNF-1.2 — Instalaciones reproducibles

**El sistema DEBE** versionar el archivo de bloqueo de dependencias (`bun.lock`).

- **Dado** un clon limpio, **cuando** se instala, **entonces** se resuelven exactamente las
  mismas versiones.
- Checklist:
  - [ ] `bun.lock` deja de estar en `.gitignore` y queda commiteado.

#### RNF-1.3 — Cobertura con umbral real

**El sistema DEBE** medir cobertura y fallar el gate por debajo de un umbral mayor que cero.

- **Dado** un cambio que baja la cobertura por debajo del umbral, **cuando** corre la suite,
  **entonces** el gate falla.
- Checklist:
  - [ ] `@vitest/coverage-v8` instalado y configurado.
  - [ ] Umbral configurado con un valor real, no 0.

#### RNF-1.4 — Entorno de pruebas de presentación

**El sistema DEBE** proveer un entorno de pruebas para la capa de presentación.

- **Dado** un componente de presentación, **cuando** se lo testea, **entonces** se monta en
  `jsdom` y se interactúa con `@testing-library/react`.
- Checklist:
  - [ ] `vite.config.ts` declara bloque `test` con entorno `jsdom`.
  - [ ] `@testing-library/react` disponible; al menos un test de interacción existe.

#### RNF-1.5 — Build que verifica tipos

**El sistema DEBE** verificar tipos como parte del build.

- **Dado** un error de tipos, **cuando** se corre el build, **entonces** el build falla.
- Checklist:
  - [ ] El script de build ejecuta `tsc --noEmit` antes de `vite build`.

#### RNF-1.6 — Gancho de pre-commit

**El sistema DEBE** correr el quality gate antes de cada commit local.

- **Dado** un cambio que viola una regla del gate, **cuando** se intenta commitear,
  **entonces** el commit se rechaza.
- Checklist:
  - [ ] Gancho de pre-commit instalado que invoca el script `gate`.

---

### Fase 2 — Hacer la aplicación real

#### RF-2.1 — Persistencia del progreso (puerto + adaptador IndexedDB)

**El sistema DEBE** construir el puerto `ProgressRepository` y su adaptador IndexedDB
(`src/progress/data/`, hoy inexistente), con validación de integridad P1–P5 al cargar.

**COMO** aprendiz **QUIERO** que mi progreso persista entre sesiones **PARA** no perder el
único dato irrecuperable del sistema.

- **Dado** un progreso guardado, **cuando** se recarga la aplicación, **entonces** `load`
  devuelve un `Result` con el mismo progreso (ida y vuelta de serialización con `deepEqual`).
- **Dado** un progreso corrupto, **cuando** se carga, **entonces** el validador de
  integridad P1–P5 reporta las incidencias, **no borra**, y el flujo devuelve un `Result`.
- Checklist:
  - [ ] `Progress` se serializa como arreglos, nunca como `Map` (evita pérdida silenciosa).
  - [ ] Se persisten `schemaVersion` y `contentVersion`.
  - [ ] Un caso válido y uno inválido por cada regla P1–P5.

#### RF-2.2 — Almacenamiento de artefactos

**El sistema DEBE** construir el puerto `ArtifactStore` y su adaptador, con rutas siempre
relativas a una raíz declarada.

- **Dado** un artefacto guardado con `put`, **cuando** se lo recupera con `get` por su ruta
  relativa, **entonces** se obtiene el mismo contenido.
- Checklist:
  - [ ] Ninguna ruta absoluta se persiste (una ruta absoluta se rompe al cambiar de máquina).
  - [ ] `put`/`get` devuelven `Result`.

#### RF-2.3 — Exportación firmada de respaldo

**El sistema DEBE** exportar el progreso a un archivo firmado con la versión de esquema, y
poder reimportarlo.

**COMO** aprendiz **QUIERO** un respaldo del progreso **PARA** resguardar lo único que se
pierde de verdad.

- **Dado** un progreso, **cuando** se exporta y luego se reimporta, **entonces** el
  resultado es igual al original (`deepEqual`).
- Checklist:
  - [ ] El archivo exportado incluye `schemaVersion` y firma de integridad.
  - [ ] La exportación es una capacidad de primer nivel del puerto, no un extra opcional.

#### RF-2.4 — Flujo de presentación de evidencia

**El sistema DEBE** permitir al aprendiz registrar una presentación de evidencia (artefacto
+ requisito de evidencia + resultado del verificador) y derivar el **eje de acceso** de ahí.

- **Dado** un ítem disponible con requisitos de evidencia, **cuando** el aprendiz presenta
  evidencia aceptada para **todos** sus requisitos, **entonces** su eje de acceso pasa a
  `mastered`.
- **Dado** un ítem con algunas presentaciones aceptadas pero no todas, **entonces** su eje
  de acceso es `inProgress`.
- **Dado** un requisito sin verificador satisfecho, **entonces** no puede marcarse como
  dominado.
- Checklist:
  - [ ] Lo dominado de un ítem se **deriva** de sus presentaciones; nunca se guarda como
        estado.

#### RF-2.5 — Cableado de los ejes reales en la interfaz

**El sistema DEBE** alimentar la interfaz con el **eje de acceso**, el **eje de retención**
y la recomendación calculados a partir del progreso real, eliminando las rutas de datos
muertas de `App.tsx`.

- **Dado** un progreso real cargado, **cuando** se rendea el árbol, **entonces** los nodos
  muestran su `gate` y su `retentionStatus` derivados, no arreglos vacíos.
- Checklist:
  - [ ] `App.tsx` deja de pasar `retention`, porcentajes y `newlyAvailable` vacíos.
  - [ ] Los ejes se calculan reutilizando las funciones existentes de la capa de dominio
        (`gate`, `retentionStatus`, `newlyAvailable`, `phaseCompletion`).

#### RF-2.6 — Panel multi-área

**El sistema DEBE** presentar un panel principal con el progreso de cada área.

**COMO** aprendiz **QUIERO** ver mis áreas y su avance de un vistazo **PARA** orientarme sin
abrir cada árbol.

- **Dado** varias áreas con progreso, **cuando** se abre el panel, **entonces** cada área
  muestra el porcentaje de su **fase actual** vía `phaseCompletion`.
- Checklist:
  - [ ] El panel vive en `src/dashboard/presentation/` (a construir).
  - [ ] Un ítem en `needsReview` sigue contando como dominado en el porcentaje (la barra no
        retrocede sola); el **desafío de fase** se muestra aparte como binario.

#### RF-2.7 — Flujo de repaso y retención

**El sistema DEBE** registrar eventos de repaso y derivar el **eje de retención** con el
reloj inyectado.

- **Dado** un ítem dominado y tiempo transcurrido desde el último repaso, **cuando** se
  evalúa la retención con el reloj, **entonces** su `retentionStatus` transita
  `fresh → fading → needsReview` según el umbral.
- **Dado** un ítem raíz con retención caída, **entonces** sus dependientes **siguen
  habilitados** (la retención no re-bloquea el árbol).
- Checklist:
  - [ ] Los eventos de repaso se acumulan; no se pisa el repaso anterior.
  - [ ] El reloj entra como puerto `Clock`; nunca se llama `Date.now()` en la capa de
        dominio.

#### RF-2.8 — Recomendación con cuellos de botella explicables

**El sistema DEBE** construir `bottleneck.ts` y `reasons.ts` (hoy inexistentes) para señalar
qué reforzar y por qué.

**COMO** aprendiz **QUIERO** que el sistema me diga *"reforzá esto porque bloquea otras
cosas"* **PARA** invertir el esfuerzo donde más rinde para el objetivo.

- **Dado** un ítem de criticidad alta con retención baja o repasos malos, **cuando** se
  calculan los cuellos de botella, **entonces** aparece en la lista con una razón explícita.
- Checklist:
  - [ ] La recomendación cruza `criticality` con retención/repaso, reutilizando la capa de dominio.
  - [ ] Cada cuello de botella lleva una explicación derivada, no un texto fijo.

#### RNF-2.1 — Reutilización de la capa de dominio y regla de dependencias

**El sistema DEBE** implementar la Fase 2 reutilizando la capa de dominio existente y
respetando la regla de dependencias (flechas hacia adentro).

- **Dado** el código de `progress/data`, **cuando** corre Biome, **entonces** solo importa
  de `progress/domain` y `shared`; cualquier violación falla el gate.
- Checklist:
  - [ ] Ninguna función de la capa de dominio se reescribe; se extienden puertos existentes.

#### RNF-2.2 — Tests de integración del adaptador

**El sistema DEBE** cubrir los adaptadores de persistencia con tests de integración reales.

- **Dado** el adaptador IndexedDB, **cuando** se guarda y se recupera, **entonces** el
  resultado sobrevive la ida y vuelta de serialización.
- Checklist:
  - [ ] Test de round-trip `serialize → deserialize → deepEqual`.

#### RNF-2.3 — Manejo de errores con `Result`

**El sistema DEBE** usar `Result<T, E>` para los errores esperables (archivo faltante,
progreso corrupto, fallo de almacenamiento) y reservar excepciones para bugs.

- **Dado** un archivo de progreso ausente, **cuando** se carga, **entonces** se devuelve un
  `Result` de error, no una excepción.
- Checklist:
  - [ ] `src/shared/result/` construido y usado por los puertos.

---

### Fase 3 — Completar el currículum A2→C1

#### RF-3.1 — Pipeline de autoría por fases con fuentes CEFR/Cambridge

**El sistema DEBE** autorar los ítems de A2 a C1 por fases, con fuentes canónicas
CEFR/Cambridge (EGP/EVP), integrando `docs/curriculum/english-pre-a1-a1-catalog.md`.

- **Dado** un ítem nuevo, **cuando** se lo autora, **entonces** declara **fuente** (entrada
  de EGP/EVP o nivel CEFR), al menos un **requisito de evidencia** y su **verificador**.
- Checklist:
  - [ ] Cada ítem es una competencia con **enunciado** "puedo hacer X", no un título suelto.
  - [ ] El catálogo pre-A1/A1 queda integrado como fuente.

#### RF-3.2 — Contrato de datos entre el árbol autorado y la aplicación

**El sistema DEBE** definir un contrato tipado y validado que traduzca el árbol autorado
(`tree-v1/`) a `Item[]` consumible por la aplicación.

- **Dado** los datos de `tree-v1/`, **cuando** se cargan por el contrato, **entonces** pasan
  la validación de contenido E1–E16 y las advertencias A1–A5.
- Checklist:
  - [ ] El contrato falla de forma explícita ante datos que no respetan la forma del modelo.
  - [ ] Un caso válido y uno inválido del contrato bajo test.

#### RF-3.3 — Aceptación editorial C1–C11 sobre el árbol completo

**El sistema DEBE** correr la aceptación editorial C1–C11 sobre el árbol A2→C1 y derivar la
**confianza editorial** por fase.

- **Dado** el árbol completo, **cuando** corre la aceptación, **entonces** el reporte agrega
  las incidencias C1–C11 sin alterar E1–E16, A1–A5 ni P1–P5.
- **Dado** una fase, **entonces** su confianza editorial es `trusted` solo si todos sus
  ítems activos son `trusted` y con evidencia aceptada, sus seis dimensiones están cubiertas,
  y su **desafío de fase** está aceptado y las cubre; en otro caso es `provisional`.
- Checklist:
  - [ ] La confianza editorial se mantiene separada del ciclo de vida (`active`/`retired`) y
        del progreso del aprendiz.

#### RNF-3.1 — Cobertura curricular sin saltos

**El sistema DEBE** cubrir A2→C1 como un **learning space** bien graduado.

- **Dado** un árbol válido con ítems sin dominar, **cuando** se calcula la **frontera
  exterior**, **entonces** nunca está vacía; y dominar un ítem nunca la reduce salvo que
  cierre el área.
- Checklist:
  - [ ] La propiedad del grafo (traducción del teorema T1) está bajo test.

#### RNF-3.2 — Identificadores permanentes y retiro

**El sistema DEBE** usar identificadores jerárquicos permanentes para el contenido nuevo y
retirar en vez de borrar.

- **Dado** un ítem publicado, **cuando** deja de ser válido, **entonces** se marca
  `retired` (no se renombra ni se borra su identificador).
- Checklist:
  - [ ] Ningún identificador publicado se renombra.
  - [ ] Un ítem `retired` conserva su progreso histórico y queda fuera de la frontera
        exterior y del denominador de porcentajes.

#### RNF-3.3 — Todo el contenido nuevo pasa el quality gate

**El sistema DEBE** hacer que cada ítem autorado supere el quality gate completo.

- **Dado** un ítem sin **fuente**, sin **verificador** o con dependencia circular, **cuando**
  se intenta commitear, **entonces** el gate lo bloquea.
- Checklist:
  - [ ] `biome check`, `tsc --noEmit`, `vitest run` y el validador de contenido pasan sobre
        todas las áreas.

---

## 4. Restricciones y decisiones ya tomadas

Estas decisiones son entradas del roadmap, no cuestiones abiertas.

- **Idioma.** Documentos e interfaz en español con los términos exactos del glosario;
  identificadores, tipos, rutas y código en inglés.
- **No se reconstruye la capa de dominio.** Está sana, sin ciclos y testeada. Se reutiliza y
  se extienden los puertos existentes; nunca se reescribe.
- **Los estados se calculan, nunca se guardan.** El **eje de acceso**, el **eje de
  retención** y el **eje de visibilidad** se derivan del contenido, el progreso y el reloj.
- **Identificadores permanentes.** Nunca se renombran; el contenido evoluciona por retiro,
  no por borrado.
- **Contenido como código, progreso aparte.** El árbol vive versionado en git; el progreso
  vive en IndexedDB y es el único dato irrecuperable, respaldado por exportación firmada.
- **El progreso se serializa como arreglos**, nunca como `Map`.
- **`schemaVersion`/`contentVersion` + validador de integridad P1–P5** al cargar el progreso.
- **El reloj es un puerto inyectado** (`Clock`); nunca se llama `Date.now()` en la capa de
  dominio.
- **`Result<T, E>`** para errores esperables; excepciones solo para bugs.
- **TDD.** Un caso válido y uno inválido por cada regla.
- **Quality gate.** Todo cambio pasa el gate completo; un error pedagógico bloquea igual que
  un error de tipos.

---

## 5. Fuera de alcance

Del modelo de dominio (§9) y del alcance elegido:

- **No es una plataforma de contenidos.** No aloja explicaciones ni material de estudio.
- **No evalúa automáticamente.** El rigor lo aporta el **verificador** declarado, no un
  corrector integrado.
- **No es multiusuario.** Un solo aprendiz.
- **No planifica el tiempo.** Responde qué estudiar, no cuándo.
- **No se migra a Next.js** ni se adopta una librería de grafos: la carcasa Vite + SVG
  propio se mantiene.
- **No se migra el contenido a base de datos.** El contenido sigue siendo código.
- **No se cablea e2e con puppeteer** en este roadmap (la dependencia existe pero no se
  integra); las pruebas de presentación se limitan a interacción con `@testing-library`.
- **No se renombran ni reciclan identificadores** existentes.

---

## 6. Dependencias entre fases

- **Fase 1 → Fase 2 (bloqueante).** La Fase 2 depende del andamiaje que instala la Fase 1: el
  cableado real de los ejes exige el entorno `jsdom` + `@testing-library` (RNF-1.4) y la
  cobertura con umbral (RNF-1.3) para verificar la presentación; los adaptadores nuevos
  (RF-2.1, RF-2.2) exigen CI en pull requests (RNF-1.1) y el gancho de pre-commit (RNF-1.6)
  para no regresar. La extracción de la lógica de grafo (RF-1.2) es requisito previo (bloqueante) del
  cableado limpio de RF-2.5.
- **Fase 3 (paralelo parcial).** La autoría de contenido (RF-3.1) y el contrato de datos
  (RF-3.2) no dependen de la persistencia de la Fase 2 y pueden avanzar en paralelo desde el
  inicio. Sí dependen de la Fase 1 en un punto: la ejecución de la aceptación editorial
  C1–C11 en el gate (RF-3.3) y la cobertura curricular (RNF-3.1) requieren el **registro de
  áreas** (RF-1.1) para correr sobre el árbol completo sin codificar el área a mano. Por eso
  la Fase 3 arranca en paralelo con la Fase 2 pero cierra después de la Fase 1.
