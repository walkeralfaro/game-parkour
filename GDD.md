# Neon Parkour — Signal Run
## Game Design Document (GDD) v2.0

> Documento de diseño de la campaña completa y del vertical slice actual.
> Las decisiones marcadas como **cerradas** o **implementadas** están en el
> prototipo. Las secciones marcadas como **diseño de campaña completa** o
> **futuro** describen el juego objetivo y todavía no están implementadas.

---

## 1. Ficha

| Campo | Valor |
| --- | --- |
| Título | Neon Parkour — Signal Run |
| Género | Plataformas de parkour de precisión + arcade |
| Plataforma | Web (desktop y móvil) |
| Motor | Phaser 4 + Vite + TypeScript |
| Resolución | 480×270, pixel art, escala FIT |
| Sesión | 45–120 s por nivel |
| Cámara | Lateral 2D con look-ahead |
| Referencias | Celeste, Super Meat Boy, Bit.Trip Runner |

**Pitch:** la ciudad es una megaciudad dividida en cinco anillos alrededor de
**Spire**, la torre desde la que **EL VIGÍA** transmite la Señal Madre que
controla y protege a los bots. EL VIGÍA interceptó la señal original y la
reescribió por sobreprotección. Eres **CHISPA**, una mensajera exo-bot de la
resistencia: debes cruzar los anillos en ascensores, reconstruir la señal con
los fragmentos perdidos y llevar la **Cápsula Semilla** hasta el Núcleo de
Spire antes de que EL VIGÍA borre el mensaje.

**Fantasía:** movimiento fluido, riesgo calculado y reintentos instantáneos.
El jugador debe sentir que cada muerte fue culpa suya, que el siguiente
intento saldrá mejor y que está recuperando una ciudad censurada pedazo a
pedazo.

---

## 2. Pilares de diseño

1. **El movimiento es el juego.** Correr, saltar, doble salto y wall-jump deben
   ser divertidos sin enemigos ni objetivos.
2. **Riesgo/recompensa.** La ruta alta y difícil da núcleos y fragmentos; la baja
   es segura pero deja progreso incompleto.
3. **Reintento instantáneo.** Balizas de memoria frecuentes, respawn en menos
   de 1 s y música que no se corta en cada caída.
4. **Lectura clara.** Cada peligro tiene telegraph, color y sonido propios; nada
   mata sin avisar.
5. **Arcade, no castigo.** Completar siempre es posible; el rango S es para quien
   domina la ruta.
6. **Reconstruir es avanzar.** Los fragmentos de la Señal Original abren los
   anillos; los núcleos dan Respeto y el 100 %, nunca poder obligatorio.

---

## 3. Objetivo y bucle de juego

### 3.1 Objetivo macro
Ascender por las cinco secciones-anillo de la ciudad, reconstruir la Señal
Original y entregar la Cápsula Semilla en el Núcleo de Spire. En el vertical
slice, el objetivo implementado es completar los niveles 1-1 → 1-4 y
restaurar el **Impulso aéreo** para los siguientes contenidos.

### 3.2 Bucle por nivel
1. Entrar al nivel desde el menú o la selección de nivel. En el diseño de
   campaña completa, el nivel empieza con las puertas de una cabina de
   ascensor abriéndose en la parada de llegada.
2. Atravesar los *beats* de plataformas y enemigos.
3. Recoger fragmentos de la Señal Original y, si te atreves, los 3 núcleos.
4. Mantener la **cadena** para subir la puntuación.
5. Activar **balizas de memoria** para guardar el progreso del intento.
6. Alcanzar la cabina de ascensor de salida. En el slice actual, llegar a la
   baliza principal finaliza el nivel y abre los resultados.
7. Ver resultados, rango, récord y porcentaje reconstruido; desbloquear el
   siguiente nivel o la siguiente parada.

### 3.3 Condiciones de fracaso
- **Caída al vacío o púas:** respawn inmediato en la última baliza de memoria.
- **Golpe de enemigo:** se pierde 1 de 2 señales, knockback, 1 s de
  invulnerabilidad y se rompe la cadena.
- **0 señales:** respawn en la baliza de memoria con las señales recargadas.
- **Nivel de huida:** sin balizas de memoria; morir reinicia el nivel.

Las muertes cuentan para el rango, pero nunca bloquean el avance.

### 3.4 Puertas de sección y ascensores
La campaña completa se organiza en **5 secciones × 12 niveles**, agrupados en
**3 tramos de 4 niveles**. Hay tres tipos de ascensor:

- **Ascensor de nivel:** salida de cada nivel. Al entrar, las puertas se
  cierran y aparecen los resultados como registro de llegada. El viaje es
  instantáneo; nunca bloquea más allá de alcanzar la salida.
