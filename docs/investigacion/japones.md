# Investigación — Japonés

> **Versión:** 1 · **Estado:** aprobado · **Actualizado:** 2026-07-29

Diseño de fases del área de Japonés, con las fuentes que lo respaldan.

## Índice

1. [La advertencia que va primero](#1-la-advertencia-que-va-primero)
2. [Fuentes](#2-fuentes)
3. [Dimensiones](#3-dimensiones)
4. [Diseño de fases](#4-diseño-de-fases)
5. [La estructura de la escritura](#5-la-estructura-de-la-escritura)
6. [Prerrequisitos: los que importan](#6-prerrequisitos-los-que-importan)
7. [Hitos](#7-hitos)
8. [Verificadores](#8-verificadores)
9. [Qué falta verificar](#9-qué-falta-verificar)

---

## 1. La advertencia que va primero

**El aprendiz no sabe japonés. Quien escribe este documento tampoco lo domina.**

Eso hace imposible *autorar* un árbol de japonés con criterio propio: no se pueden decidir los
prerrequisitos de un punto gramatical que no se conoce.

**Consecuencia de diseño, no negociable:**

> El árbol de japonés **transcribe** el orden de fuentes ya validadas. No lo inventa.

Cada ítem cita su posición en WaniKani, en Bunpro o en un libro de texto reconocido. Donde no
haya fuente, no hay nodo. Esta es el área donde la regla del campo `source` deja de ser una
formalidad y pasa a ser lo único que separa el árbol de una ficción convincente.

Y la segunda consecuencia, más grave:

> **En japonés, `selfAssessed` produce daño activo.**

Un principiante no puede detectar sus propios errores. Producir sin corrección **fosiliza**:
entrena patrones incorrectos hasta volverlos automáticos, y desaprenderlos después cuesta más
que aprenderlos bien la primera vez. En esta área, el verificador no es una mejora del sistema:
es su condición de funcionamiento.

---

## 2. Fuentes

| Fuente | Qué aporta | Autoridad |
|---|---|---|
| **WaniKani** | Radicales → kanji → vocabulario, con dependencias explícitas | **Alta** — es un árbol de dependencias ya funcionando a escala de miles de ítems |
| **Bunpro** | Gramática ordenada por nivel JLPT y por libro de texto | Alta |
| **JLPT** (oficial) | Niveles N5–N1: define hitos externos verificables | **Máxima** para hitos |
| **Genki I/II** | Secuencia de gramática validada por uso docente | Alta |
| **Exámenes MEXT** publicados | Define el hito del objetivo | **Máxima** para el objetivo |

WaniKani merece atención especial: **sus radicales son prerrequisito de los kanji, y los kanji
del vocabulario**. Es exactamente la estructura de este proyecto, ya construida, ya validada
por años de uso. Transcribir ese orden es legítimo; reinventarlo sería peor y más lento.

---

## 3. Dimensiones

| Dimensión | Código | Contenido |
|---|---|---|
| Escritura | `writing-system` | Hiragana, katakana, radicales, kanji |
| Gramática | `grammar` | Partículas, conjugación, estructuras |
| Vocabulario | `vocabulary` | Léxico por nivel |
| Comprensión auditiva | `listening` | |
| Expresión oral | `speaking` | |
| Lectura | `reading` | |

`writing-system` es una dimensión propia porque en japonés **no es una habilidad de apoyo: es
un prerrequisito duro de todo lo demás**. Sin kana no se puede leer nada, ni siquiera una
explicación gramatical.

---

## 4. Diseño de fases

| Fase | Nombre | Referencia | Qué significa haberla superado |
|---|---|---|---|
| **1** | Sistema de escritura | Kana completo | Leer y escribir hiragana y katakana con fluidez |
| **2** | Estructura básica | N5 parcial | Formar oraciones simples con partículas y forma cortés |
| **3** | Sistema verbal | N5 completo → N4 | Conjugar en forma-te y sus derivados; leer texto simple |
| **4** | Independencia | N4 → N3 | Forma llana, condicionales, potencial, pasiva, causativa |
| **5** | Nivel académico | N3 → N2 | Leer texto no adaptado; registro formal |

### Por qué estos cortes

**Fase 1 aislada.** El kana es el único punto del árbol entero donde **una fase completa es
prerrequisito duro de todo lo siguiente**. No hay forma de avanzar en paralelo. Son ~92
caracteres y con repaso espaciado se resuelve en dos o tres semanas — pero antes de eso, nada
más existe.

**Fase 2 / Fase 3 — la forma-te.** Es el mayor desbloqueo del japonés. De ella dependen: el
presente progresivo, los permisos, las prohibiciones, las peticiones, el encadenamiento de
acciones y media docena de estructuras más. Su criticidad es la más alta de toda el área.

**Fase 3 / Fase 4 — la forma llana.** Es donde el japonés deja de ser un conjunto de fórmulas
corteses y pasa a tener sistema. Toda la subordinación depende de ella.

**Fase 4 / Fase 5 — el registro.** N3 a N2 no agrega mucha estructura nueva: agrega
vocabulario, kanji y formalidad. Es donde vive el japonés académico.

---

## 5. La estructura de la escritura

La cadena que hereda de WaniKani:

```
Radical  →  Kanji  →  Vocabulario
```

- Un radical es prerrequisito de todo kanji que lo contenga.
- Un kanji es prerrequisito de todo vocabulario que lo use.
- Los kana son prerrequisito de absolutamente todo.

Esto genera un subgrafo grande, denso y **con estructura correcta ya resuelta**. Es el
argumento más fuerte a favor de transcribir en vez de autorar: nadie sin años de japonés puede
producir este grafo mejor de lo que ya está.

**Granularidad:** un ítem por kanji sería inmanejable y poco informativo. Se agrupa por
lotes coherentes —el nivel de WaniKani, que ya agrupa por dificultad y dependencia— y cada
lote es un ítem con verificador `srsAccuracy`.

---

## 6. Prerrequisitos: los que importan

| Ítem | Prerrequisitos | Por qué |
|---|---|---|
| Cualquier cosa | Hiragana, katakana | No se puede leer nada sin ellos |
| Forma-te | Grupos verbales, forma-masu | La regla de formación depende del grupo del verbo |
| Progresivo `-te iru` | Forma-te | Es literalmente forma-te + iru |
| Forma llana pasada | Forma-te | Comparten la misma regla de sonorización |
| Condicional `-tara` | Forma llana pasada | Se construye sobre ella |
| Potencial, pasiva, causativa | Grupos verbales, forma llana | Cada una es una conjugación distinta del mismo sistema |

**Los grupos verbales (godan / ichidan / irregulares) son el nodo de mayor criticidad del
área** después del kana. Todo el sistema de conjugación depende de saber a qué grupo pertenece
un verbo. Si ese nodo está débil, se cae todo lo que hay de la Fase 3 en adelante.

---

## 7. Hitos

| Hito | Fase | Verificación externa |
|---|---|---|
| Kana completo | 1 | Producción cronometrada de los 92 caracteres contra tabla |
| **JLPT N5** | 3 | Examen JLPT oficial o simulacro publicado |
| **Examen MEXT — Japonés** | 3–4 | Examen publicado de un año anterior |
| **JLPT N4** | 4 | Examen oficial |
| **JLPT N3** | 5 | Examen oficial |

### Sobre el objetivo real

El examen de MEXT es un hito, pero **no es el objetivo verdadero del área**.

Si la beca sale, hay un año de curso preparatorio de japonés y después **una carrera de
Derecho cursada en japonés**: derecho japonés, jurisprudencia japonesa, en japonés. Eso exige
un nivel muy superior al del examen de ingreso.

Por eso el árbol continúa hasta N2 y más allá. El examen es una puerta, no la meta.

---

## 8. Verificadores

| Dimensión | Verificador | Nota |
|---|---|---|
| Kana, kanji, vocabulario | `srsAccuracy` | Anki o WaniKani. Umbral ≥ 90% |
| Gramática | `answerKey` | Bunpro y ejercicios de libro traen clave |
| Lectura | `answerKey` | Comprensión con clave |
| Comprensión auditiva | `answerKey` | |
| **Escritura** | `person` o `service` | **Nunca `selfAssessed`** |
| **Expresión oral** | `person` | **Nunca `selfAssessed`** |

Las dos dimensiones productivas exigen corrector humano. Es la regla más estricta de todo el
sistema y se aplica solo acá, porque acá el costo de equivocarse sin darse cuenta es
acumulativo e invisible.

**Opciones reales de corrector:** intercambio de idioma (HelloTalk, Tandem), tutor por hora
(italki), o profesor. No hace falta que sea caro; hace falta que exista.

---

## 9. Qué falta verificar

**1. Qué exige realmente el examen MEXT de japonés.** Es la incógnita más grande del área.
Postulantes sin japonés previo son admitidos, así que el examen probablemente funciona en
parte como diagnóstico de nivelación. **Pero eso es una inferencia, no un dato.** Se resuelve
leyendo un examen publicado.

**2. Correspondencia lote-por-lote con WaniKani.** El diseño toma su estructura; falta
transcribir los niveles concretos con sus radicales y kanji.

**3. Secuencia gramatical definitiva.** Bunpro, Genki y las listas JLPT no coinciden
exactamente en el orden. Hay que elegir **una** como fuente canónica y declararla, en vez de
mezclar tres y producir un orden que no valida nadie.

**4. Ritmo realista.** Cuántos ítems por semana son sostenibles con secundaria encima. Sin
este dato, `ritmoNecesario` no se puede contrastar con nada.

> El punto 3 es el más urgente: mezclar fuentes es exactamente el modo de fallo que este
> documento existe para evitar.
