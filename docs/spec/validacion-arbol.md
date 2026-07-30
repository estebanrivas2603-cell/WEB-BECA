# Validación del árbol

Reglas verificables por código sobre el contenido del árbol.

La visión exige que cada nodo tenga una razón de existir y que no haya saltos. Este
documento convierte esas exigencias en comprobaciones automáticas: **un error pedagógico
se detecta igual que un error de tipos**, y bloquea igual.

Términos: `docs/contexto/glosario.md`. Entidades: `spec/modelo-dominio.md`.

---

## 1. Por qué existe este documento

El contenido del árbol es código. Como todo código, puede tener defectos:

- una dependencia circular que hace imposible empezar
- un nodo que nadie puede alcanzar nunca
- un ítem inventado sin respaldo
- un ítem imposible de demostrar

Sin validación automática, estos defectos se descubren meses después, ya con progreso
encima. Y corregir el árbol cuando ya hay historial de progreso es caro.

Estas comprobaciones corren en el quality gate, junto a Biome y `tsc --noEmit`.

---

## 2. Niveles de severidad

| Nivel | Efecto |
|---|---|
| **Error** | Falla la validación. El árbol no se publica. |
| **Advertencia** | No bloquea, pero se reporta y se revisa. |

No hay nivel informativo. Un reporte que nadie lee es ruido.

---

## 3. Dos propiedades garantizadas por construcción

Antes de las comprobaciones, conviene entender qué **no** hace falta verificar, y por qué.

El modelo restringe los prerrequisitos a ser **conjuntivos**: un ítem está disponible
únicamente cuando *todos* sus prerrequisitos están dominados. No existen prerrequisitos
alternativos.

Bajo esa restricción, los estados de conocimiento alcanzables son exactamente los
subconjuntos cerrados hacia abajo del orden parcial de prerrequisitos. Eso convierte al
espacio en un **espacio de conocimiento cuasi-ordinal**, y de ahí se siguen dos
propiedades:

### T1 — El espacio está bien graduado (es un learning space)

> Todo estado alcanzable puede construirse agregando un ítem por vez.

**Demostración.** Sea `S` un estado alcanzable no vacío. Como `S` es finito y el orden
es acíclico, `S` tiene al menos un elemento maximal `x` — ningún elemento de `S` tiene a
`x` como prerrequisito. Entonces `S \ {x}` sigue siendo cerrado hacia abajo, es decir,
sigue siendo un estado alcanzable. Aplicando esto repetidamente se llega al conjunto
vacío. El camino inverso construye `S` de a un ítem por vez. ∎

**Consecuencia:** el requisito de la visión —*"no quiero saltos"*— no necesita
verificarse. **Está garantizado por la aciclicidad más la conjuntividad.**

### T2 — Todo ítem es alcanzable

En un grafo acíclico finito existe un orden topológico. Recorrerlo domina cada ítem
respetando sus prerrequisitos. Por lo tanto ningún ítem queda inalcanzable. ∎

### Cuándo se rompen estas garantías

Ambas dependen de que los prerrequisitos sean estrictamente conjuntivos.

Si en el futuro se introdujeran prerrequisitos alternativos —*"dos de estos tres"*— el
espacio deja de ser cuasi-ordinal y **T1 deja de estar garantizado**. En ese caso la
buena graduación tendría que verificarse explícitamente, con un costo computacional muy
superior al de detectar ciclos.

> Por eso la conjuntividad no es una simplificación por comodidad: es lo que compra las
> dos propiedades teóricas centrales del sistema al precio de una sola comprobación
> barata. Cambiarla es una decisión de arquitectura, no un ajuste.

---

## 4. Errores

### E1 — Aciclicidad

El grafo de prerrequisitos no contiene ciclos.

**Por qué:** un ciclo hace imposible dominar cualquier ítem involucrado. Además invalida
T1 y T2, que sostienen todo el modelo.

**Verificación:** orden topológico sobre el grafo. Si no existe, hay ciclo.

**Mensaje:** `Ciclo de prerrequisitos: a → b → c → a`

---

### E2 — Prerrequisitos existentes

Todo `ItemId` listado como prerrequisito corresponde a un ítem real.

**Por qué:** una referencia colgante bloquea el ítem para siempre en silencio. Nunca
podría estar disponible, porque espera algo que no existe.

**Mensaje:** `El ítem "x" declara el prerrequisito "y", que no existe`

---

### E3 — Identificadores únicos

No hay dos ítems con el mismo `ItemId` dentro de un área.

**Por qué:** el identificador es la clave del registro de progreso. Un duplicado hace
que dos competencias distintas compartan historial.

---

### E4 — Integridad referencial

Todo ítem referencia un área, una dimensión y una fase que existen; la dimensión
pertenece al área del ítem y la fase también.

---

### E5 — Sin prerrequisitos entre áreas

