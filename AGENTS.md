# AGENTS.md — Reglas de desarrollo de Neon Parkour

Reglas mínimas para cualquier agente que trabaje en este repositorio.
Si algo entra en conflicto con estas reglas, gana este documento.

## 1. Prohibido probar en navegador

- No lanzar Firefox, Chrome ni ningún navegador, con o sin headless.
- No usar WebDriver, Marionette, Playwright, Puppeteer, Selenium ni similares.
- No arrancar el servidor de desarrollo para "ver" el juego.
- No simular teclado, ratón o táctil; no tomar capturas ni grabar sesiones.
- No añadir tests E2E ni dependencias de automatización de navegador.
- La función del agente es únicamente escribir código correcto y eficiente.
- La validación es estática: tipos, build y lectura cuidadosa del código y de la API de Phaser.
- Sí está permitido ejecutar el typecheck y el build de producción, porque no abren un navegador.
- Si un comando levanta un servidor o abre una ventana de navegador, no se usa.

## 2. Fuente de verdad

- La API de Phaser se consulta en la documentación y el código fuente instalados en `node_modules`.
- No inventar métodos, propiedades, eventos ni firmas. Verificar siempre en la versión instalada.
- Si la documentación y el código fuente discrepan, manda el código fuente de la versión instalada.
- Para diseño, alcance y mecánicas, la verdad es `GDD.md`.
- Para uso y puesta en marcha, la verdad es `README.md`.
- Ningún cambio de comportamiento se considera terminado si no queda reflejado en esos documentos.
- Si una API no se puede verificar, no se usa: se busca una alternativa documentada.

## 3. Skills de Phaser: uso mínimo

- Usar los skills solo cuando la tarea dependa de un patrón poco común o de una integración concreta.
- No usarlos para cosas triviales que ya se resuelven leyendo el código existente.
- Un skill a la vez y solo lo estrictamente necesario; nada de cargar varios "por si acaso".
- Los ejemplos de un skill no se copian a ciegas: se adaptan al estilo, la versión y la arquitectura del proyecto.
- Los skills no son fuente de verdad. Si contradicen al código fuente instalado o a este documento, se descartan.
- Nunca usar un skill como excusa para añadir dependencias, assets o refactors grandes.

## 4. Contrato TypeScript

- El build debe pasar siempre.
- Respetar la configuración estricta del proyecto: sin variables ni parámetros sin usar, imports de solo tipo cuando corresponda.
- Prohibidos los enums y las parameter properties; usar uniones, constantes y campos explícitos.
- Evitar `any` implícitos y `@ts-ignore`; si hace falta uno, justificarlo en el código.
- Tipar de forma concreta los datos de escena, guardado, niveles y resultados.

## 5. Arquitectura

- Las escenas orquestan ciclo de vida y transiciones; no concentran reglas de gameplay.
- Los sistemas contienen lógica reutilizable y no dependen de una escena concreta cuando sea evitable.
- El jugador y los enemigos encapsulan su comportamiento; las escenas no manipulan sus tripas.
- Las definiciones de nivel son declarativas y están separadas de la presentación.
- Persistencia y audio se usan siempre a través de sus módulos; nunca con acceso directo al almacenamiento.
- Mantener el estilo, los nombres y los patrones existentes. Cambios mínimos y localizados.
- Investigar antes de borrar o sobrescribir algo que no se entiende; puede ser trabajo del usuario.

## 6. Datos, guardado y progresión

- Una sola clave de guardado, versionada y con migración. Nunca romper partidas existentes.
- Desbloqueos, récords, rangos, mejores tiempos y habilidades desbloqueables solo se leen y escriben mediante las funciones del módulo de guardado.
- Un nivel no se da por superado si no registra resultado y desbloquea el siguiente.
- Las reglas de rango, tiempo par y porcentajes viven en un único lugar; no duplicarlas en escenas.

## 7. Gameplay y generación

- El movimiento, los personajes y la ambientación actuales no se tocan salvo petición explícita.
- La campaña es híbrida: tramos diseñados a mano más relleno procedural con semilla fija.
- Prohibido usar aleatoriedad no sembrada en la generación de niveles.
- Todo nivel debe ser completable con las capacidades reales del jugador: salto, doble salto, wall-jump y, cuando aplique, impulso aéreo.
- El modo Carrera libre conserva la generación infinita y el récord.
- Las caídas son letales; el daño enemigo quita una señal, da invulnerabilidad breve y aplica knockback; los checkpoints recargan señales.
- No cambiar estas reglas sin actualizar el GDD y el código en el mismo cambio.

## 8. UI, audio y táctil

- El HUD y la pausa viven en la capa de UI por encima del juego; el juego no dibuja HUD.
- Los controles del HUD no deben disparar acciones del juego; un toque en el HUD no reinicia ni salta.
- Paridad teclado y táctil: toda acción esencial debe existir en ambos.
- El audio se reproduce solo a través del módulo de audio; el silencio se persiste.
- Textos de interfaz en español; identificadores y nombres internos en inglés.

## 9. Rendimiento

- Nada de asignaciones, búsquedas o creación de objetos por frame; cachear referencias.
- Las texturas procedurales se generan una vez al arrancar; evitar cargas y assets innecesarios.
- Limpiar listeners, timers y referencias al apagar una escena.
- No añadir dependencias sin justificación clara.

## 10. Flujo de trabajo

1. Leer el GDD, el README y el código del área afectada.
2. Verificar la API en la documentación y el código fuente de la versión instalada.
3. Implementar el cambio mínimo que resuelve el problema.
4. Ejecutar typecheck y build.
5. Revisar el diff: sin restos, sin logs, sin código muerto.
6. Actualizar la documentación si cambió el comportamiento.
7. No cerrar una tarea "probándola" en un navegador. Nunca.

## 11. Ambigüedad

- Preguntar antes de cambiar movimiento, daño, checkpoints o guardado.
- Ante duda de API, decide el código fuente instalado.
- Ante duda de diseño, decide el GDD.
- Si el usuario pide algo que contradice estas reglas, señalarlo antes de implementarlo.
