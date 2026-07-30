# Investigación — Matemáticas

> **Versión:** 1 · **Estado:** aprobado · **Actualizado:** 2026-07-29

Diseño de fases del área de Matemáticas, con las fuentes que lo respaldan.

## Índice

1. [La ventaja de esta área](#1-la-ventaja-de-esta-área)
2. [Fuentes](#2-fuentes)
3. [Dimensiones](#3-dimensiones)
4. [Diseño de fases](#4-diseño-de-fases)
5. [Prerrequisitos: los que importan](#5-prerrequisitos-los-que-importan)
6. [Hitos](#6-hitos)
7. [Verificadores](#7-verificadores)
8. [Qué falta verificar](#8-qué-falta-verificar)

---

## 1. La ventaja de esta área

Matemáticas es, con diferencia, **el área más fácil de modelar bien**. Tres razones:

**El destino está publicado.** MEXT publica exámenes reales con sus respuestas. El nodo
terminal no se estima: se lee.

**La secuencia es casi universal.** El orden aritmética → álgebra → funciones → trigonometría
está validado por prácticamente todos los currículos del mundo y formalizado por ALEKS, que
usa la misma teoría que este proyecto.

**El verificador es gratis y perfecto.** Toda respuesta tiene clave. `answerKey` cubre el área
entera, sin corrector humano, sin ambigüedad.

> Es la única de las tres áreas donde el aprendiz **puede** ser su propio verificador sin
> riesgo: en matemática te equivocás y la clave te lo dice. En japonés te equivocás y nadie te
> lo dice nunca.

---

## 2. Fuentes

| Fuente | Qué aporta | Autoridad |
|---|---|---|
| **Exámenes MEXT publicados** (Matemática A) | El nodo terminal, exacto | **Máxima** |
| **ALEKS / Knowledge Space Theory** | Progresión con prerrequisitos explícitos, aritmética → cálculo | **Alta** — misma teoría que este sistema |
| **Khan Academy** | Secuencia por tema, con ejercicios y clave | Media-alta |

ALEKS es la fuente más relevante conceptualmente: está construida sobre Knowledge Space
Theory, o sea que su estructura de prerrequisitos **ya es un espacio de conocimiento validado
empíricamente**. No hay que traducir de un paradigma a otro.

---

## 3. Dimensiones

Una sola: `core`.

A diferencia de los idiomas, matemática no tiene ejes receptivos y productivos separados. Se
resuelve o no se resuelve. Modelar dimensiones acá sería complejidad sin información.

> Que el modelo *permita* varias dimensiones no obliga a usarlas. Un área con una sola
> dimensión es un caso válido, no una carencia.

---

## 4. Diseño de fases

| Fase | Nombre | Contenido | Qué significa haberla superado |
|---|---|---|---|
| **1** | Aritmética | Operaciones, fracciones, decimales, porcentajes, potencias, raíces | Operar con números racionales sin calculadora, con seguridad |
| **2** | Álgebra elemental | Expresiones, ecuaciones lineales, sistemas, desigualdades | Traducir un problema a ecuación y resolverlo |
| **3** | Álgebra y funciones | Cuadráticas, factorización, función lineal y cuadrática, gráficas | Manipular expresiones y leer funciones en su gráfica |
| **4** | Geometría y trigonometría | Figuras, teorema de Pitágoras, razones trigonométricas, identidades | Resolver triángulos y problemas geométricos |
| **5** | Discreta y análisis | Sucesiones, progresiones, combinatoria, probabilidad, estadística | Nivel del examen MEXT completo |

### Por qué estos cortes

**Fase 1 / Fase 2 — el corte de la abstracción.** Pasar de operar con números a operar con
letras es la primera discontinuidad conceptual real. Es también donde queda la mayoría de los
huecos arrastrados de la escuela.

**Fase 2 / Fase 3 — el corte del grado dos.** La cuadrática exige factorización, completar
cuadrados y entender raíces. Es el primer contenido que no se puede resolver por
procedimiento mecánico.

**Fase 3 / Fase 4 — el corte del cambio de representación.** La trigonometría obliga a moverse
entre geometría, álgebra y funciones a la vez.

**Fase 4 / Fase 5 — el corte del razonamiento discreto.** Combinatoria y probabilidad usan un
tipo de razonamiento distinto: contar sin enumerar.

---

## 5. Prerrequisitos: los que importan

| Ítem | Prerrequisitos | Por qué |
|---|---|---|
| Fracciones algebraicas | Fracciones numéricas, expresiones algebraicas | Es la misma regla con letras |
| Ecuación cuadrática | Factorización, raíces cuadradas, ecuaciones lineales | Todos sus métodos dependen de esos tres |
| Función cuadrática | Ecuación cuadrática, plano cartesiano | La gráfica es la ecuación vista de otro modo |
| Razones trigonométricas | Pitágoras, semejanza, fracciones | Son razones entre lados |
| Probabilidad | Combinatoria, fracciones | La probabilidad es un cociente de conteos |

**Las fracciones son el nodo de mayor criticidad del área.** Aparecen en álgebra, en
trigonometría, en probabilidad y en estadística. Un hueco ahí se manifiesta como "no entiendo
trigonometría" cuatro fases después, y nadie hace la conexión.

> Este es exactamente el caso que justifica mapear el árbol desde cero absoluto en vez de
> desde el nivel actual: los huecos de aritmética no se sienten como huecos de aritmética. Se
> sienten como incapacidad para lo avanzado.

---

## 6. Hitos

| Hito | Fase | Verificación externa |
|---|---|---|
| Aritmética sólida | 1 | Examen propio cronometrado, con clave |
| Álgebra funcional | 3 | Sección de álgebra de un examen MEXT publicado |
| **Examen MEXT — Matemática A** | 5 | **Examen publicado completo, con puntaje** |

El hito final es el más limpio de las tres áreas: existe, es público, tiene clave de respuestas
y produce un número. **No depende de la opinión de nadie.**

---

## 7. Verificadores

| Contenido | Verificador |
|---|---|
| Todo ítem de procedimiento | `answerKey` |
| Hitos | `pastExam` con puntaje mínimo |
| Fórmulas de memoria | `srsAccuracy` |

`selfAssessed` **no debería aparecer nunca** en esta área. Si aparece, es señal de que el ítem
está mal escrito: no tiene criterio de aprobación concreto.

Es una regla útil de escritura de contenido: **si no podés generar la clave, el ítem está mal
definido.**

---

## 8. Qué falta verificar

**1. El contenido exacto de Matemática (A).** MEXT publica exámenes de Matemática A y
Matemática B por separado. Derecho corresponde a Ciencias Sociales y Humanidades, que examina
**Matemática A**. Falta leer los exámenes publicados y extraer el temario real.

Es el trabajo de mayor retorno de toda la Ola 4: define el nodo terminal con precisión y
permite podar todo lo que no hace falta.

**2. El nivel de partida.** Sin diagnóstico, la Fase 1 y 2 podrían estar dominadas o llenas de
huecos. Se resuelve con el mismo examen.

**3. Correspondencia con ALEKS.** Falta cotejar la secuencia con su estructura de temas para
tener la fuente de máxima autoridad en el campo `source`.

**4. Terminología en inglés.** El examen no se rinde en español. Aunque el contenido
matemático sea el mismo, el vocabulario técnico —*slope*, *remainder*, *quadratic*— no lo es.

> Este último punto es el caso que justifica los prerrequisitos blandos del modelo: un ítem de
> matemática puede depender de comprensión lectora en inglés sin que eso bloquee el árbol de
> matemática. Es una relación real que el modelo debe poder expresar, y por eso existe
> `softPrerequisiteIds`.