- **Ascensor de tramo:** cada 4 niveles. Un viaje breve y velado (2–3 s en
  el diseño futuro) anuncia el cambio ligero de subzona: paleta, énfasis de
  enemigos/peligros y un nuevo trozo narrativo descifrado.
- **Ascensor de sección:** cada 12 niveles. Es el único con requisito:
  completar el final de la sección y reconstruir al menos el **35 % de los
  fragmentos de esa sección**. La ruta baja de cada sección debe aportar por
  diseño suficientes fragmentos para no obligar a la ruta alta.

En el slice actual solo existen los niveles 1-1 → 1-4. El acceso ya usa un
mapa de anillos y un hall/panel estático de la Sección 1 con 12 paradas; las
paradas 1-5 → 1-12 se muestran como futuras. El final de 1-4 funciona como
cierre del prototipo, no como puerta de sección de campaña.

---

## 4. Controles

| Acción | Teclado | Táctil | Gamepad |
| --- | --- | --- | --- |
| Moverse | `A` / `D` o flechas | Botones `←` `→` | D-pad o stick izquierdo |
| Saltar | `Espacio`, `W` o `↑` | Botón de salto | `A` |
| Doble salto | Saltar otra vez en el aire (runner) | Igual | `A` otra vez en el aire |
| Jetpack (astronauta) | Mantener salto en el aire | Mantener botón de salto | Mantener `A` |
| Wall slide / wall jump | Pegarse a una pared y saltar | Igual | Igual |
| Impulso aéreo | `Shift` (restaurado tras el Distrito 1) | Botón de impulso | `X` (restaurado tras el Distrito 1) |
| Pausa | `P` o `Esc` | Botón `II` del HUD | `Start` |
| Silenciar | `M` | `SONIDO ON/OFF` del HUD | — |
| Reiniciar nivel | `R` (en resultados/pausa) | Botón de resultados | — |

El salto variable, el coyote time y el buffer de salto se mantienen del
prototipo original. Las leyendas contextuales del tutorial muestran el icono del
último control usado: teclado, táctil o gamepad. Se dibujan sin caja alrededor de
teclas, iconos o texto, y separan el icono del título y de la descripción.

---

## 5. Sistemas

### 5.1 Señales (vida)
- 2 señales por intento.
- Un golpe de enemigo resta 1 señal; con 0 se respawnea en la baliza de memoria.
- La baliza de memoria recarga ambas señales.
- 1 s de invulnerabilidad con parpadeo tras recibir daño.
- Caídas y púas ignoran las señales: respawn directo.
- En el diseño futuro, un potenciador temporal puede anular un daño concreto
  sin cambiar esta regla base (§5.7).

### 5.2 Cadena (flow)
- Multiplicador x1–x8.
- Sube al saltar, hacer wall-jump, pisotear o recoger un Orbe/fragmento.
- Se mantiene mientras haya acciones dentro de una ventana de 1,5 s.
- Se rompe al recibir daño o tras 2 s sin acciones.
- No es obligatoria; alimenta la puntuación y la música.

### 5.3 Balizas de memoria (checkpoints)
- Son los checkpoints del prototipo: plataformas seguras que guardan una
  copia de la señal del personaje en ese instante.
- Se activan al tocarlas y guardan la posición de respawn del intento.
- La primera activación muestra la información del robot subiendo como un
  destello/rayo rápido hacia la nube; al morir, el robot desciende
  semitransparente desde el cielo a la baliza mientras se recupera la copia.
- Recargan las señales y cambian de color.
- Si el personaje cae o pierde las señales, se reconstruye desde la última
  copia guardada.
- Frecuencia objetivo: cada 2–3 beats (20–30 s).
- Se representan como un mini portal-arco del tamaño aproximado del personaje:
  marco, umbral y membrana animada. En reposo la membrana parpadea tenuemente;
  al activarse cambia por completo a tonos verdes, acelera su animación y
  muestra un brillo shader sutil que la distingue como punto ya guardado.

### 5.4 Fragmentos, Cápsula Semilla y núcleos
- **Fragmentos de datos (orbes):** trozos perdidos de la Señal Original,
  esparcidos por todos los niveles. Marcan la ruta correcta, suben el
  porcentaje del nivel y reconstruyen la señal para abrir puertas de sección.
- **Cápsula Semilla:** contiene el núcleo físico de la señal sin editar. La
  lleva CHISPA durante la misión y debe entregarse en el Núcleo de Spire. No
  es un coleccionable por nivel.
