# Modelo de dominio

Define las entidades del sistema, sus relaciones y sus invariantes.

Los términos usados acá están definidos en `docs/contexto/glosario.md` y no se
redefinen. Las reglas de validación ejecutable están en `spec/validacion-arbol.md`.

---

## 1. Principio estructural: contenido y progreso son cosas distintas

La separación más importante del modelo:

| | **Contenido** | **Progreso** |
|---|---|---|
| Qué es | El árbol: áreas, ítems, prerrequisitos | Qué dominás y con qué evidencia |
| De quién es | Del proyecto | Tuyo |
| Dónde vive | Versionado en git | Persistencia local |
| Cómo cambia | Por edición deliberada y revisable | Por uso diario |
| Si se pierde | Se recupera del repositorio | **Se pierde de verdad** |

El contenido es código: tiene historial, se revisa, se puede diferenciar entre versiones.
El progreso es estado personal: se acumula y no se puede reconstruir.

Esta separación determina la arquitectura de capas y la estrategia de respaldo.

---

## 2. Entidades de contenido

### `Area`

```ts
type Area = {
  readonly id: AreaId;              // "english" | "japanese" | "math" | ...
  readonly name: string;            // "Inglés"
  readonly dimensions: readonly Dimension[];
  readonly phases: readonly Phase[];
  readonly items: readonly Item[];  // el dominio Q de esta área
};
```

Cada área tiene su propio dominio y su propio árbol. Las áreas son independientes:
**no existen prerrequisitos entre áreas**.

> Restricción deliberada. Un ítem de japonés no puede depender de uno de inglés.
> Si en el futuro hiciera falta, es un cambio de modelo, no un caso especial.

### `Dimension`

```ts
type Dimension = {
  readonly id: DimensionId;         // "grammar" | "listening" | ...
  readonly name: string;            // "Gramática"
  readonly areaId: AreaId;
};
```

Eje paralelo dentro de un área. Un ítem pertenece a exactamente una dimensión.

Los prerrequisitos **sí** pueden cruzar dimensiones dentro de la misma área: un ítem
de speaking puede requerir uno de gramática. Ese cruce es lo que hace que el árbol
represente aprendizaje real y no cinco listas paralelas sin relación.

### `Phase`

```ts
type Phase = {
  readonly id: PhaseId;
  readonly areaId: AreaId;
  readonly order: number;           // 1, 2, 3...
  readonly name: string;            // "Fundamentos"
  readonly goal: string;            // qué significa haber superado esta fase
  readonly challengeItemId: ItemId; // el desafío de cierre
};
```

Unidad de presentación y cierre. **No es unidad de desbloqueo**: quien habilita un ítem
es siempre el prerrequisito, nunca la fase.

### `Item`

La entidad central.

```ts
type Item = {
  readonly id: ItemId;
  readonly areaId: AreaId;
  readonly dimensionId: DimensionId;
  readonly phaseId: PhaseId;

  readonly title: string;           // "Afirmaciones en present simple"
  readonly statement: string;       // qué significa dominarlo, en una frase

  readonly prerequisites: readonly ItemId[];   // conjuntivos: todos requeridos
  readonly subSkills: readonly SubSkill[];
  readonly evidenceRequirements: readonly EvidenceRequirement[];  // mínimo 1

  readonly kind: "skill" | "milestone" | "phaseChallenge";
  readonly externalCheck?: ExternalCheck;      // requerido si kind === "milestone"

  readonly source: Source;          // obligatorio
  readonly position: GridPosition;  // autorada, no calculada
};
```

Notas de diseño:

- `prerequisites` es la única relación de dependencia. No hay dependencias implícitas
  por fase, por dimensión ni por orden de aparición.
- `statement` responde *"¿qué significa dominar esto?"*. Es obligatorio y es lo que
  distingue un ítem de un tema.
- `position` se **escribe a mano**. Como en un árbol de foco de Hearts of Iron IV, el
  layout es una decisión de diseño, no la salida de un algoritmo. Esto materializa el
  principio *"nada debe estar colocado porque sí"*.

### `SubSkill`

```ts
type SubSkill = {
  readonly id: string;              // único dentro del ítem
  readonly description: string;     // "hacer preguntas con do/does"
};
```

Descriptiva. No tiene prerrequisitos ni estado propio. Existe para detallar el ítem y
para dar forma a sus evidencias.

### `EvidenceRequirement`

```ts
type EvidenceRequirement = {
  readonly id: string;
  readonly type: EvidenceType;
  readonly description: string;     // qué hay que producir, concretamente
};

type EvidenceType =
  | "writtenProduction"   // texto propio
  | "audioProduction"     // audio grabado
  | "exerciseSet"         // ejercicios resueltos
  | "explanation"         // explicarlo con tus palabras
  | "comprehension";      // responder sobre un material de entrada
```

Todo requisito exige un **artefacto**. No existe un tipo de evidencia que se satisfaga
marcando una casilla; esa omisión es intencional y es lo que sostiene la honestidad
del sistema.

### `Source`

```ts
type Source = {
  readonly kind: "englishGrammarProfile" | "englishVocabularyProfile"
               | "aleks" | "mextExam" | "waniKani" | "bunpro"
               | "jlpt" | "cefr" | "other";
  readonly reference: string;       // identificador dentro de esa fuente
  readonly url?: string;
  readonly note?: string;           // requerido si kind === "other"
};
```

