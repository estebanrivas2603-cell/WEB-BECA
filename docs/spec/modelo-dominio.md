# Modelo de dominio

> **Versión:** 2 · **Estado:** aprobado · **Actualizado:** 2026-07-29
> Cambios respecto de v1 en [§11](#11-registro-de-cambios).

Entidades del sistema, sus relaciones y sus invariantes.

Términos: [`../contexto/glosario.md`](../contexto/glosario.md).
Validación ejecutable: [`validacion-arbol.md`](./validacion-arbol.md).

## Índice

1. [Contenido y progreso](#1-principio-estructural-contenido-y-progreso-son-cosas-distintas)
2. [Tipos base](#2-tipos-base)
3. [Entidades de contenido](#3-entidades-de-contenido)
4. [Entidades de progreso](#4-entidades-de-progreso)
5. [Lo que se calcula](#5-lo-que-se-calcula-nunca-se-guarda)
6. [Identidad](#6-identidad)
7. [Versionado y migración](#7-versionado-y-migración)
8. [Invariantes](#8-invariantes-del-modelo)
9. [Fuera de alcance](#9-fuera-de-alcance)
10. [Limitación conocida](#10-limitación-conocida)
11. [Registro de cambios](#11-registro-de-cambios)

---

## 1. Principio estructural: contenido y progreso son cosas distintas

| | **Contenido** | **Progreso** |
|---|---|---|
| Qué es | El árbol: áreas, ítems, prerrequisitos | Qué dominás y con qué evidencia |
| Dónde vive | Versionado en git | Persistencia local |
| Cómo cambia | Por edición deliberada y revisable | Por uso diario |
| Si se pierde | Se recupera del repositorio | **Se pierde de verdad** |

De acá se sigue la estrategia de respaldo: el progreso se exporta a un archivo firmado con
versión de esquema, y ese archivo es lo único que hay que resguardar.

---

## 2. Tipos base

Identificadores **branded**, no alias de `string`. Sin esto, `prerequisites: ItemId[]`
aceptaría un `AreaId` y el error se detectaría en tiempo de ejecución en vez de compilación.

```ts
declare const brand: unique symbol;
type Branded<T, B> = T & { readonly [brand]: B };

type AreaId       = Branded<string, "AreaId">;
type DimensionId  = Branded<string, "DimensionId">;
type PhaseId      = Branded<string, "PhaseId">;
type ItemId       = Branded<string, "ItemId">;
type RequirementId = Branded<string, "RequirementId">;

/** Milisegundos desde epoch UTC. */
type Timestamp = Branded<number, "Timestamp">;

/** Entero no negativo de grilla. */
type GridUnit = Branded<number, "GridUnit">;

type NonEmpty<T> = readonly [T, ...T[]];
```

---

## 3. Entidades de contenido

### `Area`

```ts
type Area = {
  readonly id: AreaId;
  readonly name: string;
  readonly dimensions: NonEmpty<Dimension>;
  readonly phases: NonEmpty<Phase>;        // el orden es el índice del arreglo
  readonly items: readonly Item[];         // el dominio de conocimiento Q
};
```

`Phase.order` no existe como campo: se deriva del índice. Un campo separado admitiría dos
fases con el mismo orden y volvería indefinida la comparación de E6.

**Los prerrequisitos directos no cruzan áreas.** Para eso está `softPrerequisiteIds`.

### `Dimension`

```ts
type Dimension = {
  readonly id: DimensionId;
  readonly name: string;
};
```

Sin `areaId`: está contenida en `Area.dimensions`. Cada campo redundante es un invariante
que alguien tiene que mantener a mano.

### `Phase`

```ts
type Phase = {
  readonly id: PhaseId;
  readonly name: string;
  readonly goal: string;
  readonly challengeItemId: ItemId;
};
```

**Unidad de revelación.** La fase `N+1` se revela cuando el desafío de la fase `N` está
dominado. Es una función pura del progreso, no un criterio de la interfaz.

Revelar no es habilitar: quien habilita es el prerrequisito directo.

### `Item`

Unión discriminada. Los estados inválidos son **imposibles de construir**, no prohibidos en
tiempo de ejecución.

```ts
type ItemBase = {
  readonly id: ItemId;
  readonly dimensionId: DimensionId;
  readonly phaseId: PhaseId;

  readonly title: string;
  readonly statement: string;              // "puedo hacer X"

  readonly directPrerequisiteIds: readonly ItemId[];
  readonly softPrerequisiteIds: readonly ItemId[];   // puede cruzar áreas; no bloquea

  readonly subSkills: readonly SubSkill[];
  readonly evidenceRequirements: NonEmpty<EvidenceRequirement>;

  readonly source: Source;
  readonly position: GridPosition;
  readonly lifecycle: Lifecycle;
};

type Item = ItemBase & (
  | { readonly kind: "skill" }
  | { readonly kind: "milestone"; readonly externalCheck: ExternalCheck }
  | { readonly kind: "phaseChallenge"; readonly challengedPhaseId: PhaseId }
);
```

`challengedPhaseId` cierra el vínculo bidireccional fase↔desafío en el sistema de tipos.

En un `phaseChallenge`, `directPrerequisiteIds` **se calcula** —todos los demás ítems
activos de su fase— y se ignora si viene escrito. Así, agregar un ítem a una fase no obliga
a editar el desafío, que era la causa de que crecer el contenido rompiera el progreso.

### `Lifecycle`

```ts
type Lifecycle =
  | { readonly state: "active" }
  | {
      readonly state: "retired";
      readonly since: Timestamp;
      readonly reason: string;
      readonly supersededBy?: ItemId;
    };
```

Un ítem retirado se excluye de la validación de evidencias y posición, de los
prerrequisitos calculados del desafío, de la frontera exterior y de los porcentajes.
Conserva su progreso en el historial.

### `EvidenceRequirement`

```ts
type EvidenceRequirement = {
  readonly id: RequirementId;              // permanente, como ItemId
  readonly type: EvidenceType;
  readonly description: string;
  readonly verifier: Verifier;             // obligatorio
};

type EvidenceType = string;                // validado contra el registro del área
```

`EvidenceType` no es una unión cerrada: cerrarla en el núcleo obligaría a editar un tipo
compartido para agregar Música o Ejercicio, rompiendo la extensibilidad prometida. Se
valida contra un registro por área.

### `Verifier`

**El campo más importante del modelo.**

```ts
type Verifier =
  | { readonly kind: "answerKey"; readonly reference: string }
  | { readonly kind: "pastExam"; readonly reference: string; readonly minScore: number }
  | { readonly kind: "srsAccuracy"; readonly deck: string; readonly minRate: number }
  | { readonly kind: "person"; readonly who: string }
  | { readonly kind: "service"; readonly name: string; readonly url?: string }
  | { readonly kind: "selfAssessed"; readonly justification: string };
```

Una evidencia sin verificador demuestra que **produjiste** algo, no que esté **bien**.

`selfAssessed` existe porque a veces no hay alternativa, pero exige justificación escrita y
la validación lo reporta como advertencia. En un idioma que estás empezando, producción sin
corrección **fosiliza errores**: entrena patrones incorrectos hasta volverlos automáticos.

### `Source`

```ts
type Source =
  | { readonly kind: "other"; readonly reference: string; readonly note: string; readonly url?: string }
  | { readonly kind: Exclude<string, "other">; readonly reference: string; readonly url?: string };
```

`note` obligatorio en `other`, garantizado por tipo. `kind` abierto y validado contra el
registro de fuentes del área: el núcleo no debe conocer WaniKani.

### `Goal`

Existe una entidad más, transversal a las áreas: el **objetivo**.

```ts
type Goal = {
  readonly id: GoalId;
  readonly name: string;                                // "MEXT Undergraduate 2028"
  readonly deadline: Timestamp;
  readonly weights: Readonly<Record<AreaId, number>>;   // suman 1
  readonly targetItems: NonEmpty<ItemId>;               // hitos que definen el éxito
};
```

Sin esta entidad, las áreas y las fases son **simétricas**: nada expresa que el examen tiene
tres materias con distinto rendimiento por hora, ni que hay una fecha. El sistema repartiría
la atención en partes iguales entre materias que no valen lo mismo — ciego a la función
objetivo para la que fue construido.

Especificación de uso en [`recomendacion.md`](./recomendacion.md) §4.

### `SubSkill`, `ExternalCheck`, `GridPosition`

```ts
type SubSkill = { readonly id: string; readonly description: string };

type ExternalCheck = {
  readonly name: string;
  readonly description: string;
  readonly url?: string;
};

type GridPosition = { readonly x: GridUnit; readonly y: GridUnit };
```

Coordenadas discretas. El render decide la escala; el contenido decide la estructura.

---

## 4. Entidades de progreso

**El dominio de un ítem no se guarda: se deriva de sus presentaciones de evidencia.**

En la v1, las evidencias solo existían dentro de un registro de dominio, lo que hacía
`inProgress` lógicamente imposible de representar.

```ts
type Progress = {
  readonly schemaVersion: 2;
  readonly contentVersion: string;         // versión del contenido en que se registró
  readonly areaId: AreaId;
  readonly submissions: readonly EvidenceSubmission[];
  readonly reviews: readonly ReviewEvent[];
};

type EvidenceSubmission = {
  readonly itemId: ItemId;
  readonly requirementId: RequirementId;
  readonly submittedAt: Timestamp;
  readonly artifact: ArtifactReference;
  readonly verification: VerificationResult;
  readonly note?: string;
};

type VerificationResult =
  | { readonly outcome: "passed"; readonly detail?: string }
  | { readonly outcome: "failed"; readonly detail: string }
  | { readonly outcome: "pending" };

type ReviewEvent = {
  readonly itemId: ItemId;
  readonly reviewedAt: Timestamp;
  readonly outcome: "solid" | "shaky" | "failed";
};

type ArtifactReference =
  | { readonly kind: "text"; readonly content: string }
  | { readonly kind: "file"; readonly relativePath: string }  // relativo a la raíz de artefactos
  | { readonly kind: "link"; readonly url: string };
```

`relativePath` y no ruta absoluta: una ruta absoluta se rompe al cambiar de máquina y no
viaja con el respaldo. Para un sistema pensado para durar años, eso es podredumbre
garantizada sobre el único dato irrecuperable.

`Progress` usa arreglos, no `Map`. `JSON.stringify(new Map())` devuelve `{}` sin error ni
advertencia — pérdida silenciosa sobre el dato que no se puede reconstruir. Los índices por
ítem son estructuras derivadas del repositorio, no el tipo persistido.

### `RetentionState`

Se persiste: no es derivable del progreso ni del contenido.

```ts
type RetentionState = {
  readonly itemId: ItemId;
  readonly repetitions: number;
  readonly stability: number;
  readonly lastReviewedAt: Timestamp;
};
```

Con un solo timestamp no hay intervalos crecientes, y sin intervalos crecientes el quinto
repaso decae igual que el primero: eso es un temporizador, no repaso inteligente.

---

## 5. Lo que se calcula, nunca se guarda

```ts
knowledgeState(area, progress): ReadonlySet<ItemId>
gate(item, state, progress): "locked" | "available" | "inProgress" | "mastered"
retentionStatus(item, retention, clock): "notApplicable" | "fresh" | "fading" | "needsReview"
revealedPhases(area, progress): readonly PhaseId[]
currentPhase(area, progress): PhaseId
outerFringe(area, state): readonly ItemId[]
innerFringe(area, state): readonly ItemId[]
newlyAvailable(area, before, after): readonly ItemId[]
phaseCompletion(phase, area, progress): { mastered: number; total: number; ratio: number }
criticality(item, area): number                    // descendientes transitivos bloqueados
bottlenecks(area, progress, retention, clock): readonly ItemId[]
```

**El reloj es una entrada explícita.** `retention` depende de `now`, que no es ni progreso
ni contenido. Se inyecta como puerto; nunca se llama `Date.now()` dentro de la capa de
dominio. Sin esto no hay tests deterministas.

`phaseCompletion`: el denominador son los ítems **activos** de la fase excluyendo el
desafío. Un ítem en `needsReview` cuenta como dominado — si no, la barra retrocede sola y
desmoraliza. El desafío se muestra aparte, como binario.

`bottlenecks` cruza `criticality` alta con retención baja o resultados de repaso malos. Es
la capa que responde *"reforzá esto porque está bloqueando otras cosas"*.

**Regla:** si se puede derivar del contenido, el progreso y el reloj, se deriva. Los
parámetros de retención no son derivables y por eso se persisten.

---

## 6. Identidad

`ItemId` y `RequirementId` son cadenas jerárquicas legibles:

```
english.grammar.present-simple.affirmative
english.grammar.present-simple.affirmative#written
```

1. **Son permanentes.** Una vez publicados no se renombran jamás.
2. Renombrar rompe el historial de progreso en silencio.
3. Un ítem que deja de ser válido se retira, no se borra ni recicla su identificador.
4. El título cambia libremente. El identificador, no.

---

## 7. Versionado y migración

La v1 no tenía nada de esto, y por eso **crecer el contenido rompía el progreso por diseño**.

- `Progress.schemaVersion` habilita migraciones versionadas.
- `Progress.contentVersion` registra contra qué versión del árbol se ganó cada dominio.
- Al cargar corre un **validador de integridad de progreso**, distinto del validador de
  contenido. Detecta: presentaciones contra ítems o requisitos inexistentes, presentaciones
  contra ítems retirados, y estados que dejaron de ser cerrados hacia abajo.
- **Reporta, nunca borra.**

**Política ante prerrequisitos nuevos:** si un ítem ya dominado gana un prerrequisito que no
está dominado, el dominio se **conserva** y se marca `masteredUnderRelaxedPrereqs`. Romper
un logro real del aprendiz por una edición del contenido es peor que tolerar la
inconsistencia.

---

## 8. Invariantes del modelo

Especificación completa en [`validacion-arbol.md`](./validacion-arbol.md).

1. El grafo de prerrequisitos directos es acíclico.
2. Todo identificador referenciado existe.
3. Los prerrequisitos directos no cruzan áreas.
4. Todo ítem declara al menos un requisito de evidencia, y cada uno declara verificador.
5. Todo ítem declara fuente.
6. Ningún ítem activo depende de un ítem retirado.
7. Ningún ítem tiene un prerrequisito directo en una fase posterior.
8. Los identificadores de requisito son únicos dentro del ítem.
9. Toda fase apunta a un ítem con `kind: "phaseChallenge"`, y ese ítem apunta de vuelta.
10. No hay dos ítems activos del área en la misma posición de grilla.

---

## 9. Fuera de alcance

- **No es una plataforma de contenidos.** No aloja explicaciones ni material de estudio.
- **No evalúa automáticamente.** El rigor lo aporta el verificador declarado, no un corrector
  integrado.
- **No es multiusuario.** Un solo aprendiz.
- **No planifica el tiempo.** Responde qué estudiar, no cuándo.

---

## 10. Limitación conocida

La autoevaluación tiene sesgo, y el campo `verifier` lo reduce sin eliminarlo: quien elige
el verificador es el mismo aprendiz.

La mitigación real es estructural: los hitos exigen verificación externa, `selfAssessed`
genera advertencia, y los verificadores de tipo `pastExam` y `srsAccuracy` producen números
que no dependen de la opinión del aprendiz.

**Sigue siendo una limitación, no un problema resuelto.**

---

## 11. Registro de cambios

**v2 — 2026-07-29.** Correcciones tras auditoría independiente.

- **Añadido `Verifier`**, obligatorio en cada requisito. Era el hueco más grave: la v1 podía
  demostrar producción, no corrección.
- **Progreso rediseñado**: las presentaciones de evidencia son de primer nivel y el dominio
  se deriva. En la v1, `inProgress` era irrepresentable.
- **Añadido `Lifecycle`**. "Retirado" existía solo como una frase en prosa.
- **Añadido versionado y validador de integridad de progreso**, con política de
  conservación ante prerrequisitos nuevos.
- **Los prerrequisitos del desafío de fase ahora se calculan.** Eliminada la causa
  estructural de que crecer el contenido rompiera el progreso.
- **Añadidos `ReviewEvent` y `RetentionState`.** La v1 no podía computar intervalos
  crecientes.
- **El reloj pasa a ser entrada explícita.**
- **Uniones discriminadas** en `Item` y `Source`; estados inválidos ya no son construibles.
- **Tipos branded** y `NonEmpty`.
- `Map` reemplazado por arreglos por pérdida silenciosa al serializar.
- Rutas de artefactos relativas a una raíz declarada.
- `EvidenceType` y `Source.kind` abiertos, validados por registro de área.
- Añadido `softPrerequisiteIds` para relaciones entre áreas sin poder de bloqueo.
- Añadidas funciones derivadas: `phaseCompletion`, `criticality`, `bottlenecks`,
  `revealedPhases`, `currentPhase`, `newlyAvailable`.
- Eliminados campos redundantes (`Item.areaId`, `Dimension.areaId`, `Phase.order`).