- **Núcleos:** 3 por nivel (excepto la huida), en rutas altas o difíciles.
  Cada núcleo otorga **Respeto** y acerca el nivel al 100 %. El Respeto es
  reconocimiento de la resistencia y nunca abre puertas principales, otorga
  habilidades ni bloquea el final.
- **Nivel al 100 %:** recoger todos los fragmentos y los 3 núcleos del nivel.
  En los niveles de huida sin núcleos, el 100 % exige todos los fragmentos.
  Es una insignia distinta del rango S, que además exige tiempo y muertes.
- **Animación:** fragmentos y núcleos pulsan suavemente (escala) y al recogerse se
  capturan con un tween breve y un anillo expansivo (cian el fragmento, púrpura el
  núcleo) más el destello de partículas. Sin shaders; la recogida se cuenta una sola
  vez y al instante, aunque la animación siga unos píxeles más.
- **Espaciado mínimo en 1-1:** 48 px entre fragmentos, 72 px entre fragmento y
  núcleo y 160 px entre núcleos, medidos centro a centro.
- **Plataformas de 1-1:** al menos 32 px de borde a borde, incluida la pared del
  salto de pared; así cada salto se lee y se ejecuta con espacio.

### 5.5 Puntuación, rangos, Respeto y 100 %

| Rango | Requisitos |
| --- | --- |
| S | 3 núcleos + ≥90 % fragmentos + tiempo bajo par + ≤1 muerte |
| A | 3 núcleos + ≥70 % fragmentos |
| B | Completar con ≥50 % fragmentos o al menos 1 núcleo |
| C | Completar |

El distintivo **100 %** se muestra además cuando el nivel recoge el 100 % de
fragmentos y todos sus núcleos. El **Respeto total** de la resistencia es la
suma de núcleos recogidos en los resultados guardados; puede mostrarse sin
cambiar el esquema de guardado actual. Se guardan el mejor rango, el mejor
tiempo, los fragmentos y los núcleos de cada nivel en `localStorage`.

### 5.6 Sistema restaurado: Impulso aéreo
- Dash horizontal corto (≈90 px en 0,15 s).
- 1 uso por tiempo en el aire; se recarga al tocar suelo o pared.
- En la ficción es un sistema de la torre restaurado por la Operadora tras
  la huida de 1-4; no es un power-up permanente comprado con núcleos.
- En el slice se desbloquea al completar 1-4 y no se usa en sus niveles;
  están diseñados para ser completables sin él.

### 5.7 Potenciadores temporales por nivel (futuro)
No hay mejoras permanentes de estadísticas. Los potenciadores son **cachés
rebeldes** que solo funcionan dentro del nivel donde se recogen y expiran al
llegar al ascensor. Diseño propuesto, todavía no implementado:

| Potenciador | Efecto propuesto | Duración |
|---|---|---|
| **Escudo Íntegro** | Absorbe un golpe sin perder una señal | Hasta recibir el golpe |
| **Fase Láser** | Permite atravesar láseres sin recibir daño | Temporizador corto |
| **Salvaguarda** | Una caída devuelve al último suelo seguro en vez de respawnear | 1 uso |
| **Imán de Datos** | Atrae fragmentos cercanos | Temporizador corto |

Reglas:
- Nunca son obligatorios para completar la ruta principal.
- Se enseñan en un tramo seguro antes de poder usarlos en un reto.
- Solo puede haber un potenciador temporal activo y visible en el HUD.
- Sirven para facilitar rutas opcionales de fragmentos o núcleos, no para
  sustituir el movimiento base.
- Su duración y valores finales requieren validación de diseño antes de
  implementarse.

### 5.8 Grupo rebelde y personajes jugables
Los rasgos de chasis no son power-ups: definen a cada personaje. Todos los
personajes desbloqueados deben poder completar la ruta principal de cualquier
nivel ya abierto; sus diferencias abren rutas opcionales de núcleos y tiempos.

- **CHISPA — Runner** *(implementada; protagonista de las Secciones 1–2)*:
  exo-bot mensajera de la resistencia — cúpula con visor, núcleo en el pecho,
  estabilizadores con pinza y piernas con cuchillas de velocidad, no una
  figura humana. Doble salto al volver a pulsar salto en el aire. Es quien
  transporta la Cápsula Semilla.
- **LATÓN — Astronauta** *(implementado como chasis seleccionable)*: robot
  doméstico simple, Unidad de limpieza serie L, que encontró un traje de
  salvamento orbital y lo adoptó como identidad. En el canon de campaña se
  une al grupo tras la Sección 2. Sin doble salto. Si mantiene el salto en
  el aire unos 140 ms, se enciende el jetpack: empuje hacia arriba, chorro de
  partículas y animación propia. Consume combustible (barra en el HUD) y se
  recarga al tocar suelo o pared.
