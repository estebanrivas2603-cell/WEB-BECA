# Lenguaje visual

> **Versión:** 2 · **Estado:** aprobado · **Actualizado:** 2026-08-02

Cómo se ve el sistema y por qué.

Términos: [`../contexto/glosario.md`](../contexto/glosario.md).
Reglas de estado: [`../spec/reglas-arbol.md`](../spec/reglas-arbol.md).

> **Nota de versión.** La v1 resolvía la tensión "premium vs. videojuego" con *ornamento cero,
> estructura máxima* (un panel de control de nave). La v2 es un cambio de rumbo **deliberado**:
> el sistema pasa a un **mapa estelar** — el conocimiento como un cielo donde cada ítem es una
> estrella y cada prerrequisito, una línea de constelación. Lo que **no** cambia es el alma:
> todo elemento que codifica estado mapea a un dato real, la decoración jamás se hace pasar por
> dato, y los nodos no cambian de tamaño. La belleza se suma; la honestidad no se negocia.

## Índice

1. [La tensión y su resolución](#1-la-tensión-y-su-resolución)
2. [Tokens](#2-tokens)
3. [Anatomía de la estrella](#3-anatomía-de-la-estrella)
4. [Los dos canales](#4-los-dos-canales)
5. [Constelaciones (aristas)](#5-constelaciones-aristas)
6. [Tipografía](#6-tipografía)
7. [Movimiento](#7-movimiento)
8. [Pantallas](#8-pantallas)
9. [Accesibilidad](#9-accesibilidad)
10. [La línea que no se cruza](#10-la-línea-que-no-se-cruza)

---

## 1. La tensión y su resolución

La visión pide dos cosas que parecen opuestas:

> *"Debe sentirse premium. Limpio. Elegante."*
> *"Pero también debe mantener la sensación de videojuego."*

La v1 resolvió esto con contención total: cero ornamento. Funcionaba, pero se sentía como una
herramienta, no como un mundo. La v2 elige la otra salida de la tensión:

> **El conocimiento es un cielo. Cada ítem es una estrella; dominarlo la enciende. Cada
> prerrequisito es una línea de constelación que se dibuja cuando el camino se abre.**

La sensación de videojuego ya no viene solo de *ver el plan*, sino de **verlo iluminarse**: un
cielo casi apagado al principio que, a medida que dominás, se vuelve una constelación reconocible.

La regla que evita que esto degenere en adorno vacío es la misma de siempre, elevada a ley:

> **Cada estrella y cada línea es un dato. La decoración —el fondo, el polvo de estrellas— es
> visualmente subordinada y jamás confundible con un nodo real.**

Un cielo que se lee, no un fondo de pantalla.

---

## 2. Tokens

### Color

Estados (el canal de acceso). **Semánticos, uno por estado** — si un color de estado aparece,
significa algo:

```
--star-locked      #3a4150   estrella apagada: todavía no
--available        #4D9FFF   azul: podés estudiarla ahora
--progress         #7B6FF0   violeta: empezada, sin terminar
--mastered         #3DB27C   verde: dominada (encendida)
--review           #E0A24E   ámbar: se está borrando
--milestone        #D4A855   dorado: hito, donde el árbol toca el mundo real
```

Cielo y superficies:

```
--sky-far          #05070b   fondo profundo del cielo
--sky-near         #0b0f16   cielo cercano (gradiente sutil, no decorativo: da profundidad de capa)
--surface          #12151A   paneles (vidrio sobre el cielo)
--surface-raised   #1A1E25   elementos elevados
--border           #252A33   separadores
--border-strong    #363D48   bordes definidos

--text             #E6E9ED   texto principal
--text-muted       #939BA7   secundario
--text-faint       #5A616D   terciario, ítems bloqueados
```

Tinte por dimensión (el **núcleo** de la estrella lleva el tinte que **codifica su dimensión**
— es dato, no adorno; por eso está permitido y va con leyenda):

```
--dim-grammar      #56B4E9   celeste
--dim-vocabulary   #CC79A7   magenta
--dim-listening    #009E73   verde
--dim-speaking     #E69F00   naranja
--dim-reading      #F0E442   amarillo
--dim-writing      #D55E00   bermellón
```

Paleta derivada de Okabe-Ito, elegida por **separación bajo daltonismo** (deuteranopía/
protanopía), no por luminancia pareja. El estado **no** viaja por el matiz del núcleo: viaja por
el **anillo** de la estrella (presencia y grosor), un canal de forma independiente del color
(ver §4 y §9). Así el núcleo siempre significa dimensión y el anillo siempre significa estado —
nunca compiten.

### Polvo de estrellas (decoración declarada)

El fondo lleva estrellas decorativas. Para que **nunca** se confundan con datos, cumplen una
regla dura: radio ≤ 1 px, opacidad ≤ 0.25, sin glow, sin label, sin interacción. Una estrella de
dato mide ≥ 5 px, tiene glow o label y es focusable. La diferencia es evidente a simple vista.

### Espaciado, grilla, radios

Escala de 4 px: `4 8 12 16 24 32 48 64`. Grilla del árbol: **112 px × 96 px** (una celda por
`GridPosition`, sin cambios respecto de v1 — la geometría se conserva). Radios: `--radius-panel 14px`.

```
--star-r          5px    radio de la estrella de dato
--star-r-hub      7px    hito / desafío: MISMO peso visual, glifo distinto (no mayor tamaño de nodo)
--glow-available  0 0 14px rgb(77 159 255 / 45%)
--glow-mastered   0 0 12px rgb(61 178 124 / 40%)
```

---

## 3. Anatomía de la estrella

```
              ·  (polvo de fondo, decorativo)
        ╲
         ★  ← estrella: brillo = estado, núcleo = tinte de dimensión, marca ámbar = retención
        Present simple:
        afirmaciones          ← label, 2 líneas máximo, debajo de la estrella
```

| Elemento | Regla |
|---|---|
| Estrella | Círculo de 5 px (7 px el hub de hito/desafío, mismo peso, glifo distinto). **Nunca** varía por importancia |
| Núcleo | Tinte de `--dim-*` según la dimensión del ítem |
| Brillo | Codifica el estado de acceso (§4). Un solo tipo de glow por estrella |
| Label | 2 líneas máximo, debajo. Si no entra, el título es demasiado largo |
| Marca de retención | Punto/anillo ámbar (§4). Canal separado |

El detalle completo —enunciado, sub-habilidades, requisitos, verificadores, fuente— vive en el
panel al seleccionar. **La estrella muestra identidad, dimensión y estado. Nada más.**

---

## 4. Los dos canales

**Regla central del sistema visual.** Un ítem tiene dos estados simultáneos e independientes:
acceso y retención. Van en canales visuales **distintos**.

### Canal 1 — Acceso: el anillo de la estrella (forma, no matiz)

El núcleo lleva el color de la **dimensión**; el estado va en el **anillo** (presencia y grosor,
en blanco neutro) más un halo de color como refuerzo secundario. Así el estado se lee en escala
de grises y no compite con el matiz de dimensión.

| Estado | Estrella |
|---|---|
| `locked` | núcleo atenuado (opacidad 0.4), **sin anillo**, label `--text-faint` |
| `available` | núcleo pleno + **anillo fino** blanco + halo azul, label `--text` |
| `inProgress` | núcleo pleno + **arco de avance** violeta alrededor |
| `mastered` | núcleo pleno + **anillo grueso** blanco + halo verde; sus líneas salientes se encienden |

El **recomendado** (el que sugiere "Avanzar") lleva un anillo azul distintivo y estático — un
marcador "empezá aquí" que no depende del movimiento (además del glow que respira).

### Canal 2 — Retención: marca superpuesta

| Estado | Marca |
|---|---|
| `fresh` | Ninguna |
| `fading` | Punto ámbar 4 px, junto a la estrella |
| `needsReview` | Anillo ámbar, pulso lento |

Una estrella dominada que necesita repaso se ve **verde encendida con anillo ámbar**: lo lograste,
y se está yendo.

### Canal 3 — Visibilidad

Los ítems no revelados **no se dibujan**. Solo la fase actual. Excepción: los prerrequisitos de
fases anteriores, al 50%, como anclaje.

---

## 5. Constelaciones (aristas)

Un prerrequisito es una **línea de constelación** entre dos estrellas. La línea sigue el
**ruteo ortogonal** del árbol (baja desde la estrella de origen, cruza en el punto medio, entra
a la de destino) — segmentos rectos, sin curvas ni diagonales. Esa ortogonalidad es lo que hace
que el mapa se lea como un plan y no como una telaraña, y es exactamente el trazado que valida
`check-layout` (por eso lo que se dibuja es lo que se verifica). La línea se **enciende** cuando
la estrella de origen está dominada: la constelación que construís a medida que dominás el cielo.

| Tipo | Trazo |
|---|---|
| Prerrequisito directo, origen dominado | 1.5 px, encendida (`--mastered` al 70%) |
| Prerrequisito directo, origen sin dominar | 1 px, `--border-strong`, tenue |
| Prerrequisito blando | 1 px discontinuo `4 4`, `--border`, atenuado |

Sin puntas de flecha: la dirección la da la posición vertical. Al seleccionar una estrella, sus
líneas entrantes y salientes suben a `--available` y el resto baja al 25%.

---

## 6. Tipografía

```
--font-ui     Inter, system-ui, sans-serif
--font-mono   'JetBrains Mono', ui-monospace, monospace
```

| Uso | Tamaño | Peso | Interletrado |
|---|---|---|---|
| Label de estrella | 12 px | 500 | −0.01em |
| Título de panel | 20 px | 600 | −0.02em |
| Cuerpo | 14 px | 400 | 0 |
| Etiqueta | 11 px | 500 | 0.04em, versalitas |
| Números | 13 px | 500 | monoespaciada, cifras tabulares |

Cifras tabulares en porcentajes y retenciones: sin eso, los números bailan al actualizarse.

---

## 7. Movimiento

El movimiento **informa**; el poco que decora está reservado al cielo y es sutil.

| Evento | Animación | Duración |
|---|---|---|
| Estrella disponible | Twinkle suave (opacidad/escala), **solo** en `available` | 3 s, bucle |
| Estrella recomendada | Glow que respira (el nodo que sugiere "Avanzar") | 3 s, bucle |
| Ítem pasa a dominado | Contorno → sólido, se enciende | 400 ms |
| Prerrequisito se abre | La línea de constelación se **dibuja** (`stroke-dashoffset`) | 500 ms |
| Ítem nuevo disponible | Ignición: aparece el brillo, escala 0.96 → 1, escalonado | 300 ms, 60 ms stagger |
| `needsReview` | Pulso de opacidad del anillo | 2 s, bucle |
| Panorámica y zoom | Sin transición | — |

Curva: `cubic-bezier(0.32, 0.72, 0, 1)`. Solo `transform`/`opacity` (GPU); sin bucle en JS.

**Todo respeta `prefers-reduced-motion`.** Con la preferencia activa: sin twinkle, sin respiración,
sin dibujado; los cambios de estado son instantáneos y `needsReview` es un anillo fijo. El sistema
queda 100% legible sin una sola animación.

---

## 8. Pantallas

### El árbol es la pantalla (protagonista)

Cielo a viewport completo con panorámica y zoom. A la **izquierda**, un **riel** fino de áreas
(inicial + anillo de avance + punto de confianza; la activa, resaltada). **Arriba**, una **barra
de estado** delgada del área activa: fase, `n/total`, ritmo respecto del objetivo, confianza. El
objetivo y el respaldo se pliegan en un menú. Al seleccionar una estrella, el panel de detalle
entra como **overlay de vidrio** sobre el cielo; el árbol no se reacomoda.

### El ritmo va primero

En la barra, **el ritmo respecto del objetivo**: días hasta el examen, ítems que faltan, si vas a
tiempo (verde/ámbar). Es el número más incómodo del sistema y va a la vista.

> Un árbol que muestra progreso sin mostrar si alcanza es un árbol que consuela.

### Panel de ítem

Enunciado, sub-habilidades, requisitos con su verificador, presentaciones, **fuente citada**, y
qué desbloquea. La fuente va visible: es lo que separa esto de una lista inventada.

### Hoy

Reforzar, Avanzar, Repasar — cada una con su razón escrita. Nunca un puntaje sin explicación.

---

## 9. Accesibilidad

**Nunca solo color.** Cada estado tiene un segundo indicador:

| Estado | Color | Segundo indicador |
|---|---|---|
| `locked` | Apagado | Sin glow, label atenuado |
| `available` | Azul | Glow + twinkle |
| `inProgress` | Violeta | Arco de avance |
| `mastered` | Verde | Sólida + líneas encendidas |
| `needsReview` | Ámbar | Anillo |

El **tinte de dimensión** nunca es el único portador de una diferencia crítica de estado (el
estado va por brillo/forma); los seis tintes son de luminancia pareja para no depender del matiz.
Leyenda de dimensiones disponible en el menú.

Contraste mínimo 4.5:1 para texto, 3:1 para bordes/estrellas de dato. `--text-faint` sobre el
cielo se usa **solo** en ítems bloqueados. Foco de teclado visible: anillo de 2 px en
`--available`, offset 2 px. El árbol se recorre con flechas; Enter abre el panel.

---

## 10. La línea que no se cruza

El cambio a mapa estelar **suma belleza**; no toca la honestidad. Lo prohibido sigue prohibido, y
se agrega lo que protege la distinción dato/decoración.

| Prohibido | Por qué |
|---|---|
| Que el polvo de estrellas se confunda con un nodo | Sería decoración haciéndose pasar por dato — el pecado capital del sistema (ver §2) |
| Glow en estados no accionables (más de un tipo por estrella) | Si todo brilla, nada destaca |
| Curvas o diagonales decorativas en las líneas | Una constelación es recta; una telaraña, no |
| Estrellas de tamaño variable por "importancia" | Mentiría sobre importancia; el tamaño no es un canal |
| Confeti, insignias, rachas | El sistema no otorga puntos. La recompensa es ver el cielo encenderse |
| Tinte de dimensión como único indicador de estado | El estado va por brillo/forma, no por matiz (§9) |
| Modo claro | El cielo se diseñó oscuro. Un modo claro sería otro diseño |

> Lo que hace que esto se sienta como un juego es **ver el cielo encenderse a medida que dominás**.
> No un fondo bonito: una constelación que **construís** y que dice la verdad sobre lo que sabés.
