# Recomendación

> **Versión:** 1 · **Estado:** aprobado · **Actualizado:** 2026-07-29

Cómo el sistema responde *"¿qué estudio ahora?"* y por qué siempre explica su respuesta.

Términos: [`../contexto/glosario.md`](../contexto/glosario.md).

## Índice

1. [Sin IA en tiempo de ejecución](#1-sin-ia-en-tiempo-de-ejecución)
2. [Criticidad](#2-criticidad)
3. [Cuellos de botella](#3-cuellos-de-botella)
4. [El objetivo](#4-el-objetivo)
5. [Ranking](#5-ranking)
6. [Explicabilidad obligatoria](#6-explicabilidad-obligatoria)
7. [Límites](#7-límites)

---

## 1. Sin IA en tiempo de ejecución

> *"Ahora mismo no necesitas aprender esto. Primero necesitas reforzar esta habilidad porque
> está bloqueando otras."* — visión, línea 325

Eso **no necesita un modelo de lenguaje**. Es teoría de grafos con aritmética encima.

| | Grafo | Modelo de lenguaje |
|---|---|---|
| Latencia | Microsegundos | Segundos |
| Costo | Cero | Por consulta |
| Determinismo | Total | Ninguno |
| Explicabilidad | Exacta | Narrativa |
| Testeable | Sí | No realmente |

La IA sirve para **generar e investigar el contenido** del árbol. No para operarlo.

Un recomendador determinista puede decirte *"esto bloquea 23 ítems y tu retención está en
0.41"*. Uno generativo te diría algo que suena bien y que no podés verificar.

---

## 2. Criticidad

Cuántos ítems dependen de uno, directa o indirectamente.

```
criticality(i) = |{ j ∈ Q : i ⪯ j, j ≠ i }|
```

Es la cantidad de descendientes transitivos en el grafo de precedencia.

Un ítem con criticidad 40 sostiene 40 competencias posteriores. Uno con criticidad 0 es una
hoja: olvidarlo no bloquea nada.

**Se memoiza por versión de contenido.** Solo cambia cuando cambia el árbol, nunca cuando
cambia el progreso.

### Criticidad efectiva

La criticidad cruda cuenta ítems que quizás nunca vas a estudiar. La efectiva pesa solo lo
que todavía te falta:

```
criticalityEfectiva(i, K) = |{ j ∈ Q \ K : i ⪯ j }|
```

Un prerrequisito de toda la fase 5 tiene criticidad alta hoy y baja cuando ya dominaste la
fase 5. Es la que se usa en el ranking.

---

## 3. Cuellos de botella

Un ítem es cuello de botella cuando **sostiene mucho y está débil**.

```
bottleneck(i) ⟺ criticalityEfectiva(i) ≥ umbral  ∧  debilidad(i) > 0
```

```
debilidad(i) =
  1 − retención(i)              si está dominado
  0.5                            si está inProgress con fallos previos
  0                              en otro caso
```

Los cuellos de botella tienen **prioridad sobre avanzar**. Es la respuesta al pedido de la
visión: primero reforzás lo que está bloqueando, después seguís.

Un ítem no dominado con criticidad alta no es un cuello de botella: es simplemente el
próximo paso obvio, y el ranking lo va a levantar igual.

---

## 4. El objetivo

Acá se corrige un hueco real: **sin esto, el sistema reparte tu atención en partes iguales
entre materias que no valen lo mismo.**

Las áreas y las fases son simétricas en el modelo. Nada expresaba que el examen de MEXT tiene
tres materias con distinto rendimiento por hora, ni que hay una fecha.

```ts
type Goal = {
  readonly id: GoalId;
  readonly name: string;              // "MEXT Undergraduate 2028"
  readonly deadline: Timestamp;
  readonly weights: Readonly<Record<AreaId, number>>;  // suman 1
  readonly targetItems: readonly ItemId[];             // hitos que definen el éxito
};
```

- **`weights`** — cuánto rinde cada área para este objetivo. Se declara a mano, con criterio.
- **`targetItems`** — los hitos que hay que alcanzar. Definen qué parte del árbol importa.
- **`deadline`** — permite calcular ritmo necesario.

### Alcance del objetivo

```
alcance(goal) = { i ∈ Q : i ⪯ t para algún t ∈ goal.targetItems }
```

Todo lo que **precede** a un hito objetivo. Un ítem fuera del alcance es legítimo —el árbol
excede el objetivo a propósito— pero se hunde en el ranking mientras el objetivo esté activo.

### Ritmo

```
ritmoNecesario(goal, K, ahora) =
  |alcance(goal) \ K| / díasHasta(goal.deadline)
```

Ítems por día para llegar. Comparado con tu ritmo real de los últimos 30 días, produce la
única señal que importa: **vas a tiempo o no**.

> Es el número más incómodo del sistema y por eso tiene que estar a la vista. Un árbol que
> muestra progreso sin mostrar si alcanza es un árbol que consuela.

---

## 5. Ranking

```
puntaje(i) =
    peso(área(i))
  × factorObjetivo(i)
  × ( α · criticalityEfectivaNormalizada(i)
    + β · debilidad(i)
    + γ · disponibilidad(i) )
```

| Término | Qué aporta |
|---|---|
| `peso(área)` | Los pesos del objetivo activo. Sin objetivo, 1 para todas |
| `factorObjetivo` | 1 dentro del alcance, 0.2 fuera |
| `criticalityEfectiva` | Cuánto desbloquea |
| `debilidad` | Cuánto se está borrando |
| `disponibilidad` | 1 si `available`, 0.8 si `inProgress`, 0 si `locked` |

Valores iniciales: `α = 0.4`, `β = 0.4`, `γ = 0.2`. Son configuración, no constantes.

### Salida

Tres listas separadas, no una mezclada:

| Lista | Contenido | Tamaño |
|---|---|---|
| **Reforzar** | Cuellos de botella, por puntaje | ≤ 3 |
| **Avanzar** | Frontera exterior, por puntaje | ≤ 5 |
| **Repasar** | De `repaso-retencion.md` §6 | ≤ 10 |

Separadas porque son decisiones distintas. Mezclarlas obliga al aprendiz a inferir por qué un
ítem está arriba, y esa inferencia es exactamente lo que el sistema debería ahorrarle.

---

## 6. Explicabilidad obligatoria

**Toda recomendación va acompañada de su razón, generada del mismo cálculo.**

```ts
type Recommendation = {
  readonly itemId: ItemId;
  readonly score: number;
  readonly reasons: NonEmpty<Reason>;
};

type Reason =
  | { kind: "unblocks";      count: number }
  | { kind: "weakBottleneck"; retention: number; blocks: number }
  | { kind: "goalCritical";  goalName: string }
  | { kind: "phaseGating";   phaseName: string }
  | { kind: "decaying";      retention: number; daysSinceReview: number };
```

Ejemplos de presentación:

> **Reforzar — "Verbo to be: negaciones"**
> Retención 0.38 · bloquea 23 ítems sin dominar
>
> **Avanzar — "Present simple: preguntas"**
> Desbloquea 8 ítems · último ítem antes del desafío de Fase 1
>
> **Repasar — "Hiragana: fila か"**
> Sin repasar hace 34 días · retención 0.29

Un puntaje sin razón es un oráculo. Un oráculo no se puede discutir, y un sistema que no se
puede discutir se ignora cuando se equivoca en vez de corregirse.

**Regla de implementación:** las razones se derivan de los términos del puntaje. Si un
término pesó en el ranking, aparece; si no pesó, no. Nunca se redactan aparte.

---

## 7. Límites

**El grafo no sabe de dificultad real.** Criticidad mide estructura, no esfuerzo. Un ítem que
desbloquea 30 cosas puede llevarte una tarde o tres semanas, y el modelo no distingue. La
señal parcial son los fallos previos.

**Los pesos son una opinión.** `weights` lo escribís vos. Si le ponés 0.6 a japonés porque te
gusta más, el sistema va a optimizar hacia eso con toda la confianza del mundo. El álgebra es
correcta; la premisa es tuya.

**Sin datos, no hay ritmo.** `ritmoNecesario` necesita historial. El primer mes no dice nada
útil.

**No decide cuándo.** El sistema responde qué estudiar, no cuándo ni por cuánto tiempo. No
hay agenda ni recordatorios, y eso es deliberado: hay herramientas mejores para eso.

**El cuello de botella más grande puede no estar en el árbol.** Si no estás durmiendo, ningún
ranking lo va a detectar.
