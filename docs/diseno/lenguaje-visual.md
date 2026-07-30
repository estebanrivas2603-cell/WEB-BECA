# Lenguaje visual

> **Versión:** 1 · **Estado:** aprobado · **Actualizado:** 2026-07-29

Cómo se ve el sistema y por qué.

Términos: [`../contexto/glosario.md`](../contexto/glosario.md).
Reglas de estado: [`../spec/reglas-arbol.md`](../spec/reglas-arbol.md).

## Índice

1. [La tensión y su resolución](#1-la-tensión-y-su-resolución)
2. [Tokens](#2-tokens)
3. [Anatomía del nodo](#3-anatomía-del-nodo)
4. [Los dos canales](#4-los-dos-canales)
5. [Aristas](#5-aristas)
6. [Tipografía](#6-tipografía)
7. [Movimiento](#7-movimiento)
8. [Pantallas](#8-pantallas)
9. [Accesibilidad](#9-accesibilidad)
10. [Lo que no se hace](#10-lo-que-no-se-hace)

---

## 1. La tensión y su resolución

La visión pide dos cosas que parecen opuestas:

> *"Debe sentirse premium. Apple. Diseño limpio. Minimalismo. Elegancia."*
> *"Pero también debe mantener la sensación de videojuego."*

Un árbol de foco de Hearts of Iron IV es lo contrario del minimalismo: bordes ornamentados,
texturas, dorados, íconos ilustrados. Copiar eso da un resultado recargado. Copiar solo Apple
da un panel de administración elegante y muerto.

**La resolución:**

> **La sensación de videojuego viene de la estructura visible, no del ornamento.**

Lo que hace que un árbol de foco se sienta como un juego no son los marcos dorados. Es ver el
camino completo, ver qué está cerrado, ver qué se abre cuando terminás algo, y ver que hay un
plan detrás. Eso es información, no decoración.

Entonces: **ornamento cero, estructura máxima.** Fondo oscuro, geometría precisa, un solo
acento, conectores ortogonales. La riqueza está en el grafo; la contención, en todo lo demás.

Un panel de control de una nave, no un pergamino.

---

## 2. Tokens

### Color

```
--canvas          #0A0C0F    fondo del árbol
--surface         #12151A    paneles, tarjetas
--surface-raised  #1A1E25    elementos elevados
--border          #252A33    separadores
--border-strong   #363D48    bordes definidos

--text            #E6E9ED    texto principal
--text-muted      #939BA7    secundario
--text-faint      #5A616D    terciario, ítems bloqueados

--available       #4D9FFF    azul: podés estudiarlo ahora
--progress        #7B6FF0    violeta: empezado, sin terminar
--mastered        #3DB27C    verde: dominado
--review          #E0A24E    ámbar: se está borrando
--milestone       #D4A855    dorado: hito
```

Cinco colores semánticos, uno por estado. **Ninguno decorativo.** Si un color aparece en
pantalla, significa algo.

El dorado de los hitos es el único guiño explícito al género, y está reservado para los
puntos donde el árbol toca el mundo real.

### Espaciado

Escala de 4 px: `4 8 12 16 24 32 48 64`.

Grilla del árbol: **112 px horizontal, 96 px vertical**. Una unidad de `GridPosition` equivale
a una celda. Suficiente para que un nodo respire y las aristas se lean.

### Radios y elevación

```
--radius-node     10px
--radius-panel    14px

--glow-available  0 0 24px rgba(77,159,255,0.25)
```

Un solo efecto de brillo, y solo en el estado accionable. Si todo brilla, nada destaca.

---

## 3. Anatomía del nodo

```
    ┌──────────────────────────┐
    │  ◆                    ⟳  │   ← ícono de tipo · marca de retención
    │                          │
    │  Present simple:         │   ← título, 2 líneas máximo
    │  afirmaciones            │
    │                          │
    │  ▓▓▓▓▓▓░░░░              │   ← avance de evidencias (solo en progreso)
    └──────────────────────────┘
         96 × 72 px
```

| Elemento | Regla |
|---|---|
| Ancho | 96 px fijo. Uniforme: las diferencias de tamaño mentirían sobre importancia |
| Alto | 72 px, 88 px si muestra avance |
| Ícono de tipo | Rombo para hito, círculo para desafío de fase, nada para ítem común |
| Título | 2 líneas máximo, con elipsis. Si no entra, el título es demasiado largo |
| Avance | Solo visible en `inProgress` |

El detalle completo —enunciado, sub-habilidades, requisitos, verificadores, fuente— vive en el
panel lateral al seleccionar. **El nodo muestra identidad y estado. Nada más.**

---

## 4. Los dos canales

**Regla central del sistema visual.**

Un ítem tiene dos estados simultáneos e independientes: acceso y retención. Se codifican en
canales visuales **distintos**. Usar el mismo canal los volvería indistinguibles.

### Canal 1 — Acceso: relleno y borde

| Estado | Relleno | Borde | Texto |
|---|---|---|---|
| `locked` | `--surface` al 40% | `--border` | `--text-faint` |
| `available` | `--surface-raised` | `--available`, 1.5 px + brillo | `--text` |
| `inProgress` | `--surface-raised` | `--progress`, 1.5 px | `--text` |
| `mastered` | `--mastered` al 12% | `--mastered` | `--text` |

### Canal 2 — Retención: marca superpuesta

| Estado | Marca |
|---|---|
| `fresh` | Ninguna |
| `fading` | Punto ámbar 4 px, esquina superior derecha |
| `needsReview` | Anillo ámbar 6 px, con pulso lento |

Un ítem dominado que necesita repaso se ve **verde con anillo ámbar**. Las dos verdades a la
vez: lo lograste, y se está yendo.

### Canal 3 — Visibilidad

No es un tratamiento: los ítems no revelados **no se dibujan**. Solo se muestra la fase actual.

Excepción: los prerrequisitos de fases anteriores se dibujan al 50% de opacidad, como anclaje.
Sin ellos, el árbol de una fase posterior aparece flotando sin origen.

---

## 5. Aristas

Trazado **ortogonal**: salida vertical desde el borde inferior, tramo horizontal en el punto
medio, entrada vertical al borde superior. Sin curvas ni diagonales — la ortogonalidad es lo
que hace que un árbol de foco se lea como un plan y no como una telaraña.

| Tipo | Trazo |
|---|---|
| Prerrequisito directo, origen dominado | 2 px, `--mastered` al 60% |
| Prerrequisito directo, origen sin dominar | 2 px, `--border-strong` |
| Prerrequisito blando | 1.5 px discontinuo `4 4`, `--border`, siempre atenuado |

Radio de 6 px en los quiebres. Sin puntas de flecha: la dirección la da la posición vertical.

Al seleccionar un nodo, sus aristas entrantes y salientes suben a `--available` y el resto baja
al 30%. Es la forma más rápida de responder *"¿de qué depende esto y qué habilita?"*.

---

## 6. Tipografía

```
--font-ui     Inter, system-ui, sans-serif
--font-mono   'JetBrains Mono', ui-monospace, monospace
```

| Uso | Tamaño | Peso | Interletrado |
|---|---|---|---|
| Título de nodo | 13 px | 500 | −0.01em |
| Título de panel | 20 px | 600 | −0.02em |
| Cuerpo | 14 px | 400 | 0 |
| Etiqueta | 11 px | 500 | 0.04em, versalitas |
| Números | 13 px | 500 | monoespaciada, cifras tabulares |

Cifras tabulares en porcentajes y retenciones: sin eso, los números bailan al actualizarse y
el panel se siente inestable.

---

## 7. Movimiento

El movimiento **informa**; no decora.

| Evento | Animación | Duración |
|---|---|---|
| Ítem pasa a dominado | Relleno de contorno a sólido | 400 ms |
| Ítem nuevo disponible | Aparece el brillo, escala 0.96 → 1 | 300 ms, escalonado 60 ms |
| Fase revelada | Fundido de entrada del bloque, desde arriba | 600 ms |
| `needsReview` | Pulso de opacidad del anillo, 0.4 → 1 | 2 s, en bucle |
| Panorámica y zoom | Sin transición | — |

Curva: `cubic-bezier(0.32, 0.72, 0, 1)`.

El escalonado de "nuevo disponible" es el único momento deliberadamente satisfactorio del
sistema: dominás un ítem y ves abrirse lo que sigue, uno tras otro. Es la recompensa del
árbol, y por eso es la única animación que se permite llamar la atención.

**Todo respeta `prefers-reduced-motion`.** Con la preferencia activa, los cambios de estado
son instantáneos y el pulso de `needsReview` se reemplaza por un anillo fijo.

---

## 8. Pantallas

### Panel principal

Una tarjeta por área. Cada una: nombre, fase actual, barra de avance, cantidad de ítems que
necesitan repaso.

Y arriba de todo, **el ritmo respecto del objetivo**: días hasta el examen, ítems que faltan,
si vas a tiempo. En verde, ámbar o rojo.

> Es el número más incómodo del sistema y va primero, no escondido en una pestaña. Un árbol
> que muestra progreso sin mostrar si alcanza es un árbol que consuela.

### Árbol

Lienzo a pantalla completa con panorámica y zoom. Encabezado de fase fijo arriba. Al
seleccionar un ítem, se abre panel lateral a la derecha; el árbol no se reacomoda.

### Panel de ítem

Enunciado, sub-habilidades, requisitos de evidencia con su verificador, presentaciones
registradas, fuente citada, y qué desbloquea.

La fuente va visible, no escondida. Es lo que separa este sistema de una lista inventada.

### Hoy

Las tres listas de la recomendación —Reforzar, Avanzar, Repasar— cada una con su razón escrita.
Nunca un puntaje sin explicación.

---

## 9. Accesibilidad

**Nunca solo color.** Cada estado tiene un segundo indicador:

| Estado | Color | Segundo indicador |
|---|---|---|
| `locked` | Atenuado | Sin borde definido |
| `available` | Azul | Brillo |
| `inProgress` | Violeta | Barra de avance |
| `mastered` | Verde | Relleno sólido |
| `needsReview` | Ámbar | Anillo |

Contraste mínimo 4.5:1 para texto, 3:1 para bordes. `--text-faint` sobre `--canvas` queda
justo en el límite y se usa **solo** en ítems bloqueados, donde la ilegibilidad parcial es
intencional.

Foco de teclado visible en todo elemento interactivo: anillo de 2 px en `--available`, offset
2 px. El árbol se recorre con flechas; Enter abre el panel.

---

## 10. Lo que no se hace

| Prohibido | Por qué |
|---|---|
| Degradados decorativos | Ruido sin información |
| Sombras para "profundidad" | Solo elevación real: paneles sobre lienzo |
| Más de un acento por pantalla | Compite con la información |
| Íconos ilustrados en los nodos | Un ícono por ítem es imposible de mantener |
| Confeti, insignias, rachas | El sistema no otorga puntos. La recompensa es ver el árbol crecer |
| Nodos de tamaño variable | Mentiría sobre importancia |
| Texturas, marcos, ornamento | Confunde género con calidad |
| Modo claro | El árbol se diseñó para fondo oscuro. Un modo claro sería otro diseño, no una variante |

> Lo que hace que esto se sienta como un juego es **ver el plan completo y ver cómo se abre**.
> No los bordes dorados.
