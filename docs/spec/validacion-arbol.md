# Validación del árbol

> **Versión:** 3 · **Estado:** aprobado · **Actualizado:** 2026-07-30
> La sección 3 de la v1 contenía **una afirmación falsa**. Ver [§9](#9-registro-de-cambios).

Reglas verificables por código sobre el contenido del árbol y sobre la integridad del
progreso.

La visión exige que cada ítem tenga una razón de existir y que no haya saltos. Este
documento convierte esas exigencias en comprobaciones automáticas: **un error pedagógico se
detecta igual que un error de tipos**, y bloquea igual.

Términos: [`../contexto/glosario.md`](../contexto/glosario.md).
Entidades: [`modelo-dominio.md`](./modelo-dominio.md).

## Índice

1. [Por qué existe](#1-por-qué-existe-este-documento)
2. [Severidad](#2-severidad)
3. [Fundamento teórico](#3-fundamento-teórico)
4. [Errores de contenido](#4-errores-de-contenido)
5. [Advertencias](#5-advertencias)
6. [Integridad del progreso](#6-integridad-del-progreso)
7. [Cuándo se ejecuta](#7-cuándo-se-ejecuta)
8. [Lo que no se puede validar](#8-lo-que-no-se-puede-validar-automáticamente)
9. [Registro de cambios](#9-registro-de-cambios)

---

## 1. Por qué existe este documento

El contenido del árbol es código y puede tener defectos: una dependencia circular que hace
imposible empezar, un ítem inalcanzable, un ítem inventado sin respaldo, un ítem imposible
de demostrar.

Sin validación automática, esos defectos aparecen meses después, ya con progreso encima.

---

## 2. Severidad

| Nivel | Efecto |
|---|---|
| **Error** | Falla la validación. El árbol no se publica. |
| **Advertencia** | No bloquea, pero se reporta y se revisa. |

Sin grado informativo. Un reporte que nadie lee es ruido.

Todo error declara: código, condición, motivo y mensaje.

---

## 3. Fundamento teórico

### Qué garantiza la construcción

El modelo restringe los prerrequisitos directos a ser **conjuntivos**: un ítem está
disponible únicamente cuando *todos* están dominados.

Sea `P` el cierre reflexivo-transitivo del grafo de prerrequisitos directos. Si el grafo es
acíclico, `P` es un **orden parcial** —reflexivo, transitivo y **antisimétrico**—, y los
estados alcanzables son exactamente los **conjuntos cerrados hacia abajo** (*down-sets*)
de `P`.

Esa familia es un **espacio ordinal**: cerrada bajo unión, cerrada bajo intersección y
**discriminativa**.

### T1 — El espacio es un learning space

**Paso 1 — accesibilidad.** Sea `S` un estado alcanzable no vacío. Como `S` es finito y no
vacío, tiene al menos un elemento maximal `x`. Si `y ∈ S \ {x}` y `z ⪯ y`, entonces `z ∈ S`;
además `z ≠ x`, porque `x ⪯ y` con `x ≠ y` contradiría la maximalidad de `x`. Por lo tanto
`S \ {x}` sigue siendo cerrado hacia abajo, es decir, sigue siendo alcanzable. Cada paso
reduce la cardinalidad, así que el proceso termina en el conjunto vacío.

**Paso 2 — de accesible a bien graduado.** Una familia finita, accesible y cerrada bajo
unión es un **antimatroide**, y los antimatroides finitos coinciden con los espacios de
conocimiento bien graduados. Por lo tanto el espacio es un learning space. ∎

Camino explícito entre dos estados `K` y `L`: bajar de `K` a `K ∩ L` quitando elementos
maximales de `K \ L`, y subir de `K ∩ L` a `L` agregando `L \ K` en orden topológico. Son
`|K △ L|` pasos: un camino ajustado, que es lo que exige la definición.

### T2 — Todo ítem es alcanzable

En un grafo acíclico finito existe un orden topológico. Recorrerlo domina cada ítem
respetando sus prerrequisitos. ∎

### Qué NO es cierto

> **La v1 afirmaba que todo espacio cuasi-ordinal es automáticamente bien graduado.
> Es falso.**

Contraejemplo: `Q = {a, b}`, `K = {∅, {a,b}}`. Contiene el vacío y el total, y está cerrada
bajo unión e intersección — es cuasi-ordinal. Pero para pasar de `∅` a `{a,b}` hay que
agregar dos ítems a la vez: no es accesible ni bien graduada.

Ese espacio proviene de la cuasi-orden `a ⪯ b` y `b ⪯ a`: los dos ítems son
**indistinguibles**, siempre aparecen juntos. La relación no es antisimétrica.

**La garantía no viene de la clausura bajo intersección. Viene de la discriminatividad**,
que a su vez viene de que un DAG genera un orden parcial antisimétrico. La finitud sola
tampoco alcanza: el contraejemplo ya es finito.

### Cuándo se rompen las garantías

Ambas dependen de que los prerrequisitos sean estrictamente conjuntivos. Con prerrequisitos
alternativos —*"dos de estos tres"*— el espacio deja de ser ordinal y **T1 deja de estar
garantizado**: habría que verificar la buena graduación explícitamente, a un costo muy
superior al de detectar ciclos.

> La conjuntividad no es una simplificación por comodidad: compra las dos propiedades
> centrales al precio de una comprobación barata. Cambiarla es una decisión de arquitectura.
>
> **Pero tiene un costo pedagógico real:** los learning spaces generales admiten **rutas
> alternativas** hacia una misma competencia, y la literatura señala que exigir clausura bajo
> intersección tiene poca justificación pedagógica. En idiomas suele haber más de un camino.
> Se acepta la restricción a sabiendas, no por ignorarla.

---

## 4. Errores de contenido

Salvo indicación contraria, las reglas se aplican solo a ítems **activos**.

| Código | Regla | Motivo |
|---|---|---|
| **E1** | El grafo de prerrequisitos directos es acíclico | Un ciclo hace imposible dominar los ítems involucrados e invalida T1 y T2 |
| **E2** | Todo identificador referenciado existe | Una referencia colgante bloquea el ítem para siempre, en silencio |
| **E3** | Los `ItemId` son únicos dentro del área | Un duplicado hace que dos competencias compartan historial |
| **E4** | Todo ítem referencia una dimensión y una fase existentes de su área | Integridad referencial |
| **E5** | Ningún prerrequisito **directo** cruza áreas | Las fronteras se calculan por área. Los cruces van en `softPrerequisiteIds` |
| **E6** | Ningún prerrequisito directo apunta a una fase posterior | Invertiría el recorrido y rompería la revelación |
| **E7** | Todo ítem declara fuente; si es `other`, con nota | Materializa *"nada colocado porque sí"* |
| **E8** | Todo ítem declara al menos un requisito de evidencia | Un ítem indemostrable es inalcanzable en la práctica |
| **E9** | **Todo requisito de evidencia declara verificador** | Sin corrector, la evidencia prueba producción, no corrección |
| **E10** | Todo hito declara verificación externa | Un hito sin comprobación externa es un ítem común disfrazado |
| **E11** | Toda fase apunta a un `phaseChallenge` que apunta de vuelta a ella | Vínculo bidireccional |
| **E12** | Enunciado no vacío | Responde *"¿qué significa dominar esto?"* |
| **E13** | No hay dos ítems activos en la misma posición de grilla | Dos nodos superpuestos hacen ilegible el árbol |
| **E14** | Ningún ítem activo depende de un ítem retirado | El retirado nunca se podría dominar: bloqueo permanente |
| **E15** | Los identificadores de requisito son únicos dentro del ítem | Son clave de las presentaciones de evidencia |
| **E16** | `EvidenceType` y `Source.kind` existen en el registro del área | Evita vocabularios inventados sin cerrar los tipos del núcleo |

Mensajes de ejemplo:

```
E1  Ciclo de prerrequisitos: a → b → c → a
E2  El ítem "x" declara el prerrequisito "y", que no existe
E5  El ítem "japanese.x" declara prerrequisito directo "english.y" de otra área
E6  El ítem "x" (fase 2) depende de "y" (fase 4)
E9  El requisito "x#written" no declara verificador
E14 El ítem activo "x" depende de "y", retirado el 2026-07-29
```

**No se valida** que el desafío de fase dependa de todos los ítems de su fase: sus
prerrequisitos **se calculan**, así que la condición se cumple por construcción. En la v1
era la regla E10 escrita a mano, y era la causa estructural de que agregar un ítem rompiera
el progreso ya registrado.

---

## 5. Advertencias

| Código | Regla | Motivo |
|---|---|---|
| **A1** | Prerrequisitos directos redundantes | Si `a ⪯ b ⪯ c`, declarar `a → c` ensucia el dibujo y esconde la estructura |
| **A2** | Raíz inesperada: ítem sin prerrequisitos fuera de la primera fase | Casi siempre son dependencias olvidadas |
| **A3** | Ítem terminal aislado que no es hito ni desafío | Puede ser cierre legítimo o rama muerta |
| **A4** | Verificador `selfAssessed` | Producción sin corrección externa fosiliza errores |
| **A5** | Ítem con `criticality` alta y verificador débil | Un cuello de botella mal verificado corrompe todo lo que habilita |

**A1 excluye las aristas entrantes a los desafíos de fase.** Como sus prerrequisitos se
calculan a partir de la fase entera, la reducción transitiva las marcaría todas: cada fase
generaría `n − 1` advertencias y el canal quedaría inutilizable. En la v1 esto se
contradecía con la propia regla de que no debe haber reportes que nadie lee.

---

## 6. Integridad del progreso

Validador **distinto** del de contenido. Corre al cargar el progreso, no en el quality gate.

| Código | Regla | Acción |
|---|---|---|
| **P1** | Toda presentación apunta a un ítem existente | Reportar, conservar |
| **P2** | Toda presentación apunta a un requisito existente de ese ítem | Reportar, conservar |
| **P3** | El estado de conocimiento es cerrado hacia abajo | Reportar y marcar `masteredUnderRelaxedPrereqs` |
| **P4** | `schemaVersion` es compatible | Migrar o abortar la carga |
| **P5** | Las presentaciones contra ítems retirados se preservan | Mostrar en historial, excluir del cálculo |

**Nunca borra.** Un logro real del aprendiz no se destruye por una edición del contenido.

P3 existe porque T1 y T2 son propiedades del **grafo**, no del **progreso almacenado**. Un
árbol recién escrito las cumple; un árbol que evolucionó bajo progreso existente puede
haberlas perdido sin que nada lo detecte. La v1 confundía ambas cosas.

---

## 7. Cuándo se ejecuta

| Momento | Alcance |
|---|---|
| Quality gate local | Contenido completo, junto a Biome y `tsc --noEmit` |
| Al cargar el progreso | Integridad del progreso (§6) |
| En desarrollo | Solo el área modificada |

Se implementa en `knowledge-space/domain`: lógica pura, con el reloj inyectado como puerto.
Directamente testeable y determinista.

Cada regla requiere al menos un caso válido y uno inválido en la suite de tests.

---

## 8. Lo que no se puede validar automáticamente

- **Si un prerrequisito es pedagógicamente correcto.** Se comprueba que el grafo sea
  coherente, no que refleje cómo se aprende. Eso lo sostienen las fuentes.
- **Si un enunciado describe bien la competencia.** Se comprueba que exista.
- **Si un verificador es suficiente.** Se comprueba que esté declarado.
- **Si la fase está bien ubicada.** Es diseño con respaldo en investigación.

La validación automática evita que el árbol esté **roto**. No garantiza que esté **bien**.

### Aceptación editorial y disposiciones reservadas

La aceptación editorial es una frontera normativa separada de esta validación estructural.
No cambia el significado ni la severidad de E1–E16, A1–A5 o P1–P5. Un contenido puede ser
estructuralmente válido y seguir sin confianza editorial.

El plan de aceptación futuro debe declarar una disposición para cada una de estas once
categorías:

| Categoría | Disposición que debe quedar registrada |
|---|---|
| Autoridad y procedencia de la fuente | Código automático `C1` o verificador externo identificado |
| Trazabilidad y cobertura | Código automático `C2` o verificador externo identificado |
| Evidencia de prerrequisitos | Código automático `C3` o verificador externo identificado |
| Granularidad y enunciado | Código automático `C4` o verificador externo identificado |
| Completitud de dimensiones | Código automático `C5` o verificador externo identificado |
| Calidad de evidencia y verificador | Código automático `C6` o verificador externo identificado |
| Salida de fase | Código automático `C7` o verificador externo identificado |
| Alineación con hitos | Código automático `C8` o verificador externo identificado |
| Diagnóstico de conocimiento previo | Código automático `C9` o verificador externo identificado |
| Idoneidad para la retención | Código automático `C10` o verificador externo identificado |
| Ciclo de vida y versionado | Código automático `C11` o verificador externo identificado |

`C1`–`C11` quedan reservados como identificadores estables de controles editoriales futuros.
Esta reserva no implementa esos controles, no crea manifiestos ni conecta ningún gate. Una
disposición automática se refiere a un código C; una disposición externa debe nombrar el
verificador y conservar su referencia. La política de cada área decide cuál corresponde.

### Migración de advertencia a error

Cada control editorial nuevo debe declarar un plazo UTC. Antes de `2026-10-01T00:00:00Z`,
una incidencia C se reportará como **Advertencia**; en `now >= deadline`, la misma incidencia
pasará a **Error** bloqueante. Omitir el plazo es inválido. La regla de migración pertenece a
los controles C reservados y no altera la semántica existente de E1–E16, A1–A5 ni P1–P5.

Los 23 ítems de Inglés Fase 1 no quedan exceptuados: una implementación posterior deberá
marcarlos como `provisional` y reconstruirlos juntos en un único cambio. Esa reconstrucción,
los validadores, las políticas, los manifiestos y el wiring del gate están fuera del alcance
de esta modificación documental.

---

## 9. Registro de cambios

**v2 — 2026-07-29.** Correcciones tras auditoría matemática independiente.

- **Corregida una afirmación falsa.** La v1 decía que todo espacio cuasi-ordinal es bien
  graduado. Es falso, con contraejemplo finito. La garantía viene de la
  **discriminatividad**, no de la clausura bajo intersección. El espacio es **ordinal**.
- **Completada la demostración de T1.** El argumento del elemento maximal prueba
  accesibilidad, no buena graduación. Añadido el paso vía antimatroides y el camino ajustado
  explícito de longitud `|K △ L|`.
- **Añadido E9: verificador obligatorio.** El hueco más grave de la v1.
- **Eliminado el antiguo E10** (el desafío cubre su fase): ahora se cumple por construcción.
- **A1 excluye los desafíos de fase.** En la v1 se contradecía consigo misma.
- **Añadida §6, integridad del progreso.** La v1 no distinguía propiedades del grafo de
  propiedades del progreso almacenado.
- Añadidos E14 (dependencias de retirados), E15 (unicidad de requisitos), E16 (registros),
  A4 (autoevaluación) y A5 (cuello de botella mal verificado).
- Reconocido el costo pedagógico de la conjuntividad: los learning spaces generales admiten
  rutas alternativas.

**v3 — 2026-07-30.** Reservada la frontera de aceptación editorial y su migración de
advertencia a error, sin modificar las reglas E, A o P ni implementar controles C.
