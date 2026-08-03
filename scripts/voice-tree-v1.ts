/**
 * Re-voice tree-v1's observable capabilities into the learner's own voice.
 *
 * The acceptance rule C4 requires a statement to begin with `Puedo ` and to differ from the
 * item's title. tree-v1's JSON wrote all 70 in the third person ("reconoce y recupera…"),
 * describing the learner from outside, so every one of them failed.
 *
 * This is a re-voicing, not a rewrite: the capability, its conditions and its hedges are
 * preserved word for word wherever the grammar allows. Only the verb form and the
 * third-person references to the learner change — "dice su nombre" becomes "decir mi
 * nombre", "qué le gusta" becomes "qué me gusta". Nothing is added, softened or claimed.
 *
 * Written as a one-shot script rather than a transform on import: the statement is content,
 * and the JSON should carry the sentence a reader will actually see. Run once with
 * `bun run scripts/voice-tree-v1.ts`.
 */

import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const VOICED: Readonly<Record<string, string>> = {
  "EN-P0-GR-01":
    "Puedo combinar palabras y expresiones memorizadas en enunciados mínimos comprensibles sobre mí mismo o una necesidad inmediata.",
  "EN-P0-VO-01":
    "Puedo reconocer y recuperar números y convenciones necesarias para identificar datos personales básicos sin convertir `alphabet` o `letter` alfabética en miembros core.",
  "EN-P0-VO-02":
    "Puedo responder a palabras y chunks frecuentes usados para iniciar, detener, seleccionar o pedir atención en una actividad.",
  "EN-P0-LI-01":
    "Puedo identificar palabras familiares, nombres, números e instrucciones muy cortas cuando se presentan despacio con repetición y apoyo visual o gestual.",
  "EN-P0-SP-01":
    "Puedo saludar, decir mi nombre, responder con datos memorizados y despedirme en un intercambio muy guiado.",
  "EN-P0-RE-01":
    "Puedo reconocer palabras y frases muy familiares en señales, menús ilustrados, botones y etiquetas apoyados por imágenes.",
  "EN-P0-WR-01":
    "Puedo copiar palabras familiares y completar campos muy simples con mis datos personales usando un modelo o glosario.",
  "EN-P0-PR-01":
    "Puedo reproducir de forma reconocible un repertorio muy limitado de letras, números, nombres y chunks después de oír un modelo claro.",
  "EN-A11-GR-01":
    "Puedo producir y comprender afirmaciones y negaciones simples sobre identidad y estado con pronombres sujeto y presente de `be`.",
  "EN-A11-GR-02":
    "Puedo usar y responder un repertorio aprendido de preguntas personales completas sin generalizar todavía un sistema productivo de inversión.",
  "EN-A11-VO-01":
    "Puedo seleccionar palabras y chunks para dar datos personales y expresar un estado físico o emocional inmediato.",
  "EN-A11-LI-01":
    "Puedo identificar nombre, edad, origen, lengua y estado cuando una persona habla despacio, con claridad y posible repetición.",
  "EN-A11-SP-01":
    "Puedo iniciar y sostener un intercambio breve y apoyado para presentarme, preguntar datos equivalentes y cerrar el contacto.",
  "EN-A11-SP-02":
    "Puedo indicar de forma básica que no comprendo mediante palabras, entonación, expresión facial o gesto, sin solicitar todavía una reparación específica.",
  "EN-A11-RE-01":
    "Puedo localizar datos personales explícitos en formularios, tarjetas y perfiles muy breves con vocabulario familiar.",
  "EN-A11-WR-01":
    "Puedo completar un formulario y escribir oraciones simples aisladas sobre mi identidad y estado con apoyo de modelo.",
  "EN-A11-PR-01":
    "Puedo pronunciar nombres, letras, números y chunks personales de modo comprensible para un interlocutor colaborativo.",
  "EN-A12-GR-01":
    "Puedo construir grupos nominales simples con `this` para un referente singular cercano y reconocer otras formas demostrativas cuando el contexto o la imagen las sostiene.",
  "EN-A12-GR-02":
    "Puedo producir descripciones afirmativas de una cláusula y comprender o seguir imperativos comunes presentados como instrucciones completas.",
  "EN-A12-VO-01":
    "Puedo recuperar vocabulario concreto para identificar personas, objetos cotidianos, rasgos visibles y acciones básicas.",
  "EN-A12-LI-01":
    "Puedo seleccionar la persona, objeto o acción correcta al oír una descripción o instrucción breve, lenta y clara.",
  "EN-A12-SP-01":
    "Puedo nombrar y describir brevemente una persona, objeto o acción presente usando frases y cláusulas simples preparadas.",
  "EN-A12-SP-02":
    "Puedo mantener un intercambio básico señalando que no comprendo, apuntando al referente y repitiendo una palabra o chunk tras recibir ayuda.",
  "EN-A12-RE-01":
    "Puedo emparejar imágenes con frases descriptivas o instrucciones muy breves sobre personas, objetos y acciones familiares.",
  "EN-A12-WR-01":
    "Puedo etiquetar una imagen y escribir oraciones simples aisladas que identifican o describen personas, objetos y acciones.",
  "EN-A12-PR-01":
    "Puedo diferenciar y producir de modo reconocible formas singulares y plurales y chunks descriptivos familiares.",
  "EN-A13-GR-01":
    "Puedo expresar posesión inmediata con determinantes posesivos A1 y un marco aprendido con `I have`.",
  "EN-A13-GR-02":
    "Puedo afirmar qué existe y dónde está en un lugar familiar mediante `there is/there are` y expresiones espaciales básicas.",
  "EN-A13-VO-01":
    "Puedo seleccionar vocabulario concreto para hablar del hogar, pertenencias y lugares cotidianos cercanos.",
  "EN-A13-LI-01":
    "Puedo identificar poseedor, objeto y ubicación en afirmaciones o marcos aprendidos pronunciados despacio y con claridad.",
  "EN-A13-SP-01":
    "Puedo comunicar información breve sobre posesión y ubicación y responder marcos aprendidos en un entorno familiar.",
  "EN-A13-SP-02":
    "Puedo señalar que no comprendo, apuntar al objeto o lugar y repetir la forma de posesión o ubicación que el interlocutor me ofrece.",
  "EN-A13-RE-01":
    "Puedo localizar objetos y lugares familiares en imágenes, rótulos, avisos y descripciones muy breves con apoyo visual.",
  "EN-A13-WR-01":
    "Puedo escribir oraciones simples aisladas sobre lo que tengo, lo que hay y dónde está algo en un lugar familiar.",
  "EN-A13-PR-01":
    "Puedo pronunciar contrastes y chunks de posesión y lugar de modo suficientemente claro para identificar referente y posición.",
  "EN-A14-GR-01":
    "Puedo producir afirmaciones de rutina y una negación limitada con `don't`, y usar preguntas completas aprendidas sin generalizar `do/does`.",
  "EN-A14-GR-02":
    "Puedo situar una rutina con expresiones A1 y expresar gustos o disgustos mediante patrones simples y modelados.",
  "EN-A14-VO-01":
    "Puedo usar vocabulario frecuente para hablar de actividades diarias, ocio, comidas y gustos personales.",
  "EN-A14-LI-01":
    "Puedo extraer quién, qué, cuándo, frecuencia y preferencia de intercambios o grabaciones cortas sobre vida cotidiana.",
  "EN-A14-SP-01":
    "Puedo participar en un intercambio breve y apoyado sobre qué hago, cuándo lo hago y qué me gusta o no me gusta.",
  "EN-A14-SP-02":
    "Puedo señalar que no comprendo, usar gesto o señalamiento y repetir el día, actividad o preferencia que el interlocutor me ofrece.",
  "EN-A14-RE-01":
    "Puedo encontrar información concreta sobre tiempo, actividad y preferencia en horarios, menús y mensajes muy breves.",
  "EN-A14-WR-01":
    "Puedo escribir oraciones simples aisladas sobre mi rutina, frecuencia y preferencias con un modelo disponible.",
  "EN-A14-PR-01":
    "Puedo hacer comprensibles afirmaciones, negaciones limitadas y marcos aprendidos de rutina mediante acento de frase, ritmo y finales frecuentes.",
  "EN-A15-GR-01":
    "Puedo afirmar qué está ocurriendo ahora en una escena o situación inmediata con un repertorio limitado de verbos.",
  "EN-A15-GR-02":
    "Puedo expresar capacidad o incapacidad y realizar una petición simple con `can` sin generalizar un sistema de permiso o preguntas alternativas.",
  "EN-A15-VO-01":
    "Puedo seleccionar vocabulario frecuente para describir acciones actuales, habilidades y uso básico de dispositivos.",
  "EN-A15-LI-01":
    "Puedo distinguir una acción actual afirmativa, una capacidad, una petición y una opción ofrecida en intercambios breves y claros.",
  "EN-A15-SP-01":
    "Puedo describir afirmativamente qué ocurre, decir qué puedo o no puedo hacer, realizar una petición y seleccionar una opción ofrecida.",
  "EN-A15-SP-02":
    "Puedo señalar que no comprendo, apuntar al objeto u opción y repetir la palabra o petición que el interlocutor me ofrece.",
  "EN-A15-RE-01":
    "Puedo comprender opciones, botones, chats e instrucciones muy breves relacionados con acciones y tecnología cotidiana.",
  "EN-A15-WR-01":
    "Puedo escribir una petición, respuesta o descripción de acción mediante una o varias oraciones simples no necesariamente conectadas.",
  "EN-A15-PR-01":
    "Puedo producir de modo inteligible los contrastes relevantes de acciones en curso, capacidad y petición en chunks familiares.",
  "EN-A16-GR-01":
    "Puedo expresar cantidades o precios limitados mediante números, nombres plurales y marcos de compra ya aprendidos.",
  "EN-A16-GR-02":
    "Puedo expresar con repertorio ensayado un evento cotidiano ya terminado o un plan simple sin manejar todavía sistemas completos de pasado y futuro.",
  "EN-A16-VO-01":
    "Puedo recuperar vocabulario de alta frecuencia para pedir comida o bebida, pedir o dar objetos, comprar mediante señalamiento y nombrar una necesidad corporal inmediata.",
  "EN-A16-VO-02":
    "Puedo seleccionar chunks frecuentes para indicar hora, ubicar un evento cotidiano, anunciar un plan simple y expresar una necesidad corporal inmediata.",
  "EN-A16-LI-01":
    "Puedo identificar objeto, comida o bebida, precio, cantidad, hora o necesidad corporal en intercambios cortos, lentos y claros.",
  "EN-A16-SP-01":
    "Puedo pedir comida o bebida, pedir o dar un objeto, comprar con señalamiento y precio, cantidad u hora, o comunicar una necesidad corporal inmediata con gesto.",
  "EN-A16-SP-02":
    "Puedo sostener una transacción simple señalando que no comprendo, usando gesto o señalamiento y repitiendo la forma que el interlocutor me ofrece.",
  "EN-A16-RE-01":
    "Puedo encontrar información necesaria en señales, menús ilustrados, etiquetas de precio, formularios y mensajes muy breves de necesidades inmediatas.",
  "EN-A16-WR-01":
    "Puedo completar un formulario y escribir un mensaje muy breve para dar un dato, usar un marco aprendido de precio u hora o comunicar una necesidad inmediata.",
  "EN-A16-PR-01":
    "Puedo hacer comprensibles palabras y chunks ensayados de una transacción A1, repitiéndolos tras apoyo cuando el interlocutor lo solicita.",
  "EN-A1Y-GR-01":
    "Puedo describir cada imagen de una secuencia con marcos presentes simples sin convertir la tarea en narración pasada obligatoria.",
  "EN-A1Y-GR-02":
    "Puedo señalar diferencias claras mediante dos descripciones simples de color, número, posición o acción, sin usar comparativos productivos.",
  "EN-A1Y-LI-01":
    "Puedo resolver tareas ilustradas de emparejar nombres, completar un dato o seguir una instrucción específica tras oír una conversación corta.",
  "EN-A1Y-SP-01":
    "Puedo señalar diferencias evidentes entre dos imágenes mediante descripciones paralelas de color, número, posición o acción.",
  "EN-A1Y-SP-02":
    "Puedo continuar una historia muy simple describiendo cada imagen en presente después de recibir el comienzo y los personajes.",
  "EN-A1Y-RE-01":
    "Puedo emparejar definiciones cortas con palabras y completar huecos en un texto ilustrado usando opciones proporcionadas.",
  "EN-A1Y-WR-01":
    "Puedo completar respuestas y escribir oraciones simples completas sobre una imagen siguiendo prompts de una tarea Movers.",
};

const path = resolve(import.meta.dirname, "../tree-v1/english-tree.json");
const tree = JSON.parse(readFileSync(path, "utf8")) as {
  nodes: { id: string; title: string; observableCapability: string }[];
};

let voiced = 0;
const missing: string[] = [];
for (const node of tree.nodes) {
  const replacement = VOICED[node.id];
  if (replacement === undefined) {
    missing.push(node.id);
    continue;
  }
  if (replacement === node.title) throw new Error(`${node.id}: statement equals title`);
  node.observableCapability = replacement;
  voiced += 1;
}

if (missing.length > 0) throw new Error(`sin re-voicing: ${missing.join(", ")}`);
writeFileSync(path, `${JSON.stringify(tree, null, 2)}\n`);
console.log(`re-voiced ${voiced} de ${tree.nodes.length}`);