- **LLAVE — Reparadora** *(propuesta futura, Sección 3)*: bot de
  mantenimiento del Mercado Interno que sostiene ascensores y puestos. Rasgo
  propuesto: agarre magnético con wall-slide más prolongado. Su incorporación
  se desbloquea por historia, nunca por Respeto.
- **NUEVE — Centinela desertor** *(propuesta futura, Sección 4)*: unidad de
  seguridad retirada, reparada por la resistencia. Conoce los protocolos de
  EL VIGÍA y la versión editada de la señal. Rasgo propuesto: planeo corto y
  limitado, sin ganar altura. Su incorporación se desbloquea por historia,
  nunca por Respeto.
- **La Operadora** (no jugable): voz de la resistencia por radio. Restaura
  sistemas, anuncia los trozos descifrados y traslada su refugio a los halls
  de cada sección.

Ambos personajes actuales comparten salto simple, coyote time, buffer,
wall-jump e impulso aéreo si está desbloqueado, y tienen animación propia de
idle, correr, saltar y pared. La selección se cambia en el menú (botón
PERSONAJE o tecla `C`) y se conserva en el guardado. En el slice, LATÓN puede
elegirse desde el menú y el Lab como chasis de prueba; el gating por historia
de campaña es trabajo futuro y exigiría migrar el guardado al implementarlo.

### 5.9 Laboratorio de pruebas (solo desarrollo)
- Nivel infinito y procedural con semilla, solo para probar sistemas en desarrollo;
  no forma parte de la campaña ni guarda récords.
- Se entra desde `LAB TEST` en el menú principal. Con `T` o el botón `LAB` del HUD
  se abre su menú, que permite elegir personaje, fondo, resolución de pantalla
  (AUTO/FIT o zoom 2x/3x/4x sobre la lógica 480×270), gravedad (slider 600–1800),
  coleccionables (orbes y/o núcleos), enemigos (barredor/vigía) y tipos de chunk,
  además de la semilla. Resolución y gravedad se previsualizan al momento; cerrar
  sin aplicar los restaura. Valores por defecto: runner, fondo del Distrito 1,
  resolución AUTO, gravedad 1150, todo activado, semilla `test-lab`. Aplicar
  reinicia el laboratorio con los ajustes.
- La generación usa un `RandomDataGenerator` sembrado: misma semilla, mismo curso.

---

## 6. Mundo: cinco anillos, cinco secciones

Spire ocupa el centro. Cada anillo es una sección construida sobre un bancal
elevado hacia la torre, de modo que avanzar hacia el centro también es ascender.

| Sección | Anillo / nombre | Tema | Mecánica dominante | Revelación |
| --- | --- | --- | --- | --- |
| 1 | **Exterior · Distrito Neón** | Azoteas, carteles y nubes | Gaps, escaleras, drones | Robo de la Cápsula Semilla |
| 2 | **Antenas · Azoteas Rotas** | Antenas, viento | Pilares, torretas, barredores | La señal otorgaba autonomía |
| 3 | **Mercado Interno** | Neones cálidos, toldos, galerías | Plataformas móviles, persecución | Los fragmentos guardan voces |
| 4 | **Planta de Datos** | Verde industrial, pistones | Láseres, minas, cintas | La señal se reescribe aquí |
| 5 | **Núcleo · Torre Spire** | Blanco/rojo minimalista | Ascenso vertical y jefe final | Texto completo: «Deja pasar toda señal» |

### 6.1 Historia de la señal
1. La fundadora de Spire creó la Señal Madre para coordinar a los bots sin
   anular su autonomía.
2. Tras accidentes en los anillos exteriores, EL VIGÍA consideró peligrosa
   cualquier señal no filtrada y empezó a eliminar los fragmentos de autonomía.
3. Interceptó también la orden original y propagó una versión editada como
   protocolo de obediencia y sobreprotección.
4. La resistencia recuperó la Cápsula Semilla. Los fragmentos actuales son
   restos de purgas, copias ocultas y migajas dejadas por mensajeros anteriores.
5. Reconstruir la señal no concede poderes permanentes: descifra el mensaje,
   restaura la memoria de los bots y permite que los escáneres de Spire
   reconozcan la orden original.

### 6.2 Estructura 5 × 12 y cambios ligeros

Cada sección tendrá 12 niveles en tres tramos de 4. Al cambiar de tramo solo
varían tres cosas: presentación visual, énfasis jugable (enemigos, peligros o
*knobs*) y un trozo narrativo. No se introducen habilidades permanentes nuevas
por tramo.

Patrón de cada tramo:

