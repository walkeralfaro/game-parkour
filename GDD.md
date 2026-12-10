# Neon Parkour — Signal Run
## Game Design Document (GDD) v1.0

> Documento de diseño del vertical slice del Distrito 1. Describe el objetivo,
> la estructura de niveles, los enemigos y las reglas de diseño. Las decisiones
> marcadas como **cerradas** están implementadas en el prototipo.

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

**Pitch:** eres una runner clandestina en una megaciudad vertical. Debes cruzar
los distritos y entregar el **Núcleo de Señal** en la Torre Spire antes de que el
sistema de seguridad, **EL VIGÍA**, te alcance.

**Fantasía:** movimiento fluido, riesgo calculado y reintentos instantáneos.
El jugador debe sentir que cada muerte fue culpa suya y que el siguiente intento
saldrá mejor.

---

## 2. Pilares de diseño

1. **El movimiento es el juego.** Correr, saltar, doble salto y wall-jump deben
   ser divertidos sin enemigos ni objetivos.
2. **Riesgo/recompensa.** La ruta alta y difícil da núcleos y fragmentos; la baja
   es segura pero deja progreso incompleto.
3. **Reintento instantáneo.** Checkpoints frecuentes, respawn en menos de 1 s y
   música que no se corta en cada caída.
4. **Lectura clara.** Cada peligro tiene telegraph, color y sonido propios; nada
   mata sin avisar.
5. **Arcade, no castigo.** Completar siempre es posible; el rango S es para quien
   domina la ruta.

---

## 3. Objetivo y bucle de juego

### 3.1 Objetivo macro
Completar los cuatro niveles del Distrito 1 y desbloquear el **Impulso aéreo**
para los siguientes distritos.

### 3.2 Bucle por nivel
1. Entrar al nivel desde el menú o la selección de nivel.
2. Atravesar los *beats* de plataformas y enemigos.
3. Recoger fragmentos y, si te atreves, los 3 núcleos.
4. Mantener la **cadena** para subir la puntuación.
5. Activar checkpoints para guardar el progreso del intento.
6. Alcanzar la **baliza** de salida.
7. Ver resultados, rango y récord; desbloquear el siguiente nivel.

### 3.3 Condiciones de fracaso
- **Caída al vacío o púas:** respawn inmediato en el último checkpoint.
- **Golpe de enemigo:** se pierde 1 de 2 señales, knockback, 1 s de
  invulnerabilidad y se rompe la cadena.
- **0 señales:** respawn en el checkpoint con las señales recargadas.
- **Nivel de huida:** sin checkpoints; morir reinicia el nivel.

Las muertes cuentan para el rango, pero nunca bloquean el avance.

---

## 4. Controles

| Acción | Teclado | Táctil | Gamepad |
| --- | --- | --- | --- |
| Moverse | `A` / `D` o flechas | Botones `←` `→` | D-pad o stick izquierdo |
| Saltar | `Espacio`, `W` o `↑` | Botón de salto | `A` |
| Doble salto | Saltar otra vez en el aire (runner) | Igual | `A` otra vez en el aire |
| Jetpack (astronauta) | Mantener salto en el aire | Mantener botón de salto | Mantener `A` |
| Wall slide / wall jump | Pegarse a una pared y saltar | Igual | Igual |
| Impulso aéreo | `Shift` (desbloqueable) | Botón de impulso | `X` (desbloqueable) |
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
- Un golpe de enemigo resta 1 señal; con 0 se respawnea en el checkpoint.
- El checkpoint recarga ambas señales.
- 1 s de invulnerabilidad con parpadeo tras recibir daño.
- Caídas y púas ignoran las señales: respawn directo.

### 5.2 Cadena (flow)
- Multiplicador x1–x8.
- Sube al saltar, hacer wall-jump, pisotear o recoger un Orbe/fragmento.
- Se mantiene mientras haya acciones dentro de una ventana de 1,5 s.
- Se rompe al recibir daño o tras 2 s sin acciones.
- No es obligatoria; alimenta la puntuación y la música.