Campo obligatorio de todo ítem. Un ítem sin fuente no supera la validación.

`kind: "other"` existe como válvula de escape, pero exige `note` justificando por qué
ese ítem no proviene de una fuente reconocida. La fricción es deliberada.

### `ExternalCheck`

```ts
type ExternalCheck = {
  readonly name: string;            // "Examen MEXT — Matemática A"
  readonly description: string;
  readonly url?: string;
};
```

Obligatorio en los hitos. Un hito sin verificación externa es un ítem común disfrazado.

### `GridPosition`

```ts
type GridPosition = {
  readonly x: number;               // columna de la grilla
  readonly y: number;               // fila de la grilla
};
```

Coordenadas discretas de grilla, no píxeles. El render decide la escala; el contenido
decide la estructura.

---

## 3. Entidades de progreso

### `MasteryRecord`

```ts
type MasteryRecord = {
  readonly itemId: ItemId;
  readonly masteredAt: Timestamp;
  readonly lastReviewedAt: Timestamp;
  readonly evidence: readonly EvidenceSubmission[];
};
```

### `EvidenceSubmission`

```ts
type EvidenceSubmission = {
  readonly requirementId: string;
  readonly submittedAt: Timestamp;
  readonly artifact: ArtifactReference;
  readonly note?: string;
};

type ArtifactReference =
  | { readonly kind: "text"; readonly content: string }
  | { readonly kind: "file"; readonly path: string }
  | { readonly kind: "link"; readonly url: string };
```

Toda evidencia apunta a algo que existe y se puede volver a consultar.

### `Progress`

```ts
type Progress = {
  readonly areaId: AreaId;
  readonly records: ReadonlyMap<ItemId, MasteryRecord>;
};
```

El **estado de conocimiento** es exactamente el conjunto de claves de `records`. No se
guarda por separado: se deriva.

---

## 4. Lo que se calcula, nunca se guarda

```ts
knowledgeState(progress)            // Set<ItemId> — las claves de records
isMastered(item, state)             // item ∈ state
outerFringe(domain, state)          // ítems no dominados con prerrequisitos completos
innerFringe(domain, state)          // ítems recién dominados que habilitaron otros
retention(record, now)              // decae desde lastReviewedAt
itemStatus(item, state, retention)  // locked | available | inProgress | mastered | needsReview
```

Ninguno de estos valores se persiste. Persistirlos crearía una segunda fuente de verdad
capaz de desincronizarse del progreso real.

La regla práctica: **si se puede derivar del progreso más el contenido, se deriva.**

---

## 5. Identidad de los ítems

`ItemId` es una cadena jerárquica, legible por humanos:

```
english.grammar.present-simple.affirmative
math.arithmetic.fractions.addition-unlike-denominators
japanese.writing.hiragana.basic-syllables
```

Reglas:

1. **Un `ItemId` es permanente.** Una vez publicado, no se renombra jamás.
2. Renombrar un ítem rompe el historial de progreso: el registro apuntaría a un ítem
   inexistente y el logro se perdería en silencio.
3. Si un ítem deja de ser válido, se marca como retirado. No se borra ni se recicla su
   identificador.
4. El título puede cambiar libremente. El identificador, no.

> Esta es la única decisión del modelo que es irreversible en la práctica. Un
> identificador mal elegido se puede tolerar; uno reutilizado corrompe datos.

---

## 6. Invariantes del modelo

Se verifican automáticamente. La especificación completa está en
`spec/validacion-arbol.md`.

1. El grafo de prerrequisitos es acíclico.
2. Todo `ItemId` referenciado como prerrequisito existe.
3. Todo ítem pertenece a un área, una dimensión y una fase existentes.
4. No hay prerrequisitos entre áreas distintas.
5. Todo ítem declara al menos un requisito de evidencia.
6. Todo ítem declara una fuente.
7. Todo hito declara una verificación externa.
8. El desafío de una fase tiene por prerrequisitos a todos los ítems de esa fase.
9. Ningún ítem tiene un prerrequisito en una fase posterior a la propia.
10. Todos los identificadores son únicos dentro del área.

---

## 7. Fuera de alcance

Se declara explícitamente para evitar que el modelo crezca por acumulación:

- **No es una plataforma de contenidos.** El sistema no aloja lecciones, videos ni
  explicaciones. Describe qué dominar y cómo demostrarlo; el material de estudio vive
  afuera.
- **No evalúa automáticamente.** No corrige ejercicios ni califica producción. Las
  evidencias son autopresentadas; el rigor lo aporta la exigencia de un artefacto real,
  no un corrector.
- **No es multiusuario.** Un solo titular. Sin cuentas, sin permisos, sin colaboración.
- **No planifica el tiempo.** No hay agenda, ni recordatorios, ni horarios. El sistema
  responde qué estudiar, no cuándo.

---

## 8. Limitación conocida

La autoevaluación tiene sesgo. Nadie es un juez neutral de su propio dominio.

El modelo lo mitiga por diseño —evidencia como artefacto producido, hitos con
verificación externa, decaimiento de la retención— pero **no lo elimina**. Es una
limitación estructural de cualquier sistema personal de aprendizaje, y se registra acá
para que no se confunda con un descuido.