Ningún prerrequisito cruza de un área a otra.

**Por qué:** las áreas son dominios independientes. Un cruce rompería el cálculo de
fronteras, que opera sobre un dominio por vez.

**Mensaje:** `El ítem "japanese.x" declara el prerrequisito "english.y" de otra área`

---

### E6 — Sin prerrequisitos hacia fases posteriores

Ningún ítem tiene un prerrequisito perteneciente a una fase de orden mayor al propio.

**Por qué:** haría inalcanzable la fase temprana hasta completar una posterior,
invirtiendo el recorrido y rompiendo la revelación progresiva.

**Mensaje:** `El ítem "x" (fase 2) depende de "y" (fase 4)`

---

### E7 — Fuente obligatoria

Todo ítem declara `source`. Si `source.kind` es `"other"`, `source.note` no está vacío.

**Por qué:** es la materialización del principio *"nada debe estar colocado porque sí"*.
Sin esta comprobación, la regla dependería de la disciplina de quien escribe el
contenido; con ella, está garantizada por la estructura.

**Mensaje:** `El ítem "x" no declara fuente`

---

### E8 — Al menos una evidencia

Todo ítem declara como mínimo un `EvidenceRequirement`.

**Por qué:** un ítem sin evidencia no se puede demostrar, y un ítem que no se puede
demostrar no se puede dominar. Sería un nodo permanentemente inalcanzable en la práctica.

---

### E9 — Hito con verificación externa

Todo ítem con `kind: "milestone"` declara `externalCheck`.

**Por qué:** un hito sin verificación externa es un ítem común con nombre grandilocuente.
Los hitos son los anclajes del árbol al mundo real y deben poder comprobarse afuera.

---

### E10 — El desafío cubre su fase

El ítem `challengeItemId` de una fase tiene como prerrequisitos a **todos** los demás
ítems de esa fase, y no pertenece a ninguna otra.

**Por qué:** el desafío responde *"¿realmente domino esta etapa?"*. Si no depende de
todos los ítems de la etapa, responde otra pregunta.

---

### E11 — Enunciado no vacío

Todo ítem tiene `statement` con contenido.

**Por qué:** el enunciado responde *"¿qué significa dominar esto?"*. Es lo único que
distingue un ítem de un título suelto.

---

### E12 — Posiciones sin colisión

No hay dos ítems del mismo área en la misma `GridPosition`.

**Por qué:** dos nodos superpuestos hacen el árbol ilegible, y la legibilidad del árbol
es el producto.

---

## 5. Advertencias

### A1 — Prerrequisitos redundantes

Si `a ⪯ b` y `b ⪯ c`, entonces declarar además `a ⪯ c` es redundante.

**Por qué importa:** la redundancia no cambia el comportamiento, pero ensucia el dibujo
y esconde la estructura real. Los árboles de foco se ven limpios porque sus aristas son
mínimas.

**Verificación:** reducción transitiva. Se reporta toda arista que la reducción elimina.

**Mensaje:** `El prerrequisito "a" → "c" es redundante: ya se alcanza vía "b"`

---

### A2 — Raíz inesperada

Un ítem sin prerrequisitos que no pertenece a la primera fase de su área.

**Por qué importa:** casi siempre significa que alguien olvidó declarar dependencias. Un
punto de entrada nuevo en mitad del árbol es posible, pero debe ser deliberado.

---

### A3 — Ítem terminal aislado

Un ítem que no es prerrequisito de ningún otro, no es hito y no es desafío de fase.

**Por qué importa:** puede ser contenido legítimo de cierre, o puede ser una rama muerta
que nadie va a mirar. Merece una decisión explícita.

---

## 6. Cuándo se ejecuta

| Momento | Alcance |
|---|---|
| Quality gate local | Completa, junto a Biome y `tsc --noEmit` |
| Antes de publicar contenido nuevo | Completa |
| En desarrollo | Solo el área modificada |

La validación se implementa en `knowledge-space/domain`: lógica pura, sin interfaz ni
persistencia, y por lo tanto directamente testeable.

---

## 7. Lo que no se puede validar automáticamente

Registrado para que no se confunda cobertura con corrección:

- **Si un prerrequisito es pedagógicamente correcto.** El validador comprueba que el
  grafo sea coherente, no que refleje cómo se aprende de verdad. Eso lo sostienen las
  fuentes y la investigación.
- **Si un enunciado describe bien la competencia.** Se comprueba que exista, no que sea
  bueno.
- **Si una evidencia realmente demuestra dominio.** Se comprueba que se declare, no su
  poder probatorio.
- **Si la fase está bien ubicada.** Es una decisión de diseño con respaldo en
  investigación, no una propiedad estructural.

Estas cuatro son responsabilidad de `investigacion/` y de la revisión humana. La
validación automática evita que el árbol esté **roto**; no garantiza que esté **bien**.