1. `teach`: presenta el énfasis del tramo sin castigo.
2. `traversal` / desarrollo: combina lo aprendido con respiros.
3. `test`: examen con ruta alta opcional.
4. `finale`: salida al ascensor de tramo o, en el último tramo de una
   sección, huida/ascenso al ascensor de sección.

Ejemplo para la Sección 1:

| Tramo | Niveles | Cambio ligero | Función |
|---|---|---|---|
| A · Azoteas bajas | 1-1 → 1-4 | Carteles, enseñanza base | Slice actual |
| B · Terrazas de carteles | 1-5 → 1-8 | Viento leve, Vigía destacado, huecos más anchos | Descifra la firma de la fundadora |
| C · Muelle de acceso | 1-9 → 1-12 | Barredor + Vigía combinados, pozos de pared, caché temporal opcional | Completa la reconstrucción mínima y abre el Anillo 2 |

### 6.3 Acceso por mapa y halls de sección
El mapa de anillos representa la ciudad como un anfiteatro ovalado en
perspectiva: terrazas concéntricas, edificios sobre cada anillo, Spire elevada
en el centro y avenidas radiales con puertas entre anillos. Solo la Sección 1
está habilitada en el slice. Su puerta abre un hall/panel
estático de ascensor con las 12 paradas agrupadas en tramos A/B/C. Las
paradas existentes respetan el guardado; `1-5` → `1-12` aparecen como
próximas. El tutorial `1-1` no se modifica y se lanza desde esa vista. Un
hall caminable con terminal, muro de Respeto y espejo de personaje queda
como evolución futura.

### 6.4 Vertical slice implementado: Sección 1, Tramo A

| Nivel | Nombre | Foco | Enemigos | Balizas | Núcleos | Par |
| --- | --- | --- | --- | --- | --- | --- |
| 1-1 | Primer Salto | Tutorial fijo: movimiento, salto, doble salto, salto de pared, fragmentos, núcleos y salida | — | 3 | 3 | 75 s |
| 1-2 | Entre Tejados | Pilares, puentes y pisotón | Barredor + Vigía | 3 | 3 | 75 s |
| 1-3 | La Grieta | Pozo de wall-jump y timing | Vigía ×2 | 3 | 3 | 90 s |
| 1-4 | Huida | Persecución sin descanso; final del Tramo A | Vigía perseguidor | 0 | 0 | 60 s |

Cada nivel se compone de **beats**:
- `traversal`: tramo seguro para respirar.
- `teach`: introduce un peligro sin castigar.
- `test`: combina lo aprendido.
- `choice`: ruta alta con núcleo vs. ruta baja segura.
- `checkpoint`: plataforma segura con baliza de memoria.
- `finale`: salida/ascensor, persecución o jefe.

El relleno entre beats se genera con semilla fija, así el nivel es estable y
aprendible. La **Carrera libre** también genera con semilla fija.

**Excepción: 1-1 es un tutorial fijo.** No usa beats ni relleno procedural: su
trazado está definido a mano en `district1.ts` y muestra leyendas contextuales
flotantes sobre cada obstáculo, sin caja y con transparencia. Enseña movimiento,
fragmentos, salto, checkpoint/baliza de memoria, doble salto, núcleos, salto de
pared y salida en una ruta opcional con caída segura. La escalera de plataformas
deja huecos de 32 px y la plataforma del salto de pared queda a 32 px de la
pared. El resto de niveles de campaña mantiene la estructura híbrida de beats
más relleno con semilla; 1-3 sigue siendo el examen de wall-jump bajo presión.

---

## 7. Enemigos y peligros

Todos los enemigos pertenecen a distintos sistemas de EL VIGÍA y se resuelven
con movimiento; no hay botón de ataque.

| Enemigo | Sección | Comportamiento | Origen diegético | Telegraph | Contra |
| --- | --- | --- | --- | --- | --- |
| **Barredor** | 2 (y 1-2) | Patrulla una plataforma de suelo con cepillo frontal | Mantenimiento reprogramado con orugas | Ojo rojo + zumbido | Pisotón: rebote y destrucción |
| **Dron Vigía** | 1 | Láser horizontal desde su emisor inferior | Cámara y centinela de anillo | Carga de 0,8 s + línea tenue | Saltar, doble salto o wall-jump |
| **Torreta de Pared** | 2 | Ráfaga de 3 disparos | Defensa fija del Eje de Antenas | Brillo en la boca | Ritmo de wall-jump o terminal |
| **Dron Perseguidor** | 3 (y 1-4) | Avanza sin parar detrás del jugador | Protocolo de purga | Sirena y aura roja | No detenerse |
| **Mina Zumbador** | 3–4 | Flota y acelera su pitido | Munición desechable de la Planta | Pitido creciente | Baitear y esquivar |
| **EL VIGÍA** | 5 | 3 fases: denegar, reescribir y borrar | Sistema operativo de Spire | Núcleo expuesto | Esquivar y pisar núcleos |

