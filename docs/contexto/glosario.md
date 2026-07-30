# Glosario del dominio

Este documento define el lenguaje del proyecto. Todo documento, nombre de archivo,
identificador de código y texto de interfaz debe usar estos términos con **exactamente**
este significado.

Si un término no está acá, no existe todavía. Si necesitás uno nuevo, se agrega acá
primero y después se usa.

**Convención de idioma:** los documentos y la interfaz están en español. El código
está en inglés. Cada término incluye su identificador de código para que la traducción
sea mecánica y no quede a criterio de quien escribe.

**Base teórica:** los términos del núcleo provienen de Knowledge Space Theory
(Doignon y Falmagne, 1985). No son metáforas ni invenciones del proyecto: tienen
definición matemática y algoritmos publicados asociados.

---

## 1. Núcleo teórico

### Dominio
**Código:** `Domain`

Conjunto finito de todas las competencias que componen un área de conocimiento.
Se nota `Q` en la literatura.

El dominio de Inglés es el conjunto de todos los ítems de inglés que el sistema
reconoce. No es una lista de temas: es el universo completo de lo que se puede dominar
en esa área.

### Ítem
**Código:** `Item`

Una competencia atómica dentro de un dominio. Es la unidad mínima que se puede dominar
de forma independiente.

Un ítem **no** es un tema ni una lección. Es algo que se puede *hacer* y que se puede
*demostrar*. "Present Simple" no es un ítem; "formar afirmaciones en present simple con
concordancia de tercera persona" sí lo es.

En la interfaz, un ítem se representa como un **nodo** del árbol. "Ítem" es el término
del modelo; "nodo" es su representación visual. Se usa "ítem" en especificación y
"nodo" en diseño visual.

### Sub-habilidad
**Código:** `SubSkill`

Componente interno de un ítem. Detalla qué implica dominarlo, pero **no es un ítem
independiente**: no tiene prerrequisitos propios ni se domina por separado.

Un ítem se domina entero o no se domina. Las sub-habilidades existen para describirlo
y para construir sus evidencias, no para fragmentar el progreso.

> Si una sub-habilidad necesita prerrequisitos propios o merece dominarse por separado,
> entonces no era una sub-habilidad: era un ítem, y hay que promoverla.

### Estado de conocimiento
**Código:** `KnowledgeState`

Subconjunto del dominio que una persona domina en un momento dado.

Es el dato central del sistema. Todo lo demás —qué está disponible, qué está bloqueado,
qué conviene estudiar ahora— se calcula a partir del estado de conocimiento.

### Espacio de conocimiento
**Código:** `KnowledgeSpace`

Colección de todos los estados de conocimiento *alcanzables*.

No toda combinación de ítems es un estado válido: no se puede dominar un ítem sin
dominar sus prerrequisitos. El espacio de conocimiento es el conjunto de las
combinaciones que sí son posibles.

### Learning space (espacio bien graduado)
**Código:** `LearningSpace`

Espacio de conocimiento que cumple el axioma de buena graduación:

> Todo estado alcanzable puede construirse agregando **un ítem por vez**.

Es la formalización exacta del requisito de la visión: *"no quiero saltos, no quiero
aprender algo avanzado sin tener la base"*.

Si el árbol no es un learning space, existe algún punto del recorrido donde hay que
aprender dos cosas simultáneamente para poder avanzar. Eso es un defecto de construcción
y se detecta automáticamente. Ver `spec/validacion-arbol.md`.

### Prerrequisito
**Código:** `prerequisites`

Relación de orden parcial entre ítems, notada `a ⪯ b`: el ítem `a` debe dominarse antes
que el ítem `b`.

Los prerrequisitos son **conjuntivos**: para que un ítem esté disponible, *todos* sus
prerrequisitos deben estar dominados. No existen prerrequisitos alternativos del tipo
"dos de estos tres". Esta restricción es deliberada y su fundamento está en
`spec/validacion-arbol.md`.

### Frontera exterior
**Código:** `outerFringe`

Conjunto de ítems que están disponibles para estudiar ahora mismo: no están dominados,
pero todos sus prerrequisitos sí lo están.

En la definición de Knowledge Space Theory: *"lo que el estudiante está listo para
aprender"*.

La frontera exterior es la base de la revelación progresiva. Mostrar "los nodos
disponibles" no es una decisión estética: es mostrar la frontera exterior del estado
de conocimiento actual.

### Frontera interior
**Código:** `innerFringe`

Conjunto de ítems recién dominados que abrieron acceso a otros. En la definición
original: *"lo que el estudiante acaba de aprender"*.

Se usa para mostrar qué se desbloqueó a partir de un logro reciente.

---

## 2. Estructura del contenido

### Área
**Código:** `Area`

Una disciplina completa, con su propio dominio y su propio árbol.

Áreas iniciales: Inglés, Japonés, Matemáticas. El sistema debe admitir áreas nuevas
(Música, Ejercicio, Programación) sin cambios estructurales.

### Dimensión
**Código:** `Dimension`

Eje paralelo dentro de un área. Los ítems de un área pertenecen a una dimensión.

En Inglés: gramática, listening, speaking, reading, writing.
En Japonés: escritura, gramática, vocabulario, listening, speaking.
En Matemáticas: puede haber una sola dimensión.

Las dimensiones avanzan en paralelo, no en secuencia. Un prerrequisito **puede cruzar
dimensiones**: un ítem de speaking puede requerir un ítem de gramática.

