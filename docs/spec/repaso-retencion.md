# Repaso y retención

> **Versión:** 1 · **Estado:** aprobado · **Actualizado:** 2026-07-29

Cómo el sistema detecta que algo aprendido se está borrando.

Términos: [`../contexto/glosario.md`](../contexto/glosario.md).

## Índice

1. [El problema](#1-el-problema)
2. [Modelo de retención](#2-modelo-de-retención)
3. [Eventos de repaso](#3-eventos-de-repaso)
4. [Umbrales](#4-umbrales)
5. [La retención no bloquea](#5-la-retención-no-bloquea)
6. [Qué repasar hoy](#6-qué-repasar-hoy)
7. [Relación con Anki](#7-relación-con-anki)
8. [Calibración y honestidad](#8-calibración-y-honestidad)

---

## 1. El problema

> *"Si aprendo algo hoy y dentro de tres meses lo olvidé, el sistema debe detectarlo."*
> — visión, línea 301

Un árbol donde todo lo dominado queda dominado para siempre miente por acumulación. A los
seis meses muestra un bosque verde que no corresponde a nada.

El repaso espaciado es la técnica con mayor respaldo empírico en ciencias del aprendizaje.
El sistema no lo reinventa: lo aplica al nivel de competencia, no de tarjeta.

**Diferencia clave con un sistema de tarjetas:** un ítem acá es una competencia, no un dato.
Los intervalos se miden en semanas y meses, no en días. Repasar "afirmaciones en present
simple" no es ver una tarjeta: es volver a producir.

---

## 2. Modelo de retención

Decaimiento exponencial con estabilidad creciente.

```
R(t) = exp(−t / S)
```

- `t` — días desde el último repaso (o desde el dominio inicial, si no hubo repasos)
- `S` — estabilidad en días, persistida por ítem
- `R` — retención estimada, entre 0 y 1

### Estado persistido

```ts
type RetentionState = {
  readonly itemId: ItemId;
  readonly repetitions: number;
  readonly stability: number;      // días
  readonly lastReviewedAt: Timestamp;
};
```

**Esto se guarda.** No es derivable del progreso ni del contenido.

La regla *"si se puede derivar, se deriva"* aplica a la **etiqueta** `retentionStatus`, no a
los parámetros que la producen. Con un solo timestamp no hay intervalos crecientes, y sin
intervalos crecientes el quinto repaso decae igual que el primero: eso es un temporizador,
no repaso inteligente.

### Actualización de la estabilidad

| Resultado | Efecto | Racional |
|---|---|---|
| `solid` | `S ← S × 2.5` | Lo recordaste bien: el próximo intervalo puede ser mucho mayor |
| `shaky` | `S ← S × 1.2` | Lo recordaste con esfuerzo: crecimiento leve |
| `failed` | `S ← S₀`, `repetitions ← 0` | Se perdió: volver al principio |

Estabilidad inicial `S₀ = 7` días al dominar el ítem.

### Ajuste por dificultad histórica

Un ítem que costó dominar se olvida más rápido. La señal ya existe: las presentaciones
fallidas se conservan.

```
S₀_efectiva = S₀ / (1 + fallosPrevios × 0.3)
```

Un ítem dominado al primer intento arranca en 7 días. Uno que costó tres intentos fallidos
arranca en ~3,7. Es la única parte del modelo que usa el historial de fracasos, y por eso
ese historial no se borra.

---

## 3. Eventos de repaso

```ts
type ReviewEvent = {
  readonly itemId: ItemId;
  readonly reviewedAt: Timestamp;
  readonly outcome: "solid" | "shaky" | "failed";
};
```

**Se acumulan, no se pisan.** El historial completo es lo que permite recalcular la
retención con otro algoritmo el día que este se demuestre mal calibrado. Guardar solo el
último estado destruiría esa posibilidad.

### Qué cuenta como repaso

Volver a satisfacer **al menos uno** de los requisitos de evidencia del ítem, con su
verificador. Un repaso no exige artefacto nuevo registrado —sería demasiada fricción y la
fricción mata el hábito— pero sí exige haber hecho la tarea, no haberla mirado.

Excepción: un repaso con resultado `failed` **sí** debería registrar artefacto, porque es
información valiosa sobre qué exactamente falló.

---

## 4. Umbrales

| Retención | Estado | Significado |
|---|---|---|
| `R > 0.85` | `fresh` | Disponible |
| `0.70 < R ≤ 0.85` | `fading` | Se está debilitando |
| `R ≤ 0.70` | `needsReview` | Hay que repasarlo |

Con `S = 7` días, `needsReview` llega a los ~2,5 días. Con `S = 60`, a los ~21. Con `S = 180`,
a los ~64.

Los umbrales son configurables por área. Los kanji se olvidan más rápido que un concepto
matemático, y el aprendiz puede ajustar sin tocar código.

---

## 5. La retención no bloquea

**Decisión de diseño explícita.**

Un ítem en `needsReview` sigue habilitando a sus dependientes. La retención nunca cambia
`gate`.

### La alternativa, y por qué se descarta

Si la retención bloqueara, olvidar un ítem raíz volvería `locked` media rama de un día para
otro. Sería teóricamente más honesto —si olvidaste la base, no estás listo para lo de
arriba— y en la práctica destructivo: abrís la app un lunes y descubrís que perdiste treinta
nodos por no haber repasado uno.

Un sistema que castiga por abrirlo se deja de abrir.

### Dónde sí pesa la retención

- En la **recomendación**: un cuello de botella con retención baja es la máxima prioridad.
- En los **desafíos de fase**: un desafío no debería aprobarse con la mitad de la fase en
  `needsReview`. Regla: si más del 30% de los ítems de la fase están en `needsReview`, el
  desafío se marca como *no recomendado* — advertencia, no bloqueo.
- En los **porcentajes**: `needsReview` cuenta como dominado. Si no, la barra retrocede sola
  y desmoraliza sin aportar información que la marca visual no dé ya.

---

## 6. Qué repasar hoy

```
paraRepasar(area, ahora) =
  ítems dominados con retentionStatus ∈ { needsReview, fading }
  ordenados por:
    1. criticality descendente   (cuántos ítems bloquea)
    2. retención ascendente      (cuán perdido está)
    3. fecha de dominio          (más viejo primero)
```

**El orden importa más que la lista.** Con cien ítems en `needsReview`, repasar los cinco de
mayor criticidad vale más que repasar cincuenta al azar: son los que sostienen todo lo demás.

### Presupuesto diario

La lista se corta en un máximo configurable (por defecto 10). Una cola infinita de repasos
produce abandono, y el abandono cuesta más que el olvido.

---

## 7. Relación con Anki

**El sistema no reemplaza a Anki. No debe intentarlo.**

| Herramienta | Para qué |
|---|---|
| **Anki** | Datos atómicos: kana, kanji, vocabulario, fórmulas. Miles de repeticiones, intervalos cortos, fricción cero |
| **Este sistema** | Competencias: producir, explicar, resolver. Decenas de ítems, intervalos largos, evidencia con verificador |

Se conectan por el verificador `srsAccuracy`: un ítem de vocabulario puede declarar como
requisito "tasa de acierto ≥ 90% en el mazo X". El sistema no guarda las tarjetas; lee el
resultado.

> Construir un motor de tarjetas acá sería reconstruir peor algo que ya existe, es gratis y
> tiene veinte años de calibración. La única razón para hacerlo sería la ilusión de
> completitud.

---

## 8. Calibración y honestidad

**Los números de este documento no están validados.**

`S₀ = 7`, el multiplicador `2.5`, los umbrales `0.85` y `0.70`: son puntos de partida
razonables tomados de la familia SM-2, no valores derivados de tus datos.

La calibración correcta requiere meses de historial propio. Por eso:

1. Los eventos de repaso se guardan **completos**, no resumidos. Con el historial se puede
   recalcular todo con otro algoritmo.
2. Los parámetros son **configuración**, no constantes en el código.
3. La estructura del modelo importa más que sus constantes: que exista estabilidad creciente
   por ítem con historial persistido es lo que permite mejorar. Los números se ajustan.

**Señal de que está mal calibrado:** si repasás un ítem marcado `needsReview` y siempre sale
`solid`, los intervalos son demasiado cortos. Si sale `failed` seguido, demasiado largos.
Esa señal está en los datos desde el primer mes.