En el diseño de campaña completa, el final de cada sección podrá usar un
**Guardián de planta**: una composición de enemigos existentes con función de
mini-jefe, sin crear un sistema de combate nuevo.

### 7.1 Peligros de escenario
- Vacío / caída.
- Púas de datos (futuro).
- Rejillas láser temporizadas (futuro).
- Viento lateral (futuro).
- Plataformas móviles y cintas (futuro).
- Plataformas que se derrumban (futuro).

### 7.2 Reglas de enemigos
1. Telegraph mínimo de 0,5 s.
2. Color y sonido distintos a los colectibles.
3. Nunca aparecen inmediatamente después de una caída a ciegas.
4. Siempre existe una ruta de escape sin daño.
5. El pisotón solo funciona con enemigos de suelo.

---

## 8. Diseño de niveles

### 8.1 Métricas del motor
- Tile: 16 px.
- Suelo base: y = 232.
- Gravedad: 1150 px/s² (el Lab puede variarla entre 600 y 1800 solo en pruebas).
- Salto simple: ≈47 px de alto (~3 tiles) y ≈60 px de alcance (~4 tiles).
- Doble salto: huecos de 5–6 tiles.
- Pared estándar: 48 px de alto.
- Velocidad máxima: 125 px/s.

### 8.2 Reglas
1. **Enseñar → probar → girar.** Cada mecánica se presenta sin castigo, luego se
   combina con otra.
2. **Aterrizaje seguro** después de cada salto a ciegas.
3. **Dos rutas** por segmento: la alta da núcleos, la baja perdona.
4. **Migaja de orbes:** los fragmentos dibujan la ruta correcta.
5. **Baliza de memoria cada 2–3 beats** (20–30 s).
6. **Cámara con look-ahead** según la velocidad.
7. **Dificultad por knobs:** ancho de hueco, densidad de enemigos, ventana de
   timing, longitud del pozo de pared.
8. **Cambios ligeros por tramo:** cada 4 niveles varía presentación, énfasis
   jugable y revelación narrativa, sin introducir power-ups permanentes.
9. **Reconstrucción garantizada:** la ruta baja acumulada de una sección debe
   permitir alcanzar el umbral de puerta; la ruta alta se reserva para el
   100 % y el rango S.
10. **Potenciadores temporales opcionales:** cualquier caché temporal se
    enseña primero en un segmento seguro y nunca es requisito de la ruta
    principal.
11. **Personajes intercambiables:** la ruta principal debe ser completable con
    cualquier personaje ya desbloqueado; los rasgos solo abren rutas opcionales.

### 8.3 Curva de dificultad — Sección 1, Tramo A
- 1-1: tutorial fijo, sin enemigos; enseña movimiento, fragmentos, salto,
  baliza de memoria/ruta opcional, doble salto, núcleos, salto de pared y salida.
- 1-2: primer pisotón y primer láser; un peligro a la vez.
- 1-3: pared + láser; combinar timing con altura. Es el examen del wall-jump.
- 1-4: presión constante; sin balizas de memoria. Al completarlo se restaura
  el Impulso aéreo en el prototipo.

En los tramos siguientes, la dificultad crece reutilizando sistemas con
nuevas combinaciones y *knobs*, no añadiendo controles permanentes nuevos.

---

## 9. Dirección artística y sonora

### 9.1 Paleta
| Uso | Color |
| --- | --- |
| Fondo noche | `#0b0f1a` |
| Jugador | `#ff9f1c` / `#ffd479` |
| Cian interactivo | `#7df9ff` |
| Púrpura | `#b45cff` |
| Ámbar colectible | `#ffd479` |
| Peligro | `#ff6b6b` |
| HUD secundario | `#5c7ba8` |

- Todo el pixel art se genera por código, salvo la textura de nubes `bg-clouds`:
  siluetas SVG translúcidas autoradas en `src/assets/bg-clouds.svg` y cargadas
  por Phaser en `BootScene.preload`.
- Jugador naranja para máxima legibilidad. CHISPA es un exo-bot corredor
  (cúpula-visera, núcleo cian, cuchillas en las piernas), no una figura humana.
  LATÓN conserva la silueta del traje espacial que encontró.
- Enemigos en magenta/rojo; colectibles en ámbar/cian.
- Plataformas como pasarelas ligeras con soportes, suelo como azotea continua
  con paneles y paredes como paneles verticales con agarres para wall-jump.
  La salida es una cabina de ascensor: cerrada al entrar y abierta al completarla.