### 5.3 Checkpoints
- Plataformas seguras con una bandera.
- Se activan al tocarlas y guardan la posición de respawn del intento.
- Recargan señales y cambian de color.
- Frecuencia objetivo: cada 2–3 beats (20–30 s).

### 5.4 Fragmentos y núcleos
- **Fragmentos (orbes):** moneda principal, marcan la ruta. Hay un total por
  nivel; el porcentaje afecta al rango.
- **Núcleos:** 3 por nivel (excepto la huida), colocados en rutas altas o
  difíciles. Son el objetivo opcional de maestría.
- **Animación:** fragmentos y núcleos pulsan suavemente (escala) y al recogerse se
  capturan con un tween breve y un anillo expansivo (cian el fragmento, púrpura el
  núcleo) más el destello de partículas. Sin shaders; la recogida se cuenta una sola
  vez y al instante, aunque la animación siga unos píxeles más.
- **Espaciado mínimo en 1-1:** 48 px entre fragmentos, 72 px entre fragmento y
  núcleo y 160 px entre núcleos, medidos centro a centro.
- **Plataformas de 1-1:** al menos 32 px de borde a borde, incluida la pared del
  salto de pared; así cada salto se lee y se ejecuta con espacio.

### 5.5 Puntuación y rangos

| Rango | Requisitos |
| --- | --- |
| S | 3 núcleos + ≥90 % fragmentos + tiempo bajo par + ≤1 muerte |
| A | 3 núcleos + ≥70 % fragmentos |
| B | Completar con ≥50 % fragmentos o al menos 1 núcleo |
| C | Completar |

Se guardan el mejor rango, el mejor tiempo, los fragmentos y los núcleos de cada
nivel en `localStorage`.

### 5.6 Habilidad desbloqueable: Impulso aéreo
- Dash horizontal corto (≈90 px en 0,15 s).
- 1 uso por tiempo en el aire; se recarga al tocar suelo o pared.
- Se desbloquea al completar el Distrito 1.
- No se usa en el vertical slice; los niveles del Distrito 1 están diseñados
  para ser completables sin él.

### 5.7 Personajes jugables
- **Runner** (por defecto): exo-bot corredor — cúpula con visor, núcleo en el pecho,
  estabilizadores con pinza y piernas con cuchillas de velocidad, no una figura
  humana. Doble salto al volver a pulsar salto en el aire.
- **Astronauta:** sin doble salto. Si mantiene el salto en el aire unos 140 ms, se
  enciende el jetpack: empuje hacia arriba, chorro de partículas y animación propia.
  Consume combustible (barra en el HUD) y se recarga al tocar suelo o pared.
- Ambos comparten salto simple, coyote time, buffer, wall-jump e impulso aéreo si
  está desbloqueado, y tienen animación propia de idle, correr, saltar y pared.
- La selección se cambia en el menú (botón PERSONAJE o tecla `C`) y se conserva en
  el guardado.

### 5.8 Laboratorio de pruebas (solo desarrollo)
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

## 6. Mundo y distritos

| # | Distrito | Tema | Mecánica dominante |
| --- | --- | --- | --- |
| 1 | **Distrito Neón** | Azoteas, lluvia, carteles | Gaps, escaleras, drones |
| 2 | **Azoteas Rotas** | Antenas, viento | Pilares, torretas, barredores |
| 3 | **Mercado Subterráneo** | Neones cálidos, toldos | Plataformas móviles, persecución |
| 4 | **Fábrica de Datos** | Verde industrial, pistones | Láseres, minas, cintas |
| 5 | **Torre Spire** | Blanco/rojo minimalista | Ascenso vertical y jefe final |

### 6.1 Vertical slice implementado: Distrito 1

| Nivel | Nombre | Foco | Enemigos | Checkpoints | Núcleos | Par |
| --- | --- | --- | --- | --- | --- | --- |
| 1-1 | Primer Salto | Tutorial fijo: movimiento, salto, doble salto, salto de pared, fragmentos, núcleos y baliza | — | 3 | 3 | 75 s |
| 1-2 | Entre Tejados | Pilares, puentes y pisotón | Barredor + Vigía | 3 | 3 | 75 s |
| 1-3 | La Grieta | Pozo de wall-jump y timing | Vigía ×2 | 3 | 3 | 90 s |
| 1-4 | Huida | Persecución sin descanso | Vigía perseguidor | 0 | 0 | 60 s |