### Fase
**Código:** `Phase`

Agrupación ordenada de ítems dentro de un área. Es la unidad de revelación progresiva:
la interfaz muestra la fase actual, no el árbol completo.

Las fases son propias del sistema. Pueden alinearse con referencias externas (CEFR,
JLPT) pero no son lo mismo que ellas, y su diseño debe estar respaldado por
investigación, nunca improvisado.

> Una fase es una unidad de **presentación y cierre**. No es una unidad de
> desbloqueo: quien desbloquea es el prerrequisito.

### Hito
**Código:** `Milestone`

Ítem especial que corresponde a un punto de verificación externo y comprobable:
el examen de MEXT, el JLPT N5, el nivel B1 del CEFR.

Un hito **no es el final de una rama**. Es una marca dentro del recorrido: el árbol
continúa más allá. Todo hito debe declarar cuál es su verificación externa.

### Fuente
**Código:** `source`

Referencia obligatoria que indica de dónde salió un ítem: entrada del English Grammar
Profile, tema de ALEKS, nivel de WaniKani, año y materia del examen MEXT.

Es un campo requerido, no documentación opcional. Un ítem sin fuente no pasa la
validación. Así el principio de la visión —*"nada debe estar colocado porque sí"*—
queda garantizado por la estructura del dato y no por la disciplina de quien lo escribe.

---

## 3. Progreso y demostración

### Dominar
**Código:** `mastered`

Un ítem está dominado cuando su titular presentó todas las evidencias requeridas.

Se usa **dominar**, nunca "completar" ni "terminar". La diferencia importa: se completa
una tarea, se domina una competencia. El sistema no registra actividad; registra
capacidad adquirida.

**El tiempo dedicado no domina un ítem.** Estudiar tres horas no es evidencia de nada.

### Requisito de evidencia
**Código:** `EvidenceRequirement`

Especificación de qué hay que producir para demostrar el dominio de un ítem.

Cada ítem declara al menos uno. Un ítem sin requisitos de evidencia no pasa la
validación, porque sería un ítem imposible de demostrar.

### Evidencia
**Código:** `Evidence`

Artefacto **producido** que satisface un requisito: un texto escrito, un audio grabado,
un conjunto de ejercicios resueltos, una explicación redactada.

Una evidencia es siempre algo que existe y se puede volver a mirar. Una casilla marcada
no es evidencia. Una sensación de comodidad no es evidencia.

> Esta es la regla que sostiene la honestidad del sistema. Sin ella, el árbol se llena
> de nodos dominados que no corresponden a nada, y un árbol que miente es peor que no
> tener árbol.

### Desafío de fase
**Código:** `PhaseChallenge`

Verificación de cierre de una fase. Responde a la pregunta *"¿realmente domino esta
etapa?"* de forma integrada, no ítem por ítem.

Se modela como un ítem que tiene por prerrequisitos a todos los ítems de su fase.
No es una entidad aparte.

### Retención
**Código:** `retention`

Fuerza actual de un ítem dominado. Decae con el tiempo desde la última demostración
o repaso.

El conocimiento no es permanente. La retención es lo que permite que el sistema detecte
que algo aprendido hace tres meses ya no está disponible en la práctica.

---

## 4. Estados de un ítem

Los estados **se calculan**, no se guardan. Se derivan del estado de conocimiento, del
grafo de prerrequisitos y de la retención.

| Estado | Código | Condición |
|---|---|---|
| Bloqueado | `locked` | No dominado, y le falta al menos un prerrequisito |
| Disponible | `available` | No dominado, y todos sus prerrequisitos están dominados (frontera exterior) |
| En progreso | `inProgress` | Disponible, con evidencias registradas pero incompletas |
| Dominado | `mastered` | Todas las evidencias presentadas, retención por encima del umbral |
| Necesita repaso | `needsReview` | Dominado, pero la retención cayó por debajo del umbral |

Persistir estos estados sería un error: crearía una segunda fuente de verdad que puede
desincronizarse del estado de conocimiento. Se calculan siempre.

---

## 5. Términos que no se usan

Estos aparecen naturalmente al hablar del proyecto y están **prohibidos** en documentos,
código e interfaz. Cada uno introduce una ambigüedad concreta.

| Término prohibido | Por qué | Usar en su lugar |
|---|---|---|
| Nivel | Se confunde con nivel CEFR / JLPT | **Fase** para las nuestras; "nivel CEFR" explícito para las externas |
| Completar | Sugiere tarea terminada, no capacidad | **Dominar** |
| Tema | Un ítem es una competencia, no un asunto | **Ítem** |
| Lección | Esto no es una plataforma de contenidos | **Ítem** |
| Curso | Idem | **Área** |
| Punto / XP | El sistema no otorga puntos | **Evidencia** |
| Desbloquear (como acción) | Nadie desbloquea nada: se deriva del estado | **Estar disponible** |

---

## 6. Referencias

- Doignon, J.-P. y Falmagne, J.-Cl. (1985). *Spaces for the assessment of knowledge*.
  International Journal of Man-Machine Studies, 23(2), 175–196.
- Doignon, J.-P. y Falmagne, J.-Cl. (1999). *Knowledge Spaces*. Springer-Verlag.
- Falmagne, J.-Cl., Albert, D., Doble, C., Eppstein, D. y Hu, X. (2013).
  *Knowledge Spaces: Applications in Education*. Springer.
- Visión original del proyecto: `docs/contexto/vision.md`
