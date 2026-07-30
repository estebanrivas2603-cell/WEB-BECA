# Reglas del árbol

> **Versión:** 1 · **Estado:** aprobado · **Actualizado:** 2026-07-29

Cómo se calcula qué puede estudiar el aprendiz y qué ve en pantalla.

Términos: [`../contexto/glosario.md`](../contexto/glosario.md).
Entidades: [`modelo-dominio.md`](./modelo-dominio.md).

## Índice

1. [Tres ejes independientes](#1-tres-ejes-independientes)
2. [Eje de acceso](#2-eje-de-acceso)
3. [Eje de visibilidad](#3-eje-de-visibilidad)
4. [Fronteras](#4-fronteras)
5. [Qué se dibuja](#5-qué-se-dibuja)
6. [Casos borde](#6-casos-borde)
7. [Complejidad](#7-complejidad)

---

## 1. Tres ejes independientes

Un ítem tiene simultáneamente tres estados que **no se combinan en una sola etiqueta**.

| Eje | Responde | Depende de |
|---|---|---|
| **Acceso** (`gate`) | ¿Puedo estudiarlo? | Prerrequisitos directos y presentaciones de evidencia |
| **Retención** (`retentionStatus`) | ¿Todavía lo tengo? | Historial de repaso y reloj |
| **Visibilidad** (`revealed`) | ¿Lo veo? | Fase revelada |

Colapsarlos produce contradicciones. Un ítem puede estar `mastered` + `needsReview` +
`revealed` a la vez, y eso es un estado perfectamente coherente: lo dominaste, se te está
borrando, y lo estás viendo.

**Ninguno se persiste.** Los tres se calculan a partir del contenido, el progreso y el reloj.

---

## 2. Eje de acceso

### Definiciones

Sea `Q` el dominio de conocimiento del área, `K` el estado de conocimiento y `sub(i)` las
presentaciones de evidencia del ítem `i`.

```
dominado(i)     ⟺  todo requisito de i tiene una presentación con outcome = "passed"
K               =  { i ∈ Q : dominado(i) }
habilitado(i)   ⟺  todo p ∈ directPrerequisiteIds(i) cumple dominado(p)
```

### Cálculo

```
gate(i) =
  "mastered"    si dominado(i)
  "inProgress"  si habilitado(i) ∧ 0 < |sub(i)| < |requisitos(i)|
  "available"   si habilitado(i) ∧ sub(i) = ∅
  "locked"      en otro caso
```

### Reglas

**Los prerrequisitos son conjuntivos.** Se requieren todos. Sin excepciones ni alternativas.

**La retención no bloquea.** Un prerrequisito en `needsReview` sigue habilitando. La
alternativa —que olvidar un ítem raíz bloquee media rama de un día para otro— es defendible
en teoría y desmoralizante en la práctica.

**Los prerrequisitos blandos no bloquean.** Nunca participan de `gate`. Solo alimentan la
recomendación y se dibujan distinto.

**Los ítems retirados no participan.** Se excluyen de `Q` para todo cálculo de acceso.

**Una presentación fallida no bloquea.** Un requisito con `outcome: "failed"` deja el ítem en
`inProgress`, no en `locked`. Fallar es parte de estudiar.

---

## 3. Eje de visibilidad

### Revelación de fases

```
reveladas(area) = { fase₁ } ∪ { faseₙ₊₁ : dominado(desafío(faseₙ)) }
faseActual(area) = la fase revelada de menor orden cuyo desafío no está dominado
```

La fase 1 siempre está revelada. Cada fase siguiente se revela al dominar el desafío de la
anterior.

> **Revelar no es habilitar.** Un ítem de la fase 3 puede estar `available` mientras la
> fase 3 no está revelada: existe, se puede estudiar, pero no se muestra todavía.
>
> Esta separación es lo que evita que la revelación progresiva viva en la interfaz. Es una
> función pura del progreso, verificable y testeable.

### Alcance de la vista

La vista por defecto muestra **la fase actual completa**. Fases anteriores accesibles como
historial; fases posteriores no reveladas, ocultas.

---

## 4. Fronteras

Definiciones estructurales, dependientes del estado.

```
fronteraExterior(K) = { q ∈ Q \ K : K ∪ {q} es estado válido }
fronteraInterior(K) = { q ∈ K     : K \ {q} es estado válido }
```

Con prerrequisitos conjuntivos, la frontera exterior coincide exactamente con los ítems
`available` **más** los `inProgress`.

La frontera interior es **estructural, no temporal**: son los ítems que *pudieron* haber
sido el último paso por *algún* camino. No es historial.

Para lo temporal existen dos conceptos aparte:

```
recientementeDominados(progreso, desde) = ítems con su última presentación después de `desde`
nuevoDisponible(K_antes, K_después)     = fronteraExterior(K_después) \ fronteraExterior(K_antes)
```

`nuevoDisponible` es lo que se muestra al dominar algo: *"esto se abrió"*.

---

## 5. Qué se dibuja

### Ítems visibles

Los de la fase actual. Además, los prerrequisitos directos de esa fase que vivan en fases
anteriores se dibujan atenuados, como anclaje de contexto — sin ellos el árbol de una fase
posterior aparece flotando sin origen.

### Representación por estado

| Acceso | Tratamiento visual |
|---|---|
| `locked` | Silueta atenuada, sin detalle |
| `available` | Contorno definido, énfasis activo |
| `inProgress` | Contorno activo con indicador de avance parcial |
| `mastered` | Sólido, tratamiento de completitud |

| Retención | Tratamiento visual |
|---|---|
| `fresh` | Sin marca |
| `fading` | Marca sutil |
| `needsReview` | Marca visible y persistente |

Los dos ejes se representan por canales visuales **distintos**: forma y relleno para el
acceso, marca superpuesta para la retención. Nunca por el mismo canal — se volverían
indistinguibles.

### Aristas

| Tipo | Trazo |
|---|---|
| Prerrequisito directo, origen dominado | Sólido, activo |
| Prerrequisito directo, origen sin dominar | Sólido, atenuado |
| Prerrequisito blando | Discontinuo, siempre atenuado |

Las aristas usan trazado ortogonal en la grilla. Las posiciones se escriben a mano en el
contenido; el render no las recalcula.

El detalle estético completo vive en `diseno/lenguaje-visual.md`.

---

## 6. Casos borde

| Caso | Regla |
|---|---|
| Ítem sin prerrequisitos | Raíz. `available` desde el inicio |
| Ítem retirado y dominado | Se conserva en el historial, no cuenta en porcentajes ni fronteras |
| Área sin ningún ítem dominado | `faseActual` = fase 1, frontera exterior = todas las raíces |
| Todas las fases dominadas | `faseActual` = última fase; el área se marca completa |
| Prerrequisito blando hacia un área inexistente | Error de validación E2, no un caso de ejecución |
| Presentación con `outcome: "pending"` | Cuenta para `inProgress`, no para `mastered` |
| Ítem dominado que gana un prerrequisito nuevo sin dominar | Conserva `mastered`, se marca `masteredUnderRelaxedPrereqs` |

Ese último caso es el único donde el estado de conocimiento deja de ser cerrado hacia abajo.
Es deliberado: destruir un logro real del aprendiz por una edición del contenido es peor que
tolerar la inconsistencia. El validador de integridad lo reporta.

---

## 7. Complejidad

Con `V` ítems y `E` aristas de prerrequisito:

| Función | Costo |
|---|---|
| `knowledgeState` | O(V · R), R = requisitos por ítem |
| `gate` de todos los ítems | O(V + E) |
| `fronteraExterior` | O(V + E) |
| `revealedPhases` | O(P), P = fases |
| `criticality` de todos | O(V · (V + E)) |

Escala esperada: unos 700 ítems y 2000 aristas por área. Todo salvo `criticality` es
imperceptible. `criticality` se memoiza por versión de contenido: solo cambia cuando cambia
el árbol, no cuando cambia el progreso.

**El estado derivado no tiene problema de rendimiento a esta escala.** Optimizarlo antes de
medir sería resolver el problema equivocado.