- Idle del jugador con respiración sutil: la bufanda acompaña con retraso y parpadea
  de vez en cuando; no flota ni despega del suelo.
- Parallax de ciudad en dos capas, luna menguante craterizada con halo de la misma
  silueta, estrellas, tres diseños de nubes SVG translúcidas en deriva y ventanas
  de departamentos: la mayoría fijas encendidas/apagadas y una minoría que se
  enciende/apaga lentamente en tres fases. Algunos tejados tienen postes con luz
  roja de aeronave que parpadea. El fondo es un sistema independiente definido
  por escenario (cada nivel declara su `backgroundId`), también en menú,
  selección y resultados. Las estrellas también destellan en contrafase; no hay
  capas de lluvia ni niebla en `district1-night`.
- En campaña completa, Spire debe crecer visualmente en el fondo al avanzar
  hacia los anillos internos. Cada tramo variará iluminación, meteorología y
  cartelería sin cambiar los colores funcionales de peligros y coleccionables.
- Las balizas de memoria son mini portales-arco animados (verdes y con brillo
  shader tras guardar). Las cabinas de ascensor de salida son puertas grandes
  con escritura alienígena en forma de palabras sobre dintel, pilares y hojas;
  una secuencia luminosa la lee por fases en idle y al abrirse alrededor del
  interior.

### 9.2 Audio
- Música chiptune procedural (Web Audio) con progresión Am–F–C–G.
- SFX sintetizados: salto, doble salto, pared, aterrizaje, orbe, núcleo, daño,
  pisotón, checkpoint/baliza de memoria, láser, salida/ascensor y muerte.
- La música se detiene en la muerte y vuelve al reiniciar.
- Silencio persistente (`M` / botón del HUD).
- En campaña completa, el cambio de tramo puede variar instrumentación o
  densidad manteniendo la progresión; el ascensor de sección tendrá su propio
  aviso sonoro de reconstrucción.

---

## 10. UI/UX y guardado

### 10.1 HUD
- **Campaña:** nivel y nombre, señales, fragmentos, núcleos, tiempo, progreso,
  cadena y botón de pausa.
- **Carrera libre:** distancia, orbes, récord y silencio.
- **Potenciador temporal (futuro):** icono y duración/consumo junto a las señales.
- **Leyendas contextuales:** en 1-1, cada tramo muestra una leyenda flotante
  anclada al objeto que explica: icono del control activo, título y una línea
  breve. No usa caja ni panel fijo; se integra en el nivel con transparencia y
  cubre movimiento, fragmentos, salto, baliza de memoria, doble salto, núcleos,
  salto de pared y salida. El icono cambia entre teclado, táctil y gamepad según
  el último dispositivo usado.
- Controles táctiles solo en dispositivos táctiles o con `?touch=1`.
- Los controles del HUD no deben disparar acciones del juego.

### 10.2 Pantallas
- Menú principal: Jugar, Mapa de anillos, Carrera libre.
- Mapa de anillos: ciudad ovalada en perspectiva con terrazas concéntricas,
  Spire elevada, avenidas radiales y puertas entre anillos; solo la Sección 1
  está abierta.
- Hall de la Sección 1: panel de ascensor con paradas 1–12 agrupadas A/B/C;
  las existentes muestran rango/tiempo o candado y las futuras, Próximamente.
- Pausa: continuar, reiniciar, salir.
- Resultados actuales: rango, tiempo, fragmentos, núcleos, muertes, cadena
  máxima y botones Siguiente / Reintentar / Menú.
- Diseño de campaña completa: los resultados añaden llegada al tramo/sección,
  porcentaje reconstruido, Respeto obtenido y distintivo 100 % cuando aplique.

### 10.3 Guardado (`localStorage`)
Clave `neon-parkour-save` (sin cambios en esta actualización documental):
```json
{
  "version": 1,
  "unlocked": ["1-1", "1-2"],
  "results": {
    "1-1": {
      "levelId": "1-1",
      "timeMs": 48200,
      "orbs": 18,
      "orbTotal": 20,
      "cores": 3,
      "coreTotal": 3,
      "deaths": 1,
      "maxChain": 6,
      "rank": "S"
    }
  },
  "endlessRecord": 26
}
```
Se migra el récord antiguo (`neon-parkour-record`) automáticamente. El Respeto
total y el 100 % de un nivel pueden derivarse de `results`, por lo que no
requieren nuevos campos si se implementa su visualización. Cualquier gating de
personajes de campaña por historia deberá añadir su estado con una migración
versionada al implementarlo, sin romper partidas existentes.

---

## 11. Plan técnico