Cada nivel se compone de **beats**:
- `traversal`: tramo seguro para respirar.
- `teach`: introduce un peligro sin castigar.
- `test`: combina lo aprendido.
- `choice`: ruta alta con núcleo vs. ruta baja segura.
- `checkpoint`: plataforma segura.
- `finale`: baliza, persecución o jefe.

El relleno entre beats se genera con semilla fija, así el nivel es estable y
aprendible. La **Carrera libre** también genera con semilla fija.

**Excepción: 1-1 es un tutorial fijo.** No usa beats ni relleno procedural: su
trazado está definido a mano en `district1.ts` y muestra leyendas contextuales
flotantes sobre cada obstáculo, sin caja y con transparencia. Enseña movimiento,
fragmentos, salto, checkpoint, doble salto, núcleos y salto de pared en una ruta
opcional con caída segura. La escalera de plataformas deja huecos de 32 px y la
plataforma del salto de pared queda a 32 px de la pared. El resto de niveles de
campaña mantiene la estructura híbrida de beats más relleno con semilla; 1-3
sigue siendo el examen de wall-jump bajo presión.

---

## 7. Enemigos y peligros

Todos los enemigos se resuelven con movimiento; no hay botón de ataque.

| Enemigo | Distrito | Comportamiento | Telegraph | Contra |
| --- | --- | --- | --- | --- |
| **Barredor** | 2 (y 1-2) | Patrulla una plataforma de suelo | Ojo rojo + zumbido | Pisotón: rebote y destrucción |
| **Dron Vigía** | 1 | Láser horizontal | Carga de 0,8 s + línea tenue | Saltar, doble salto o wall-jump |
| **Torreta de Pared** | 2 | Ráfaga de 3 disparos | Brillo en la boca | Ritmo de wall-jump o terminal |
| **Dron Perseguidor** | 3 (y 1-4) | Avanza sin parar detrás del jugador | Sirena y aura roja | No detenerse |
| **Mina Zumbador** | 3–4 | Flota y acelera su pitido | Pitido creciente | Baitear y esquivar |
| **EL VIGÍA** | 5 | 3 fases con láseres y núcleos | Núcleo expuesto | Esquivar y pisar núcleos |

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
5. **Checkpoint cada 2–3 beats** (20–30 s).
6. **Cámara con look-ahead** según la velocidad.
7. **Dificultad por knobs:** ancho de hueco, densidad de enemigos, ventana de
   timing, longitud del pozo de pared.

### 8.3 Curva de dificultad
- 1-1: tutorial fijo, sin enemigos; enseña movimiento, fragmentos, salto,
  checkpoint, doble salto, núcleos y salto de pared en una ruta opcional.
- 1-2: primer pisotón y primer láser; un peligro a la vez.
- 1-3: pared + láser; combinar timing con altura. Es el examen del wall-jump.
- 1-4: presión constante; sin checkpoints.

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

- Todo el pixel art se genera por código.
- Jugador naranja para máxima legibilidad. El runner es un exo-bot corredor
  (cúpula-visera, núcleo cian, cuchillas en las piernas), no una figura humana.
- Enemigos en magenta/rojo; colectibles en ámbar/cian.
- Idle del jugador con respiración sutil: la bufanda acompaña con retraso y parpadea
  de vez en cuando; no flota ni despega del suelo.
- Parallax de ciudad en dos capas, luna, estrellas y ventanas iluminadas. El fondo es
  un sistema independiente definido por escenario (cada nivel declara su
  `backgroundId`): las estrellas destellan en contrafase, la luna tiene halo, las
  antenas parpadean y cae lluvia fina sobre el Distrito 1, también en menú,
  selección y resultados.

### 9.2 Audio
- Música chiptune procedural (Web Audio) con progresión Am–F–C–G.
- SFX sintetizados: salto, doble salto, pared, aterrizaje, orbe, núcleo, daño,
  pisotón, checkpoint, láser, baliza y muerte.
