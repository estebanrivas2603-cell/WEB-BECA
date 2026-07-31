# Glosario del dominio

> **Versión:** 3 · **Estado:** aprobado · **Actualizado:** 2026-07-30
> Cambios respecto de v2 en [§8](#8-registro-de-cambios).

Este documento define el lenguaje del proyecto. Todo documento, identificador de código
y texto de interfaz debe usar estos términos con **exactamente** este significado.

**Alcance de la regla.** La autoridad estricta cubre: conceptos del dominio, estados y
acciones del producto, y textos visibles en la interfaz. **No** cubre vocabulario técnico
de implementación (persistencia, repositorio, orden topológico) ni palabras del lenguaje
común. El vocabulario técnico se explica localmente donde aparece.

**Excepción metalingüística.** Los términos prohibidos de [§7](#7-términos-que-no-se-usan)
pueden citarse cuando el texto habla *sobre* ellos, como en esa misma sección.

**Convención de idioma.** Documentos e interfaz en español. Código en inglés. Cada término
incluye su identificador de código para que la traducción sea mecánica.

**Base teórica.** Los términos del núcleo provienen de Knowledge Space Theory (Doignon y
Falmagne, 1985). Tienen definición matemática y algoritmos publicados asociados.

## Índice

1. [Núcleo teórico](#1-núcleo-teórico)
2. [Estructura del contenido](#2-estructura-del-contenido)
3. [Progreso y demostración](#3-progreso-y-demostración)
4. [Retención](#4-retención)
5. [Estados de un ítem](#5-estados-de-un-ítem)
6. [Ciclo de vida del contenido](#6-ciclo-de-vida-del-contenido)
7. [Términos que no se usan](#7-términos-que-no-se-usan)
8. [Registro de cambios](#8-registro-de-cambios)

---

## 1. Núcleo teórico

### Dominio de conocimiento
**Código:** `KnowledgeDomain`

Conjunto finito de todas las competencias que componen un área. Se nota `Q`.

> **La palabra "dominio" sola está prohibida.** Tiene tres sentidos incompatibles en este
> proyecto: el conjunto `Q`, la capa de arquitectura (`domain/`), y el sustantivo de
> *dominar*. Usá siempre **dominio de conocimiento**, **capa de dominio** o
> **capacidad demostrada**, según corresponda.

### Ítem
**Código:** `Item`

Una competencia atómica dentro de un dominio de conocimiento. Unidad mínima que se puede
dominar de forma independiente.

Un ítem es algo que se puede *hacer* y *demostrar*. "Present Simple" no es un ítem;
"formar afirmaciones en present simple con concordancia de tercera persona" sí.

**Ítem** es el término del modelo. **Nodo** es su representación visual, y se reserva
para posición, dibujo y colisión. En lógica y validación se dice siempre *ítem*.

### Sub-habilidad
**Código:** `SubSkill`

Componente descriptivo de un ítem. No tiene prerrequisitos propios ni se domina por
separado. Existe para detallar el ítem y dar forma a sus evidencias.

> Si necesita prerrequisitos propios, no era una sub-habilidad: era un ítem.

### Prerrequisito directo
**Código:** `directPrerequisiteIds`

Arista almacenada: los ítems que deben dominarse inmediatamente antes de otro.

Son **conjuntivos**: se requieren *todos*. No existen prerrequisitos alternativos.

### Precedencia
**Código:** `precedes`

Relación derivada, notada `a ⪯ b`: el cierre reflexivo-transitivo de los prerrequisitos
directos. Es un orden parcial.

> La distinción importa: la reducción transitiva opera sobre prerrequisitos **directos**.
> Decir que una precedencia es "redundante" no tiene sentido — la precedencia se deriva.

### Prerrequisito blando
**Código:** `softPrerequisiteIds`

Dependencia informativa que **puede cruzar áreas** y **no afecta la disponibilidad**.

Existe para casos reales que la restricción de áreas no puede expresar: el examen de
matemática de MEXT se rinde en inglés o japonés, así que resolverlo depende de comprensión
lectora en otra área. No bloquea; alimenta la recomendación.

### Estado de conocimiento
**Código:** `KnowledgeState`

Subconjunto del dominio de conocimiento que el aprendiz domina en un momento dado.

Dato central del sistema. Todo lo demás se calcula a partir de él.

### Espacio de conocimiento
**Código:** `KnowledgeSpace`

Colección de todos los estados de conocimiento alcanzables. Cerrado bajo unión.

### Espacio ordinal
**Código:** `OrdinalSpace`

Espacio de conocimiento cerrado también bajo intersección y **discriminativo** (no existen
ítems indistinguibles que siempre aparezcan juntos).

Es la clase a la que pertenece nuestro árbol, porque un grafo acíclico genera un orden
parcial antisimétrico. **La discriminatividad es lo que garantiza la buena graduación**;
la clausura bajo intersección por sí sola no alcanza. Ver `spec/validacion-arbol.md` §3.

### Learning space
**Código:** `LearningSpace`

Espacio de conocimiento **bien graduado**: entre dos estados cualesquiera existe un camino
de longitud exactamente `|K △ L|` donde cada paso cambia un solo ítem.

Es la formalización del requisito de la visión: *"no quiero saltos"*.

Equivale a un antimatroide finito.

### Frontera exterior
**Código:** `outerFringe`

Dado un estado `K`, el conjunto de ítems que pueden agregarse manteniendo un estado válido:

```
K° = { q ∈ Q \ K : K ∪ {q} ∈ K }
```

En la definición de KST: *"lo que el aprendiz está listo para aprender"*.

Es la base de la revelación progresiva. **Depende del estado**: estar en la frontera
exterior nunca es una propiedad permanente de un ítem.

### Frontera interior
**Código:** `innerFringe`

Dado un estado `K`, el conjunto de ítems que pueden quitarse manteniendo un estado válido:

```
K' = { q ∈ K : K \ {q} ∈ K }
```

> **No significa "lo recién dominado".** Es una propiedad estructural, no un historial.
> Contiene los ítems que *pudieron* haber sido el último paso por *algún* camino.
> Para lo temporal existen dos conceptos aparte: `recentlyMastered` (el ítem real de la
> última transición) y `newlyAvailable` (la diferencia entre fronteras exteriores).

---

## 2. Estructura del contenido

### Área
**Código:** `Area`

Una disciplina completa, con su propio dominio de conocimiento y su propio árbol.

Áreas iniciales: Inglés, Japonés, Matemáticas. El sistema admite áreas nuevas sin cambios
estructurales.

**Los prerrequisitos directos no cruzan áreas.** Para relaciones entre áreas existe el
prerrequisito blando.

### Dimensión
**Código:** `Dimension`

Eje paralelo dentro de un área. Un ítem pertenece a exactamente una.

En Inglés: gramática, vocabulario, comprensión auditiva, expresión oral, lectura, escritura.

Los prerrequisitos directos **sí** cruzan dimensiones dentro de la misma área.

### Fase
**Código:** `Phase`

Agrupación ordenada de ítems dentro de un área, y **unidad de revelación**.

La fase `N+1` se revela cuando el desafío de la fase `N` está dominado. Esa revelación es
una función pura del progreso, no un criterio de la interfaz.

> **Revelar no es habilitar.** Quien habilita un ítem es siempre el prerrequisito directo.
> La revelación controla qué se muestra; la disponibilidad controla qué se puede estudiar.
> Un ítem puede estar disponible y no revelado.

### Fase actual
**Código:** `currentPhase`

La fase revelada de menor orden cuyo desafío todavía no está dominado.

### Desafío de fase
**Código:** `kind: "phaseChallenge"`

Ítem que verifica el cierre de una fase. Sus prerrequisitos directos son **todos los demás
ítems activos de su fase**, y se calculan: no se escriben a mano.

### Hito
**Código:** `kind: "milestone"`

Ítem que corresponde a un punto de verificación externo y comprobable: el examen de MEXT,
el JLPT N5, el nivel B1 del CEFR.

Un hito **no es el final de una rama**: el árbol continúa más allá.

### Árbol de aprendizaje
**Código:** `LearningTree`

Representación visual del grafo de prerrequisitos de un área.

> No es un árbol en sentido matemático: un ítem puede tener varios prerrequisitos. La
> estructura normativa es un **grafo acíclico dirigido**. "Árbol" es el nombre del producto;
> "grafo" es el término para propiedades algorítmicas.

### Fuente
**Código:** `Source`

Referencia obligatoria que indica de dónde salió un ítem: entrada del English Grammar
Profile, tema de ALEKS, nivel de WaniKani, examen MEXT.

Campo requerido. Un ítem sin fuente no supera la validación.

### Enunciado
**Código:** `statement`

Frase que responde *"¿qué significa dominar este ítem?"*, en formato "puedo hacer X".

Es lo único que distingue un ítem de un título suelto.

---

## 3. Progreso y demostración

### Aprendiz
**Código:** `Learner`

La persona titular del sistema. Usuario único.

### Dominar
**Código:** `master` (verbo) · `mastered` (estado)

Un ítem está dominado cuando **todos** sus requisitos de evidencia tienen una presentación
aceptada.

Se usa **dominar**, nunca "completar". Se completa una tarea; se domina una competencia.

**El tiempo dedicado no domina un ítem.** Estudiar tres horas no es evidencia de nada.

### Requisito de evidencia
**Código:** `EvidenceRequirement`

Especificación de qué hay que producir para demostrar un ítem, y **quién lo corrige**.

Cada ítem declara al menos uno.

### Verificador
**Código:** `Verifier`

Quién o qué determina que un artefacto es **correcto**, no solo que existe.

Puede ser: una clave de respuestas oficial, un examen pasado con puntaje, la tasa de acierto
en un sistema de repaso, una persona que corrige, un servicio de corrección.

> **Es el campo más importante del modelo.** Sin verificador, una evidencia demuestra que
> produjiste algo, no que esté bien. En una lengua que estás empezando, producir sin
> corrección no es neutro: **fosiliza errores**. Un requisito sin verificador no puede
> marcarse como satisfecho.

### Artefacto
**Código:** `Artifact`

La producción concreta: un texto, un audio, un conjunto de ejercicios resueltos.

Existe fuera del sistema y se puede volver a mirar.

### Presentación de evidencia
**Código:** `EvidenceSubmission`

Registro que vincula un artefacto con un requisito, una fecha y el resultado del
verificador.

Una casilla marcada no es una presentación válida. Una sensación de comodidad tampoco.

> Esta es la regla que sostiene la honestidad del sistema. Un árbol que miente es peor que
> no tener árbol.

### Evento de repaso
**Código:** `ReviewEvent`

Registro fechado de un repaso, con su resultado: `solid`, `shaky` o `failed`.

Se acumulan. **No se pisa el repaso anterior**: sin historial no hay intervalos crecientes,
y sin intervalos crecientes no hay repaso inteligente, solo un temporizador.

---

## 4. Retención

### Retención
**Código:** `retention`

Fuerza actual de un ítem dominado. Decae con el tiempo desde el último repaso.

Se calcula a partir del historial de eventos de repaso más el reloj. **El reloj es una
entrada explícita del sistema**, inyectada, nunca leída dentro de la capa de dominio.

### Parámetros de retención
**Código:** `RetentionState`

Estabilidad y cantidad de repeticiones de un ítem. **Se persisten**: no son derivables del
progreso ni del contenido.

> La regla "si se puede derivar, se deriva" aplica a la **etiqueta** de estado, no a los
> parámetros que la producen.

### La retención no bloquea
**Regla de diseño.**

Un ítem con retención caída **sigue habilitando** a sus dependientes. La retención alimenta
la recomendación y los desafíos de fase, pero no re-bloquea el árbol.

> La alternativa —que un olvido en un nodo raíz bloquee media rama de un día para otro— es
> defendible en teoría y desmoralizante en la práctica. Se elige explícitamente no hacerlo.

---

## 5. Estados de un ítem

Los estados se **calculan**. Persistirlos crearía una segunda fuente de verdad.

Son **dos ejes independientes**, no una lista plana. Colapsarlos fue un error de la v1.

### Eje de acceso
**Código:** `gate`

| Estado | Código | Condición |
|---|---|---|
| Bloqueado | `locked` | No dominado, le falta al menos un prerrequisito directo |
| Disponible | `available` | No dominado, todos sus prerrequisitos dominados, sin presentaciones |
| En progreso | `inProgress` | Disponible, con algunas presentaciones de evidencia pero no todas |
| Dominado | `mastered` | Todos los requisitos con presentación aceptada |

### Eje de retención
**Código:** `retentionStatus`

| Estado | Código | Condición |
|---|---|---|
| No aplica | `notApplicable` | El ítem no está dominado |
| Fresco | `fresh` | Retención por encima del umbral |
| Debilitándose | `fading` | Retención acercándose al umbral |
| Necesita repaso | `needsReview` | Retención por debajo del umbral |

### Eje de visibilidad
**Código:** `revealed`

Un ítem es visible si su fase está revelada. Independiente de los otros dos ejes.

---

## 6. Ciclo de vida del contenido

### Aceptación editorial

La aceptación editorial determina si el contenido es confiable por su procedencia, cobertura,
evidencia y revisión. Es un eje del contenido, no del aprendiz.

La familia `C1`–`C11` nombra controles estables: C1–C7, C10 y C11 son offline; C8 (hitos) y
C9 (conocimiento previo) conservan verificador externo. Sus incidencias se agregan al reporte
sin cambiar E1–E16, A1–A5 ni P1–P5.

### Confianza editorial
**Código:** `ContentTrust`

Estado que expresa el resultado de la aceptación editorial de un ítem o de una fase. Sus
valores son `provisional` y `trusted`: el primero indica que todavía quedan disposiciones por
resolver; el segundo, que todas las disposiciones requeridas fueron aceptadas.

Los 23 ítems actuales de Inglés Fase 1 son `provisional`; `untrusted`, usado en prosa anterior,
significa ese estado y no es otro valor runtime. Una fase solo es `trusted` cuando todos sus
ítems activos tienen confianza `trusted` y evidencia aceptada, las seis dimensiones están
cubiertas y su desafío integrado también está aceptado y las cubre.

La confianza editorial no es el ciclo de vida (`active` o `retired`) ni el progreso del
aprendiz (`gate`, `retentionStatus` o `revealed`). Un ítem puede estar activo y ser
`provisional`; tampoco se vuelve `trusted` porque el aprendiz lo haya dominado.

### Política de aceptación
**Código:** `ContentPolicy`

Reglas de aceptación específicas de un área. Declara las fuentes canónicas, la corroboración
requerida, las dimensiones obligatorias, la disposición de cada categoría y el plazo UTC para
la migración de advertencia a error. `migrationDeadlineUtc` es la única autoridad runtime; la
fecha documentada es solo el valor por defecto de Inglés. Es el contrato del contenido, no un
resultado de revisión.

### Disposición de aceptación
**Código:** `AcceptanceDisposition`

Forma declarada de comprobar una categoría de aceptación. Puede ser una validación automática
con un código estable `C1`–`C11` o la referencia a un verificador externo identificado. La
disposición dice *cómo* se revisa una categoría; no es la confianza editorial ni una
presentación de evidencia del aprendiz.

### Manifiesto de aceptación
**Código:** `AcceptanceManifest`

Registro versionado, almacenado junto al contenido, que vincula cada ítem activo con su
política, fuentes, referencias de inventario, evidencia de orden y estado de confianza
editorial. Para una fase también conserva las medidas necesarias para derivar su confianza.
No reemplaza el historial de progreso ni las presentaciones de evidencia del aprendiz.

Antes del plazo de Inglés (`2026-10-01T00:00:00Z`), el reporte conserva C2 (5 identificadores),
C5 (4 dimensiones), C6 (22 ítems con evidencia duplicada) y C7 (fase provisional, 27 afectados).
En el plazo, las mismas incidencias pasan a error.

### Activo
**Código:** `lifecycle: "active"`

Estado normal. Participa de la validación, del árbol y de los porcentajes.

### Retirado
**Código:** `lifecycle: "retired"`

Ítem que dejó de ser válido. **No se borra ni se recicla su identificador.**

Un ítem retirado:

- se excluye de la validación de evidencias y de posición
- se excluye de los prerrequisitos calculados del desafío de fase
- se excluye de la frontera exterior y del denominador de los porcentajes
- conserva el progreso ya registrado, visible en el historial
- no puede ser prerrequisito de ningún ítem activo

> El retiro es el único mecanismo para evolucionar el contenido sin destruir progreso.
> En la v1 existía solo como una frase suelta, sin campo y sin reglas.

### Identificador permanente
**Código:** `ItemId`

Cadena jerárquica legible: `english.grammar.present-simple.affirmative`.

Una vez publicado **no se renombra jamás**. Renombrarlo rompe el historial de progreso en
silencio. Los identificadores de requisitos de evidencia siguen la misma regla.

El título puede cambiar libremente. El identificador, no.

---

## 7. Términos que no se usan

Prohibidos en documentos, código e interfaz. Cada uno introduce una ambigüedad concreta.
Esta sección puede nombrarlos porque habla *sobre* ellos.

| Prohibido | Por qué | Usar en su lugar |
|---|---|---|
| Dominio (solo) | Tres sentidos incompatibles | Dominio de conocimiento / capa de dominio / capacidad demostrada |
| Nivel | Se confunde con nivel CEFR o JLPT | Fase; o "nivel CEFR" explícito |
| Completar | Sugiere tarea terminada, no capacidad | Dominar |
| Tema | Un ítem es una competencia, no un asunto | Ítem |
| Lección, Curso | Esto no es una plataforma de contenidos | Ítem, Área |
| Punto, XP | El sistema no otorga puntos | Evidencia |
| Desbloquear | Nadie desbloquea: se deriva del estado | Estar disponible / revelarse |

No son violaciones: "punto de verificación", "nivel B1 del CEFR", "nivel de WaniKani",
"validación completa". El criterio es semántico, no léxico.

---

## 8. Registro de cambios

**v2 — 2026-07-29.** Correcciones tras auditoría independiente de cuatro revisores.

- `Dominio` desambiguado en tres términos. Era la colisión más grave.
- `Frontera interior` **redefinida**: era incorrecta. No es "lo recién dominado" sino una
  propiedad estructural del estado.
- Añadido `Espacio ordinal`. La v1 atribuía la buena graduación a la clausura bajo
  intersección; en realidad depende de la **discriminatividad**.
- `Learning space` redefinido con la condición de camino ajustado, no solo "un ítem por vez".
- Estados separados en tres ejes. La v1 los colapsaba y `mastered`/`needsReview` se
  contradecían entre sí.
- `inProgress` ahora es representable. En la v1 era lógicamente imposible.
- Añadidos: `Verificador`, `Artefacto`, `Presentación de evidencia`, `Evento de repaso`,
  `Aprendiz`, `Retirado`, `Prerrequisito blando`, `Fase actual`, `Árbol de aprendizaje`,
  `Enunciado`, `Parámetros de retención`.
- `Prerrequisito` separado en directo y precedencia.
- Desafío de fase: prerrequisitos calculados, y "todos los **demás** ítems".
- Declarada la regla de que la retención no bloquea.
- Añadido alcance de la regla del glosario y excepción metalingüística.

**v3 — 2026-07-30.** Añadidos los términos de aceptación editorial necesarios para separar
la confiabilidad del contenido de su ciclo de vida y del progreso del aprendiz.

- Añadidas `Confianza editorial`, `Política de aceptación`, `Disposición de aceptación` y
  `Manifiesto de aceptación`.
- Declarados los estados `provisional` y `trusted`, y la relación entre políticas,
  disposiciones y manifiestos.

---

## 9. Referencias

- Doignon, J.-P. y Falmagne, J.-Cl. (1985). *Spaces for the assessment of knowledge*.
  International Journal of Man-Machine Studies, 23(2), 175–196.
- Doignon, J.-P. y Falmagne, J.-Cl. (2015). *Knowledge Spaces and Learning Spaces*.
  arXiv:1511.06757.
- Eppstein, D. (2008). *Learning sequences*. arXiv:0803.4030.
- Cosyn, E. y Uzun, H. (2009). *Note on two necessary and sufficient axioms for a
  well-graded knowledge space*. Journal of Mathematical Psychology, 53(1), 40–42.
- Visión original: [`vision.md`](./vision.md)
- Modelo: [`../spec/modelo-dominio.md`](../spec/modelo-dominio.md)
- Validación: [`../spec/validacion-arbol.md`](../spec/validacion-arbol.md)
