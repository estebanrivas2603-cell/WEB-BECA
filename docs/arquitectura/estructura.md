# Arquitectura

> **Versión:** 2 · **Estado:** aprobado · **Actualizado:** 2026-07-31

Cómo se organiza el código y qué puede depender de qué.

Términos: [`../contexto/glosario.md`](../contexto/glosario.md).

## Índice

1. [Stack](#1-stack)
2. [Estructura de carpetas](#2-estructura-de-carpetas)
3. [Regla de dependencias](#3-regla-de-dependencias)
4. [Puertos y adaptadores](#4-puertos-y-adaptadores)
5. [El contenido es código](#5-el-contenido-es-código)
6. [Estrategia de tests](#6-estrategia-de-tests)
7. [Quality gate](#7-quality-gate)
8. [Decisiones y sus reversas](#8-decisiones-y-sus-reversas)

---

## 1. Stack

| Capa | Elección |
|---|---|
| Lenguaje | TypeScript estricto — sin `any`, retornos explícitos |
| Runtime y gestor | Bun |
| Build y dev | **Vite** + React |
| Lint y formato | Biome |
| Tests | Vitest |
| Persistencia | IndexedDB vía adaptador, con exportación a archivo |
| Render del árbol | SVG propio |

### Por qué Vite y no Next.js

Esta es una aplicación **local-first, de un solo aprendiz, sin servidor**. El contenido es
estático y el progreso vive en el dispositivo.

Next.js aporta renderizado en servidor, componentes de servidor, rutas de API y un modelo de
datos distribuido. Nada de eso se usa acá, y todo eso hay que sortearlo. Vite arranca en
milisegundos y no exige justificar por qué no se usa la mitad del framework.

> Es una decisión barata de revertir: la lógica vive en módulos de TypeScript puro sin
> dependencias de framework. Migrar a Next.js sería reescribir la carcasa, no el sistema.
> Ver [§8](#8-decisiones-y-sus-reversas).

### Por qué SVG propio y no una librería de grafos

Las librerías de grafos resuelven el problema que **no** tenemos —calcular posiciones— y
estorban en el que sí tenemos: control estético total.

Nuestras posiciones se escriben a mano en el contenido, como en un árbol de foco de Hearts of
Iron IV. Lo que hace falta es dibujar con precisión, y para eso SVG directo es más simple que
pelear con los estilos de una librería.

Lo único que se gana con librería es panorámica y zoom, que son unas cuarenta líneas.

---

## 2. Estructura de carpetas

Screaming Architecture: la carpeta grita el dominio, no el tipo de archivo.

```
src/
  knowledge-space/          ← el corazón. KST puro.
    domain/
      identifiers.ts        tipos branded
      item.ts
      knowledge-state.ts
      fringe.ts             frontera exterior e interior
      gate.ts               eje de acceso
      reveal.ts             eje de visibilidad
      graph.ts              orden topológico, alcanzabilidad, reducción transitiva
      validation/
        content.ts          E1–E16
        warnings.ts         A1–A5
    index.ts                API pública del módulo

  content-acceptance/       ← aceptación editorial offline
    domain/                 C1–C7, C10, C11 y sus políticas
    report.ts               adaptador determinista E/A/C

  progress/
    domain/
      submission.ts
      mastery.ts            derivación del dominio
      retention.ts          decaimiento y estabilidad
      review.ts
      integrity.ts          P1–P5
    data/
      progress-repository.ts        puerto
      indexeddb-repository.ts       adaptador
      file-export.ts                respaldo
    index.ts

  recommendation/
    domain/
      criticality.ts
      bottleneck.ts
      goal.ts
      ranking.ts
      reasons.ts            explicabilidad
    index.ts

  areas/
    english/
      content/              los ítems, como datos tipados
      registry.ts           fuentes y tipos de evidencia válidos del área
    japanese/
    math/

  learning-tree/            presentación
    presentation/
      TreeCanvas.tsx
      ItemNode.tsx
      EdgeLayer.tsx
      ItemDetail.tsx
      PhaseHeader.tsx
    hooks/

  dashboard/
    presentation/

  shared/
    clock/                  puerto de reloj
    result/                 tipo Result para errores esperables
    ui/                     primitivas visuales sin dominio
```

No existen carpetas `components/`, `hooks/`, `services/` ni `types/` a nivel global. Agrupan
por tipo de archivo y esconden de qué trata el proyecto.

---

## 3. Regla de dependencias

Las flechas apuntan **hacia adentro**. Nada de afuera entra al núcleo.

```
learning-tree ──┐
dashboard ──────┼──→ recommendation ──→ progress ──→ knowledge-space/domain
areas ──────────┘                                              ↑
content-acceptance ────────────────────────────────────────────┘
                                                         no depende de nada
```

| Módulo | Puede importar de |
|---|---|
| `knowledge-space/domain` | **Nada.** Ni React, ni fechas del sistema, ni persistencia |
| `progress/domain` | `knowledge-space` |
| `progress/data` | `progress/domain`, `shared` |
| `recommendation` | `knowledge-space`, `progress/domain` |
| `content-acceptance/domain` | API pública de `knowledge-space` y el tipo `Clock` de `shared` |
| `content-acceptance/report` | `content-acceptance`, `knowledge-space`; recibe reportes, no `Clock` |
| `areas` | Tipos de `knowledge-space` y tipos de `content-acceptance` |
| `scripts` | Áreas, validadores públicos y el adaptador `systemClock` |
| `learning-tree`, `dashboard` | Todos los anteriores |
| `shared` | Nada del dominio |

### Cómo se hace cumplir

Reglas de import en Biome. Una violación falla el quality gate, no queda a criterio de nadie.

La consecuencia práctica: `knowledge-space/domain` se puede testear sin montar nada, sin
mockear nada y sin esperar nada. Si algún test de ese módulo necesita un mock, la regla se
rompió en algún lado.

---

## 4. Puertos y adaptadores

Tres cosas del mundo exterior entran por puerto explícito.

### Reloj

```ts
type Clock = { readonly now: () => Timestamp };
```

`Date.now()` **nunca** se llama dentro del dominio. La retención depende del tiempo, y con el
reloj implícito los tests dejan de ser deterministas: un test que pasa hoy falla dentro de
tres meses.

La aceptación editorial usa el mismo puerto: `ContentPolicy.migrationDeadlineUtc` es la única
autoridad runtime del cambio de advertencia a error. `runValidation` recibe un `Clock`; la
ejecución directa de `scripts/validate-content.ts` le inyecta `systemClock` y los tests usan
`fixedClock`. El adaptador `content-acceptance/report` recibe reportes, no el reloj.

### Persistencia del progreso

```ts
type ProgressRepository = {
  readonly load: (areaId: AreaId) => Promise<Result<Progress, LoadError>>;
  readonly save: (progress: Progress) => Promise<Result<void, SaveError>>;
  readonly export: () => Promise<Blob>;
};
```

Adaptador principal: IndexedDB. La exportación a archivo no es una función secundaria: es la
**estrategia de respaldo** del único dato irrecuperable del sistema.

### Almacenamiento de artefactos

```ts
type ArtifactStore = {
  readonly put: (ref: ArtifactReference, data: Blob) => Promise<Result<string, StoreError>>;
  readonly get: (relativePath: string) => Promise<Result<Blob, StoreError>>;
};
```

Rutas siempre relativas a una raíz declarada.

### Errores

`Result<T, E>` para lo esperable —archivo faltante, progreso corrupto, validación fallida—.
Excepciones solo para bugs. Un progreso corrupto no es excepcional: es un caso previsto y
tiene su ruta de manejo en `progress/domain/integrity.ts`.

---

## 5. El contenido es código

Los ítems son **datos tipados en el repositorio**, no filas en una base.

```ts
// areas/english/content/phase-01-fundamentos.ts
export const items: readonly Item[] = [
  {
    id: itemId("english.grammar.pronouns.subject"),
    // ...
  },
];
```

Lo que se gana:

- El compilador valida la forma antes de ejecutar nada
- Cada cambio del árbol es un diff revisable con historial
- Los validadores E1–E16 corren en el quality gate, no en producción
- No hace falta base de datos ni migraciones para el contenido

El progreso va aparte, en IndexedDB. **Ciclos de vida distintos, capas distintas.**

---

## 6. Estrategia de tests

| Módulo | Tipo | Cobertura esperada |
|---|---|---|
| `knowledge-space/domain` | Unitarios puros | **Alta.** Es el corazón y no tiene excusas |
| `progress/domain` | Unitarios con reloj falso | Alta |
| `recommendation/domain` | Unitarios | Alta |
| `*/data` | Integración con adaptador real | Media |
| Presentación | Interacción, no píxeles | Baja y selectiva |

### Tests obligatorios

- **Un caso válido y uno inválido por cada regla** E1–E16, A1–A5, P1–P5.
- **Ida y vuelta de serialización**: `serialize → deserialize → deepEqual`. Protege el dato
  irrecuperable contra pérdidas silenciosas.
- **Propiedades del grafo**: en un árbol válido, la frontera exterior nunca está vacía si
  quedan ítems sin dominar; dominar un ítem nunca reduce la frontera exterior a menos que
  cierre el área.

Ese último es la traducción a test del teorema T1. La teoría deja de ser una cita y pasa a ser
algo que falla en rojo si se rompe.

---

## 7. Quality gate

Corre entero antes de cada commit. Todo bloquea.

| # | Comprobación |
|---|---|
| 1 | `biome check` — lint, formato y reglas de import |
| 2 | `tsc --noEmit` — sin errores de tipo, sin `any` |
| 3 | `vitest run` — suite completa |
| 4 | **Validador de contenido** — E1–E16, A1–A5 y C1–C7/C10/C11 sobre todas las áreas |

El paso 4 es lo que distingue este proyecto: **un error pedagógico bloquea el commit igual
que un error de tipos**. Un ítem sin fuente, sin verificador o con dependencia circular no
entra al repositorio.

Las C se agrupan con límite de detalle y una línea completa de identificadores afectados. Antes
de `2026-10-01T00:00:00Z` son advertencias; desde esa fecha son errores. P1–P5 sigue siendo
integridad del progreso y no se imprime en este gate.

---

## 8. Decisiones y sus reversas

Toda decisión de arquitectura tiene un costo de reversión. Declararlo evita discutir dos
veces lo mismo.

| Decisión | Costo de revertir | Comentario |
|---|---|---|
| Vite en vez de Next.js | **Bajo** | La lógica no conoce el framework |
| SVG propio en vez de librería | **Bajo** | Contenido aislado del render |
| IndexedDB | **Bajo** | Está detrás de un puerto |
| Contenido como código | Medio | Migrar a base sería trabajo real |
| Prerrequisitos conjuntivos | **Alto** | Rompe T1 y T2. Ver `spec/validacion-arbol.md` §3 |
| `ItemId` permanentes | **Irreversible** | Renombrar destruye historial de progreso |

Las dos últimas son las que hay que pensar bien. Las cuatro primeras se pueden equivocar sin
consecuencias graves, y por eso no merecen debate largo.

> Regla general: **hacé reversibles las decisiones que no estás seguro de acertar, y pensá
> despacio solo las que no lo son.**
