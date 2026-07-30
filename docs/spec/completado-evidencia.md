# Completado y evidencia

> **Versión:** 1 · **Estado:** aprobado · **Actualizado:** 2026-07-29

Qué hace falta para que un ítem pase a estar dominado, y por qué el sistema puede creerlo.

Términos: [`../contexto/glosario.md`](../contexto/glosario.md).

## Índice

1. [El principio](#1-el-principio)
2. [Anatomía de un requisito](#2-anatomía-de-un-requisito)
3. [Verificadores](#3-verificadores)
4. [El flujo](#4-el-flujo)
5. [Artefactos](#5-artefactos)
6. [Hitos y desafíos de fase](#6-hitos-y-desafíos-de-fase)
7. [Cómo se escribe un buen requisito](#7-cómo-se-escribe-un-buen-requisito)
8. [Límites honestos](#8-límites-honestos)

---

## 1. El principio

> **Un ítem no se domina por tiempo dedicado. Se domina por demostración corregida.**

Tres afirmaciones distintas, en orden creciente de fuerza:

| Afirmación | Qué la respalda | Vale |
|---|---|---|
| "Estudié esto tres horas" | Nada | **Nada** |
| "Produje esto" | Un artefacto | Poco |
| "Produje esto y alguien lo corrigió" | Artefacto + verificador | **Todo** |

La v1 del modelo se detenía en el segundo escalón. El campo `verifier` existe para llegar al
tercero.

La diferencia no es formalismo. En una lengua que estás empezando, producir sin corrección
no es neutro: **fosiliza errores**. Escribir quinientas oraciones en japonés sin que nadie
las mire entrena patrones incorrectos hasta volverlos automáticos. El sistema, sin
verificador, te empujaría activamente a hacerte daño en la materia donde partís de cero.

---

## 2. Anatomía de un requisito

```ts
type EvidenceRequirement = {
  readonly id: RequirementId;
  readonly type: EvidenceType;
  readonly description: string;
  readonly verifier: Verifier;
};
```

- **`description`** dice qué producir, concretamente. No "practicar present simple", sino
  "escribir 10 oraciones afirmativas en present simple, al menos 4 en tercera persona".
- **`verifier`** dice quién determina que está bien.
- **`id`** es permanente, como el identificador del ítem: es la clave de las presentaciones.

Un ítem declara **al menos un** requisito. Los ítems de idioma normalmente declaran varios,
uno por dimensión implicada: reconocerlo al leer, producirlo al escribir, producirlo al
hablar.

---

## 3. Verificadores

```ts
type Verifier =
  | { kind: "answerKey";  reference: string }
  | { kind: "pastExam";   reference: string; minScore: number }
  | { kind: "srsAccuracy"; deck: string; minRate: number }
  | { kind: "person";     who: string }
  | { kind: "service";    name: string; url?: string }
  | { kind: "selfAssessed"; justification: string };
```

| Tipo | Qué es | Fuerza | Cuándo |
|---|---|---|---|
| `answerKey` | Clave de respuestas oficial | **Alta** | Matemática, gramática con ejercicios cerrados |
| `pastExam` | Examen real con puntaje mínimo | **Alta** | Hitos, cierre de fase |
| `srsAccuracy` | Tasa de acierto en un mazo | Media-alta | Kana, kanji, vocabulario |
| `person` | Alguien que corrige | Alta si sabe | Producción libre, expresión oral |
| `service` | Corrección externa | Media | Escritura, cuando no hay persona |
| `selfAssessed` | Vos mismo | **Baja** | Último recurso |

### Regla de fuerza mínima

| Contexto | Verificador mínimo |
|---|---|
| Ítem común | Cualquiera |
| Ítem con `criticality` alta | Distinto de `selfAssessed` (advertencia A5) |
| Hito | `pastExam` o `person` |
| Desafío de fase | `pastExam`, `person` o `answerKey` |

`selfAssessed` no está prohibido: a veces no hay alternativa, y prohibirlo llevaría a mentir
en el campo. Pero exige justificación escrita y genera advertencia A4.

> **Regla práctica para elegir verificador:** si podés equivocarte sin darte cuenta, no podés
> ser tu propio verificador. En matemática con clave de respuestas, podés. En japonés desde
> cero, no.

---

## 4. El flujo

```
1. El ítem está available o inProgress
2. Producís el artefacto que pide la descripción
3. Lo sometés al verificador declarado
4. Registrás la presentación con el resultado
5. Cuando todos los requisitos tienen outcome "passed", el ítem queda dominado
```

```ts
type EvidenceSubmission = {
  readonly itemId: ItemId;
  readonly requirementId: RequirementId;
  readonly submittedAt: Timestamp;
  readonly artifact: ArtifactReference;
  readonly verification: VerificationResult;
  readonly note?: string;
};
```

### Resultados

| Resultado | Efecto | Se conserva |
|---|---|---|
| `passed` | Satisface el requisito | Sí |
| `failed` | No lo satisface; el ítem sigue `inProgress` | **Sí** |
| `pending` | Esperando corrección; cuenta como `inProgress` | Sí |

**Las presentaciones fallidas no se borran.** Son la única señal que tiene el sistema de que
algo te cuesta. Sin ellas, la capa de recomendación no puede distinguir un ítem que dominaste
al primer intento de uno que te costó cinco — y esa diferencia es exactamente lo que predice
qué se te va a olvidar.

Reintentar significa agregar una presentación nueva, no reemplazar la anterior.

### El dominio se deriva

No existe un registro de "ítem dominado". `dominado(i)` se calcula desde las presentaciones.

Eso hace imposible el estado incoherente de tener un ítem marcado como dominado sin las
evidencias que lo respalden.

---

## 5. Artefactos

```ts
type ArtifactReference =
  | { kind: "text"; content: string }
  | { kind: "file"; relativePath: string }
  | { kind: "link"; url: string };
```

Un artefacto es algo **que existe y se puede volver a mirar**. Una casilla marcada no es un
artefacto. "Me sentí cómodo" no es un artefacto.

### Raíz de artefactos

Los archivos viven bajo una raíz declarada (`artefactos/` por defecto) y se referencian con
ruta **relativa**. Nunca absoluta: se rompe al cambiar de máquina y no viaja con el respaldo.

Convención: `artefactos/<área>/<itemId>/<fecha>-<requisito>.<ext>`

### Los artefactos son parte del respaldo

El progreso sin sus artefactos es una lista de afirmaciones sin respaldo. Se resguardan juntos.

---

## 6. Hitos y desafíos de fase

### Hitos

Requieren `externalCheck` además de sus requisitos de evidencia. El verificador debe ser
`pastExam` o `person`.

Un hito es donde el árbol toca el mundo real: el examen de MEXT, el JLPT N5. Si se puede
dominar sin salir del sistema, no era un hito.

### Desafíos de fase

Sus prerrequisitos directos **se calculan**: todos los demás ítems activos de la fase.

Responden *"¿realmente domino esta etapa?"* de forma **integrada**, no ítem por ítem. Un
desafío que se resuelve haciendo otra vez los ejercicios de cada ítem no está probando nada
nuevo.

Un buen desafío de fase combina dimensiones en una sola tarea. Ejemplo para una fase de
fundamentos de inglés: mantener una conversación de cinco minutos que obligue a usar present
simple, preguntas y negaciones — no tres ejercicios separados.

Dominar el desafío revela la fase siguiente.

---

## 7. Cómo se escribe un buen requisito

| Malo | Bueno |
|---|---|
| "Practicar hiragana" | "Escribir los 46 caracteres de memoria en menos de 4 minutos, verificado contra la tabla" |
| "Entender present simple" | "Resolver 20 ejercicios de opción múltiple con ≥18 correctas, clave incluida" |
| "Poder hablar del pasado" | "Grabar 2 minutos contando qué hiciste ayer, corregido por un hablante nativo" |
| "Saber fracciones" | "Resolver los 12 problemas de fracciones del examen MEXT 2018 con ≥10 correctas" |

Los cuatro buenos comparten tres cosas: **una cantidad**, **un criterio de aprobación** y
**un verificador nombrado**.

Si no podés escribir el criterio de aprobación, probablemente el ítem esté mal definido: no
es una competencia, es un tema.

---

## 8. Límites honestos

**El verificador reduce el sesgo, no lo elimina.** Quien elige el verificador es el mismo
aprendiz. Se puede elegir uno flojo.

**No hay corrección automática.** El sistema registra el resultado del verificador; no lo
produce.

**`selfAssessed` es una puerta abierta.** Existe porque prohibirlo llevaría a poner
`answerKey` con una referencia inventada, que es peor: mentiría con apariencia de rigor.

**La mitigación real es estructural:**

- Los hitos exigen verificación externa por tipo.
- `selfAssessed` genera advertencia visible.
- Los verificadores `pastExam` y `srsAccuracy` producen **números que no dependen de tu
  opinión**.
- Las presentaciones fallidas se conservan y alimentan la recomendación.

**La medida definitiva del sistema no está adentro del sistema.** Es si tu puntaje en un
examen corregido por otro sube con el tiempo. Si el árbol se llena de verde y ese número no
se mueve, el árbol miente — y un árbol que miente es peor que no tener árbol.