- La música se detiene en la muerte y vuelve al reiniciar.
- Silencio persistente (`M` / botón del HUD).

---

## 10. UI/UX y guardado

### 10.1 HUD
- **Campaña:** nivel y nombre, señales, fragmentos, núcleos, tiempo, progreso,
  cadena y botón de pausa.
- **Carrera libre:** distancia, orbes, récord y silencio.
- **Leyendas contextuales:** en 1-1, cada tramo muestra una leyenda flotante
  anclada al objeto que explica: icono del control activo, título y una línea
  breve. No usa caja ni panel fijo; se integra en el nivel con transparencia y
  cubre movimiento, fragmentos, salto, checkpoint, doble salto, núcleos, salto de
  pared y baliza. El icono cambia entre teclado, táctil y gamepad según el último
  dispositivo usado.
- Controles táctiles solo en dispositivos táctiles o con `?touch=1`.

### 10.2 Pantallas
- Menú principal: Jugar, Selección de nivel, Carrera libre.
- Selección de nivel: cuatro niveles, rango/tiempo o candado.
- Pausa: continuar, reiniciar, salir.
- Resultados: rango, tiempo, fragmentos, núcleos, muertes, cadena máxima y
  botones Siguiente / Reintentar / Menú.

### 10.3 Guardado (`localStorage`)
Clave `neon-parkour-save`:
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
Se migra el récord antiguo (`neon-parkour-record`) automáticamente.

---

## 11. Plan técnico

### 11.1 Estructura
```
src/
  game/
    audio.ts                 Música y SFX procedurales
    textures.ts              Pixel art procedural
    save.ts                  Persistencia y migración
    hints.ts                 Textos e iconos de las leyendas contextuales
    levels/
      types.ts               Tipos de nivel, beats y layouts fijos
      district1.ts           Definición de los 4 niveles
      index.ts               Registro y orden de campaña
  objects/
    players/
      Player.ts              Runner: movimiento parkour y sus animaciones
      AstronautPlayer.ts     Astronauta: jetpack y sus animaciones
    collectibles/
      Collectible.ts         Base con pulso y captura
      Orb.ts                 Fragmento
      Core.ts                Núcleo/reliquia
    enemies/
      Enemy.ts               Base
      Sweeper.ts             Barredor
      SentryDrone.ts         Dron Vigía / Perseguidor
  systems/
    LevelBuilder.ts          Construye niveles de campaña
    LevelGenerator.ts        Generación infinita (Carrera libre)
  scenes/
    BootScene.ts
    MenuScene.ts
    LevelSelectScene.ts
    GameScene.ts
    TestMenuScene.ts         Menú del laboratorio de pruebas
    UIScene.ts
```

### 11.2 Fases
| Fase | Contenido | Estado |
| --- | --- | --- |
| 1 | GDD + README | Hecho |
| 2 | LevelDefinition, LevelBuilder, checkpoints, baliza | Hecho |
| 3 | Señales, resultados, guardado | Hecho |
| 4 | Barredor, Dron Vigía, pisotón | Hecho |
| 5 | Contenido Distrito 1, HUD, menú, selección, pulido | Hecho |
| 6 | Tutorial fijo de 1-1, leyendas contextuales y gamepad | Hecho |

### 11.3 Trabajo futuro
- Distritos 2–5 y jefe EL VIGÍA.
- Niveles que exijan el impulso aéreo desbloqueado.
- Torreta, minas, láseres, viento y plataformas móviles.
- Modo Carrera libre con reto diario por semilla.
- Accesibilidad: reducir screen-shake, peligros con patrón además de color.
- Récords online o medallas cosméticas.

---

## 12. Criterios de aceptación del vertical slice

1. Se completan 1-1 → 1-4 y se desbloquea el siguiente nivel.
2. Caer respawnea en el checkpoint; dos golpes respawnean; el checkpoint recarga
   las señales.
3. El pisotón destruye al Barredor y da rebote.
4. El láser del Vigía tiene telegraph y se puede esquivar.
5. Los resultados calculan rango y se conservan al recargar la página.
6. La pausa y el silencio funcionan con teclado y táctil.
7. `npm run build` compila sin errores.