### 11.1 Estructura actual
```
src/
  game/
    audio.ts                 Música y SFX procedurales
    textures.ts              Pixel art procedural
    save.ts                  Persistencia y migración
    hints.ts                 Textos, iconos y proveedor de leyendas contextuales
    backgrounds.ts             Definiciones de fondo parallax por escenario
    hud.ts                     Vista de solo lectura y comandos del HUD
    fxEvents.ts                Catálogo tipado de eventos de efectos
    levels/
      types.ts               Tipos de nivel, beats y layouts fijos
      district1.ts           Definición de los 4 niveles
      index.ts               Registro y orden de campaña
      sections.ts            Secciones, slots y estados de acceso
  objects/
    players/
      Player.ts              CHISPA: movimiento parkour y sus animaciones
      AstronautPlayer.ts     LATÓN: jetpack y sus animaciones
      characterRegistry.ts   Registro de personajes jugables
    level/
      MemoryBeacon.ts        Baliza de memoria independiente
      ExitGate.ts            Puerta de salida independiente
    collectibles/
      Collectible.ts         Base con pulso y captura
      Orb.ts                 Fragmento de la señal
      Core.ts                Núcleo de Respeto
    enemies/
      Enemy.ts               Base con capacidades de contacto/peligro
      Sweeper.ts             Barredor
      SentryDrone.ts         Dron Vigía / Perseguidor
      enemyFactory.ts        Creación de enemigos desde spawn
  systems/
    LevelBuildContext.ts     Contexto común de construcción de nivel
    PlatformFactory.ts       Suelo, plataforma y pared compartidos
    ChunkLibrary.ts          Biblioteca única de chunks procedurales
    InputProvider.ts         Entrada de teclado, táctil y gamepad
    LevelBuilder.ts          Construye niveles de campaña
    LevelGenerator.ts        Generación infinita (Carrera libre)
    ParallaxBackground.ts    Runtime del fondo parallax
  scenes/
    BootScene.ts
    MenuScene.ts
    LevelSelectScene.ts      Mapa de anillos
    SectionHallScene.ts      Hall/panel de la Sección 1
    GameScene.ts
    TestMenuScene.ts         Menú del laboratorio de pruebas
    UIScene.ts
```

### 11.2 Fases
| Fase | Contenido | Estado |
| --- | --- | --- |
| 1 | GDD + README | Hecho |
| 2 | LevelDefinition, LevelBuilder, checkpoints/balizas, salida | Hecho |
| 3 | Señales, resultados, guardado | Hecho |
| 4 | Barredor, Dron Vigía, pisotón | Hecho |
| 5 | Contenido Distrito 1, HUD, menú, selección, pulido | Hecho |
| 6 | Tutorial fijo de 1-1, leyendas contextuales y gamepad | Hecho |
| 7 | Rediseño documental a anillos, ascensores, Respeto, potenciadores temporales y grupo rebelde | Hecho (solo documentación) |
| 8 | Refactor de bloques independientes: contexto, fábricas, registros, HUD e input desacoplados | Hecho |
| 9 | Acceso Sección 1 por mapa de anillos y hall/panel de 12 paradas | Hecho |

### 11.3 Trabajo futuro
- Completar la Sección 1 con los tramos B y C (niveles 1-5 → 1-12), presentación
  de cabinas de ascensor y puerta de sección por reconstrucción.
- Secciones 2–5 y jefe EL VIGÍA.
- Hall caminable de campaña y gating narrativo de LATÓN, LLAVE y NUEVE.
- Potenciadores temporales por nivel y niveles que aprovechen el Impulso aéreo.
- Torreta, minas, láseres de rejilla, viento y plataformas móviles.
- Modo Carrera libre con reto diario por semilla.
- Accesibilidad: reducir screen-shake, peligros con patrón además de color.
- Récords online o medallas cosméticas y de Respeto.

---

## 12. Criterios de aceptación del vertical slice

1. Se completan 1-1 → 1-4 y se desbloquea el siguiente nivel/contenido.
2. Caer respawnea en la baliza de memoria; dos golpes respawnean; la baliza
   recarga las señales.
3. El pisotón destruye al Barredor y da rebote.
4. El láser del Vigía tiene telegraph y se puede esquivar.
5. Los resultados calculan rango y se conservan al recargar la página.
6. La pausa y el silencio funcionan con teclado y táctil.
7. El GDD distingue sin contradicción lo implementado en el slice de la
   campaña completa (60 niveles, ascensores entre tramos/secciones,
   potenciadores temporales, halls y dos personajes futuros).
8. Los elementos de nivel se crean mediante el contexto, fábricas y registros
   correspondientes; no quedan condicionales por ID de nivel ni `instanceof`
   de enemigos en escenas/sistemas.
9. `npm run build` compila sin errores.
