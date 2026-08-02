# Autoría del currículum A2→C1 (Slice 3.4)

> **Versión:** 1 · **Estado:** guía activa · **Actualizado:** 2026-08-01
> Manual del autor curricular para completar las fases 2–5 de Inglés.

Este documento consolida qué falta autorar, con qué fuentes, y cómo agregar cada fase sin
romper el quality gate. La infraestructura técnica (contrato `tree-v1`↔app, dimensiones CEFR,
confianza editorial, propiedad T1) ya está en su sitio: los `phase-0N.ts` esperan contenido.

Términos: [`../contexto/glosario.md`](../contexto/glosario.md).
Investigación curricular: [`../investigacion/ingles.md`](../investigacion/ingles.md).
Diseño: [`./design.md`](./design.md) §Fase 3.

## Índice

1. [Estado hoy](#1-estado-hoy)
2. [Por qué esto es autoría y no código](#2-por-qué-esto-es-autoría-y-no-código)
3. [Patrón de autoría por ítem](#3-patrón-de-autoría-por-ítem)
4. [Fuentes canónicas por dimensión](#4-fuentes-canónicas-por-dimensión)
5. [Cómo activar una fase](#5-cómo-activar-una-fase)
6. [Alternativa: consumir tree-v1 ya](#6-alternativa-consumir-tree-v1-ya)
7. [Verificación](#7-verificación)

---

## 1. Estado hoy

| Fase | Nombre | Banda CEFR | Estado |
|---|---|---|---|
| 1 | Fundamentos | A1 núcleo | Activa (23 ítems, evidence-debt) |
| 2 | Comunicación básica | A1 pleno → A2 | Andamiaje escrito, contenido pendiente |
| 3 | Comprensión independiente | A2 → B1 | Andamiaje escrito, contenido pendiente |
| 4 | Comunicación avanzada | B1+ → B2 | Andamiaje escrito, contenido pendiente |
| 5 | Nivel académico | B2 → C1 | Andamiaje escrito, contenido pendiente |

Los archivos [`src/areas/english/content/phase-02.ts`](../../src/areas/english/content/phase-02.ts)
a `phase-05.ts` llevan el inventario detallado (proveniente de
[`docs/investigacion/ingles.md`](../investigacion/ingles.md) §4) en un comentario
estructurado, con las fuentes y prerrequisitos críticos por fase. Nada se importa desde
`areas/english/index.ts` todavía — activar una fase sin desafío rompería E11.

Adicionalmente, [`tree-v1/english-tree.json`](../../tree-v1/english-tree.json) ya tiene
**70 nodos autorados de Pre-A1 + A1** (evidence-debt honesto) que se pueden traer al modelo
vía el contrato `fromTreeV1` (ver §6).

## 2. Por qué esto es autoría y no código

La visión y el glosario son categóricos: los ítems no se inventan. Cada uno responde a *qué
significa dominar esta competencia*, lleva **fuente obligatoria** (E5), y su evidencia solo
cuenta si un **verificador** la aceptó (sin verificador el árbol miente — se fosilizan errores).

Autorar 200+ ítems A2→C1 con esos estándares exige:

- Leer los descriptores CEFR-CV por nivel/dimensión.
- Cruzarlos con el English Grammar Profile (corpus-based) y el English Vocabulary Profile.
- Definir el `statement` en formato "puedo hacer X" verificable.
- Elegir un `Verifier` real por requisito (no `selfAssessed` como placeholder).
- Trazar prerrequisitos que respeten las discontinuidades pedagógicas
  (docs/investigacion/ingles.md §3).

Este trabajo es pedagógico y no lo puede hacer código genérico. La infraestructura garantiza
que cuando lleguen los ítems, el sistema los acepte, los valide y refleje su confianza real.

## 3. Patrón de autoría por ítem

Cada ítem sigue la forma canónica de `Item` (ver
[`src/knowledge-space/domain/types.ts`](../../src/knowledge-space/domain/types.ts)). Un
patrón que replica lo que ya está en
[`src/areas/english/content/phase-01.ts`](../../src/areas/english/content/phase-01.ts):

```ts
import type { Item } from "../../../knowledge-space/index.js";
import {
  dimensionId,
  gridUnit,
  itemId,
  phaseId,
  requirementId,
} from "../../../knowledge-space/index.js";

const PHASE_2 = phaseId("english.phase-2");
const GRAMMAR = dimensionId("grammar");
const pastSimpleAffirmative = itemId("english.grammar.past-simple-affirmative");

const item: Item = {
  id: pastSimpleAffirmative,
  dimensionId: GRAMMAR,
  phaseId: PHASE_2,
  kind: "skill",
  title: "Pasado simple afirmativo",
  // "Puedo hacer X" verificable. Nunca sinónimo del título.
  statement:
    "Puedo narrar hechos completados usando pasado simple afirmativo con verbos regulares e irregulares comunes.",
  directPrerequisiteIds: [/* ítems de Fase 1 concretos */],
  softPrerequisiteIds: [],
  subSkills: [
    { id: `${pastSimpleAffirmative}#regular`, description: "Verbos regulares con -ed" },
    { id: `${pastSimpleAffirmative}#irregular`, description: "20 verbos irregulares frecuentes" },
  ],
  evidenceRequirements: [
    {
      id: requirementId(`${pastSimpleAffirmative}#exercises`),
      type: "exerciseSet",
      description: "Resolver 20 ejercicios EGP A2 con al menos 18 correctas.",
      // Verificador real, nunca selfAssessed en producción.
      verifier: { kind: "answerKey", reference: "test-english.com/past-simple-affirmative" },
    },
  ],
  source: {
    kind: "englishGrammarProfile",
    reference: "EGP:PAST:A2:1",
    url: "https://www.englishprofile.org/",
  },
  position: { x: gridUnit(2), y: gridUnit(0) },
  lifecycle: { state: "active" },
};
```

Cada fase termina con un ítem `kind: "phaseChallenge"`:

```ts
const challenge: Item = {
  id: itemId("english.grammar.challenge-2"),
  kind: "phaseChallenge",
  challengedPhaseId: PHASE_2,
  // Sus directPrerequisiteIds se **computan** (arquitectura §5): el motor los deriva de
  // todos los ítems activos de la fase. Autorarlos a mano invalida progreso silenciosamente.
  directPrerequisiteIds: [],
  // ... resto de campos, con verifier: { kind: "person", who: "hablante competente" }
};
```

## 4. Fuentes canónicas por dimensión

Extraído de [`docs/investigacion/ingles.md`](../investigacion/ingles.md) §7:

| Dimensión | Fuente principal | Verifier recomendado |
|---|---|---|
| Gramática | English Grammar Profile (EGP) + test-english.com | `answerKey` con `reference: "test-english.com/<punto>"` |
| Vocabulario | English Vocabulary Profile (EVP) | `srsAccuracy` sobre un deck derivado (`minRate: 0.9`) |
| Comprensión auditiva | Cambridge past papers del nivel | `pastExam` con `minScore` |
| Expresión oral | — | `person` (hablante competente) o `service` |
| Comprensión lectora | Cambridge past papers del nivel | `pastExam` con `minScore` |
| Expresión escrita | — | `person` o `service` de corrección |

Las fuentes deben registrarse también en
[`src/areas/english/acceptance/sources.ts`](../../src/areas/english/acceptance/sources.ts)
para que la aceptación editorial (C1, C3) las reconozca.

## 5. Cómo activar una fase

Cuando `phase-0N.ts` tenga contenido real:

1. **Exportar** desde `phase-0N.ts` las constantes `PHASE_N`, `PHASE_N_CHALLENGE_ID` y el
   arreglo `PHASE_N_ITEMS` (siguiendo el patrón de `phase-01.ts`).
2. **Importarlas** en [`src/areas/english/index.ts`](../../src/areas/english/index.ts).
3. **Agregar** la `Phase` a `ENGLISH.phases`, con su `challengeItemId`.
4. **Extender** `ENGLISH.items` con `...PHASE_N_ITEMS`.
5. Correr `bun run gate`. Errores esperables mientras la evidencia sea placeholder:
   - `E11`: se dispara si `challengeItemId` no apunta a un ítem `kind: "phaseChallenge"`.
   - `C5`, `C6`, `C7`: warnings hasta que cada ítem tenga verificador real y las 6
     dimensiones estén cubiertas por fase.
6. Ver la confianza real con `phaseTrust(report, PHASE_N)` — quedará `provisional` hasta que
   la fase cumpla todos los criterios (design.md §Fase 3).

## 6. Alternativa: consumir tree-v1 ya

`tree-v1/english-tree.json` tiene **70 nodos Pre-A1 + A1** listos, con evidence-debt honesto.
Se pueden traer al área hoy vía `fromTreeV1`
(implementado en Slice 3.1):

```ts
import { readFileSync } from "node:fs";
import { fromTreeV1 } from "./from-tree-v1.js";

const raw = JSON.parse(readFileSync("tree-v1/english-tree.json", "utf8"));
const contract = fromTreeV1(raw);
if (!contract.ok) throw new Error("tree-v1 payload malformado: " + JSON.stringify(contract.error));

// contract.value: readonly Item[] con 70 ítems y evidence-debt declarado.
```

Nota: los IDs del JSON (`EN-P0-GR-01`) no coinciden con los de `phase-01.ts`
(`english.grammar.pronouns`). Antes de mezclar ambos árboles hay que decidir el estilo de
identificador canónico, y **una vez publicado un ID no se renombra jamás** (regla
irreversible). Recomendación: usar `fromTreeV1` para poblar un área piloto separada mientras
`phase-01.ts` mantiene el árbol curado a mano.

## 7. Verificación

Cada fase activada debe pasar el gate completo:

```bash
bun run gate
```

- `biome check` — reglas de import y estilo.
- `tsc --noEmit` — sin errores de tipo, sin `any`.
- `vitest run --coverage` — con umbral (RNF-1.3).
- `bun run scripts/validate-content.ts` — E1–E16 estructurales y A1–A5.
- `bun run scripts/check-layout.ts` — cero cruces de arista sobre nodo.

Adicionalmente:

- `phaseTrust(report, PHASE_N)` debe reportar `provisional` mientras haya evidence-debt.
- `areaTrust(report)` da la vista global por fase (útil para el dashboard multi-área).
- El property test T1 (`src/knowledge-space/domain/property.test.ts`) sigue pasando: la
  fase agregada no debe dejar al aprendiz atrapado en un estado sin frontera exterior.

Una fase con todos los ítems `trusted` + evidencia aceptada + 6 dimensiones cubiertas +
desafío aceptado y cubriendo las 6 dimensiones se reporta como `trusted`. En cualquier
otro caso, `provisional`. No hay valor intermedio.
