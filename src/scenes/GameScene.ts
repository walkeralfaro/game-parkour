import Phaser from 'phaser'
import { audio } from '../game/audio'
import { DEFAULT_BACKGROUND_ID, getBackgroundDefinition } from '../game/backgrounds'
import { GAME_HEIGHT, GAME_WIDTH } from '../game/config'
import { getContinueLevelId, getLevel, getNextLevelId } from '../game/levels'
import type { HintId, LevelDefinition } from '../game/levels/types'
import { getEndlessRecord, getSelectedCharacterId, hasAirDash, recordLevelResult, saveAirDashUnlocked, setEndlessRecord } from '../game/save'
import type { LevelResult, Rank } from '../game/save'
import { DEFAULT_GRAVITY_Y, MAX_GRAVITY_Y, MIN_GRAVITY_Y } from '../game/gravity'
import type { HudController, HudView } from '../game/hud'
import { FX_EVENT } from '../game/fxEvents'
import { findActiveHint } from '../game/hints'
import { testSettings } from '../game/testSettings'
import type { DisplayZoom } from '../game/testSettings'
import type { Enemy } from '../objects/enemies/Enemy'
import type { Core } from '../objects/collectibles/Core'
import type { Orb } from '../objects/collectibles/Orb'
import { ExitGate, EXIT_GATE_REACHED } from '../objects/level/ExitGate'
import { MemoryBeacon, MEMORY_BEACON_ACTIVATED } from '../objects/level/MemoryBeacon'
import { createEnemy } from '../objects/enemies/enemyFactory'
import { Player } from '../objects/players/Player'
import { createCharacter } from '../objects/players/characterRegistry'
import { GROUND_Y, LevelBuilder } from '../systems/LevelBuilder'
import type { BuiltLevel } from '../systems/LevelBuilder'
import { LevelGenerator } from '../systems/LevelGenerator'
import { InputProvider } from '../systems/InputProvider'
import { ParallaxBackground } from '../systems/ParallaxBackground'

const START_X = 60

interface HudData {
  mode: 'campaign' | 'endless'
  levelId: string
  levelName: string
  districtName: string
  distance: number
  orbs: number
  orbTotal: number
  cores: number
  coreTotal: number
  signals: number
  maxSignals: number
  chain: number
  timeMs: number
  state: 'playing' | 'dead' | 'complete'
  muted: boolean
  paused: boolean
  record: number
  hint: HintId | null
  hintX: number
  hintY: number
  specialMeter: number | null
  testMode: boolean
}

export interface GameSceneData {
  mode?: 'campaign' | 'endless' | 'test'
  levelId?: string
}

export class GameScene extends Phaser.Scene implements HudController {
  player!: Player
  hud!: HudData
  levelData: GameSceneData = { mode: 'campaign' }

  private mode: 'campaign' | 'endless' | 'test' = 'campaign'
  private definition: LevelDefinition | null = null
  private built: BuiltLevel | null = null
  private generator: LevelGenerator | null = null
  private enemies: Phaser.GameObjects.Group | null = null
  private respawnPoint = { x: START_X, y: GROUND_Y - 10 }

  private inputProvider!: InputProvider
  private background!: ParallaxBackground
  private dust!: Phaser.GameObjects.Particles.ParticleEmitter
  private burst!: Phaser.GameObjects.Particles.ParticleEmitter
  private jet!: Phaser.GameObjects.Particles.ParticleEmitter
  private overlay!: Phaser.GameObjects.Container
  private overlayDistance!: Phaser.GameObjects.Text
  private overlayRecord!: Phaser.GameObjects.Text

  private record = 0
  private deaths = 0
  private elapsedMs = 0
  private chainExpiresAt = 0
  private maxChain = 1
  private maxX = START_X
  private dead = false
  private paused = false
  private testMenuOpen = false
  private testSnapshot: { gravityY: number; displayZoom: DisplayZoom } | null = null
  private completed = false
  private respawning = false
  private canRestartAt = 0
  private restartQueued = false

  constructor() {
    super('GameScene')
  }

  init(data?: GameSceneData): void {
    const mode =
      data?.mode === 'endless' ? 'endless' : data?.mode === 'test' ? 'test' : 'campaign'
    this.mode = mode
    this.levelData =
      mode === 'campaign'
        ? { mode: 'campaign', levelId: data?.levelId ?? getContinueLevelId() }
        : { mode }
  }

  create(): void {
    audio.init(this)

    this.dead = false
    this.paused = false
    this.testMenuOpen = false
    this.completed = false
    this.respawning = false
    this.restartQueued = false
    this.maxX = START_X
    this.deaths = 0
    this.elapsedMs = 0
    this.chainExpiresAt = 0
    this.maxChain = 1
    this.definition = null
    this.built = null
    this.generator = null
    this.enemies = null

    this.physics.world.gravity.y =
      this.mode === 'test' ? testSettings.gravityY : DEFAULT_GRAVITY_Y

    this.createParticles()
    this.createInput()
    this.createOverlay()
    this.registerFx()

    if (this.mode === 'endless') {
      this.createEndless()
    } else if (this.mode === 'test') {
      this.createTest()
    } else {
      this.createCampaign()
    }

    this.createBackground()

    const camera = this.cameras.main
    camera.startFollow(this.player, true, 0.16, 0.14)
    camera.setDeadzone(28, 42)
    camera.fadeIn(250, 5, 7, 13)

    if (!this.scene.isActive('UIScene')) {
      this.scene.launch('UIScene')
    }
    this.scene.bringToTop('UIScene')

    audio.startMusic()

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.off('pointerdown', this.handlePointerDown)
      audio.stopMusic()
    })
  }

  update(time: number, delta: number): void {
    this.updateBackground(delta)

    if (
      this.mode === 'test' &&
      (this.inputProvider.wasTestPressed() ||
        (this.testMenuOpen && this.inputProvider.wasEscapePressed()))
    ) {
      this.toggleTestMenu()
      return
    }

    if (this.testMenuOpen) return

    if (this.inputProvider.wasMutePressed()) {
      this.toggleMute()
    }
    const pausePressed = this.inputProvider.wasPausePressed()
    const startPressed = this.inputProvider.wasStartPressed()
    if (pausePressed || startPressed) {
      this.togglePause()
    }

    if (this.paused) return

    if (this.mode === 'endless' || this.mode === 'test') {
      this.updateEndless(time, delta)
    } else {
      this.updateCampaign(time, delta)
    }
  }

  // --- Modos ---------------------------------------------------------------

  getHudView(): HudView {
    return this.hud
  }

  getGameCamera(): Phaser.Cameras.Scene2D.Camera {
    return this.cameras.main
  }

  private createPlayer(x: number, y: number): Player {
    const characterId =
      this.mode === 'test' ? testSettings.characterId : getSelectedCharacterId()
    const player = createCharacter(characterId, this, x, y)
    player.setAirDashUnlocked(hasAirDash())
    return player
  }

  private createCampaign(): void {
    const levelId = this.levelData.levelId ?? getContinueLevelId()
    this.definition = getLevel(levelId)

    const built = new LevelBuilder(this, this.definition).build()
    this.built = built
    this.respawnPoint = { x: built.start.x, y: built.start.y }

    this.player = this.createPlayer(built.start.x, built.start.y)

    this.hud = {
      mode: 'campaign',
      levelId: this.definition.id,
      levelName: this.definition.name,
      districtName: this.definition.districtName,
      distance: 0,
      orbs: 0,
      orbTotal: built.orbTotal,
      cores: 0,
      coreTotal: built.coreTotal,
      signals: 2,
      maxSignals: 2,
      chain: 1,
      timeMs: 0,
      state: 'playing',
      muted: audio.isMuted,
      paused: false,
      record: 0,
      hint: null,
      hintX: 0,
      hintY: 0,
      specialMeter: this.player.getSpecialMeter(),
      testMode: false,
    }

    this.events.off(MEMORY_BEACON_ACTIVATED, this.onMemoryBeaconActivated)
    this.events.on(MEMORY_BEACON_ACTIVATED, this.onMemoryBeaconActivated)
    this.events.off(EXIT_GATE_REACHED, this.onExitGateReached)
    this.events.on(EXIT_GATE_REACHED, this.onExitGateReached)

    this.enemies = this.add.group()
    this.spawnEnemies(built)

    this.physics.add.collider(this.player, built.platforms)
    this.physics.add.overlap(this.player, built.orbs, this.collectOrb, undefined, this)
    this.physics.add.overlap(this.player, built.cores, this.collectCore, undefined, this)
    this.physics.add.overlap(this.player, built.checkpoints, this.touchCheckpoint, undefined, this)
    this.physics.add.overlap(this.player, built.goal, this.reachGoal, undefined, this)
    this.physics.add.overlap(this.player, this.enemies, this.onEnemyContact, undefined, this)
  }

  private createEndless(): void {
    const generator = new LevelGenerator(this, {
      collectibles: 'orbs',
      enemies: 'none',
    })
    generator.generateInitial(START_X)
    this.generator = generator

    this.player = this.createPlayer(START_X, 176)

    this.record = getEndlessRecord()
    this.hud = {
      mode: 'endless',
      levelId: 'free',
      levelName: 'Carrera libre',
      districtName: 'Distrito Neón',
      distance: 0,
      orbs: 0,
      orbTotal: 0,
      cores: 0,
      coreTotal: 0,
      signals: 2,
      maxSignals: 2,
      chain: 1,
      timeMs: 0,
      state: 'playing',
      muted: audio.isMuted,
      paused: false,
      record: this.record,
      hint: null,
      hintX: 0,
      hintY: 0,
      specialMeter: this.player.getSpecialMeter(),
      testMode: false,
    }

    this.physics.add.collider(this.player, generator.platforms)
    this.physics.add.overlap(this.player, generator.orbGroup, this.collectOrb, undefined, this)
  }

  private createTest(): void {
    const generator = new LevelGenerator(this, {
      seed: testSettings.seed,
      collectibles: testSettings.collectibles,
      enemies: testSettings.enemies,
      chunkTypes: [...testSettings.chunkTypes],
    })
    generator.generateInitial(START_X)
    this.generator = generator
    this.enemies = generator.enemyGroup

    this.player = this.createPlayer(START_X, 176)

    this.record = getEndlessRecord()
    this.hud = {
      mode: 'endless',
      levelId: 'test',
      levelName: 'LAB TEST',
      districtName: 'Distrito Neón',
      distance: 0,
      orbs: 0,
      orbTotal: 0,
      cores: 0,
      coreTotal: 0,
      signals: 2,
      maxSignals: 2,
      chain: 1,
      timeMs: 0,
      state: 'playing',
      muted: audio.isMuted,
      paused: false,
      record: this.record,
      hint: null,
      hintX: 0,
      hintY: 0,
      specialMeter: this.player.getSpecialMeter(),
      testMode: true,
    }

    this.physics.add.collider(this.player, generator.platforms)
    this.physics.add.overlap(this.player, generator.orbGroup, this.collectOrb, undefined, this)
    this.physics.add.overlap(this.player, generator.coreGroup, this.collectCore, undefined, this)
    this.physics.add.overlap(this.player, generator.enemyGroup, this.onEnemyContact, undefined, this)
  }

  private spawnEnemies(built: BuiltLevel): void {
    if (!this.enemies) return

    for (const spawn of built.enemySpawns) {
      const enemy = createEnemy(this, spawn)
      if (enemy.requiresPlatformCollider()) {
        this.physics.add.collider(enemy, built.platforms)
      }
      this.enemies.add(enemy)
    }
  }

  private updateEndless(time: number, delta: number): void {
    if (this.dead) {
      const pressedRestart = this.inputProvider.wasRestartPressed()
      if (time > this.canRestartAt && (this.restartQueued || pressedRestart)) {
        this.restartQueued = false
        this.scene.restart(this.levelData)
      }
      return
    }

    const input = this.inputProvider.getInput()
    this.player.update(time, delta, input)
    this.hud.specialMeter = this.player.getSpecialMeter()

    if (
      this.mode === 'test' &&
      (this.player.body.blocked.down || this.player.body.touching.down)
    ) {
      this.respawnPoint = { x: this.player.x, y: this.player.y }
    }

    if (!this.generator) return
    this.generator.ensureAhead(this.player.x)
    this.generator.cleanup(this.cameras.main.scrollX)

    if (this.enemies) {
      for (const child of this.enemies.getChildren()) {
        const enemy = child as Enemy
        if (enemy.active) enemy.updateEnemy(time, delta, this.player)
      }
      this.checkLaserHits(time)
    }

    this.maxX = Math.max(this.maxX, this.player.x)
    this.hud.distance = Math.max(0, Math.floor((this.maxX - START_X) / 16))
    this.hud.timeMs += delta

    if (this.player.y > GAME_HEIGHT + 80) {
      this.dieEndless()
    }
  }

  private updateCampaign(time: number, delta: number): void {
    if (this.completed || this.respawning) return

    this.elapsedMs += delta
    this.hud.timeMs = this.elapsedMs

    if (this.hud.chain > 1 && this.elapsedMs > this.chainExpiresAt) {
      this.hud.chain = 1
    }

    const input = this.inputProvider.getInput()
    this.player.update(time, delta, input)
    this.hud.specialMeter = this.player.getSpecialMeter()
    this.updateHint()

    if (this.enemies) {
      for (const child of this.enemies.getChildren()) {
        const enemy = child as Enemy
        if (enemy.active) enemy.updateEnemy(time, delta, this.player)
      }
      this.checkLaserHits(time)
    }

    if (this.player.y > GAME_HEIGHT + 80) {
      this.respawn(true)
    }
  }

  private updateHint(): void {
    if (this.mode !== 'campaign' || !this.built) {
      this.clearHint()
      return
    }

    const active = findActiveHint(this.built.hints, this.player.x)

    this.hud.hint = active ? active.id : null
    this.hud.hintX = active ? active.anchorX : 0
    this.hud.hintY = active ? active.anchorY : 0
  }

  private clearHint(): void {
    this.hud.hint = null
    this.hud.hintX = 0
    this.hud.hintY = 0
  }

  // --- Entrada -------------------------------------------------------------

  setTouchLeft(value: boolean): void {
    this.inputProvider.setTouchLeft(value)
  }

  setTouchRight(value: boolean): void {
    this.inputProvider.setTouchRight(value)
  }

  pressTouchJump(): void {
    this.inputProvider.pressTouchJump()
  }

  releaseTouchJump(): void {
    this.inputProvider.releaseTouchJump()
  }

  toggleMute(): void {
    const muted = audio.toggleMute()
    this.hud.muted = muted
    if (muted) {
      audio.stopMusic()
    } else if (!this.dead && !this.paused) {
      audio.startMusic()
    }
  }

  togglePause(): void {
    if (this.testMenuOpen || this.dead || this.completed || this.respawning) return

    this.paused = !this.paused
    this.hud.paused = this.paused

    if (this.paused) {
      this.clearHint()
      this.physics.pause()
      audio.stopMusic()
    } else {
      this.physics.resume()
      audio.resume()
      audio.startMusic()
    }
  }

  toggleTestMenu(): void {
    if (this.mode !== 'test' || this.completed) return

    if (this.testMenuOpen) {
      this.scene.stop('TestMenuScene')
      this.testMenuOpen = false
      if (this.testSnapshot) {
        testSettings.gravityY = this.testSnapshot.gravityY
        this.physics.world.gravity.y = this.testSnapshot.gravityY
        testSettings.displayZoom = this.testSnapshot.displayZoom
        this.applyDisplayZoom(this.testSnapshot.displayZoom)
        this.testSnapshot = null
      }
      this.physics.resume()
      if (!this.scene.isActive('UIScene')) {
        this.scene.launch('UIScene')
      }
      audio.resume()
      return
    }

    this.testSnapshot = {
      gravityY: testSettings.gravityY,
      displayZoom: testSettings.displayZoom,
    }
    this.testMenuOpen = true
    this.physics.pause()
    this.scene.stop('UIScene')
    if (!this.scene.isActive('TestMenuScene')) {
      this.scene.launch('TestMenuScene')
    }
    audio.resume()
    audio.select()
  }

  applyDisplayZoom(zoom: DisplayZoom): void {
    if (zoom === 'auto') {
      this.scale.scaleMode = Phaser.Scale.FIT
      this.scale.setZoom(1)
    } else {
      this.scale.scaleMode = Phaser.Scale.NONE
      const maxZoom = Math.max(1, this.scale.getMaxZoom())
      this.scale.setZoom(Math.min(zoom, maxZoom))
    }
    this.scale.refresh()
  }

  setTestGravity(value: number): void {
    const clamped = Phaser.Math.Clamp(value, MIN_GRAVITY_Y, MAX_GRAVITY_Y)
    testSettings.gravityY = clamped
    this.physics.world.gravity.y = clamped
  }

  applyTestSettings(): void {
    if (this.mode !== 'test') return
    this.testSnapshot = null
    this.scene.stop('TestMenuScene')
    this.testMenuOpen = false
    this.scene.restart(this.levelData)
  }

  restartLevel(): void {
    if (this.testMenuOpen) {
      this.scene.stop('TestMenuScene')
      this.testMenuOpen = false
    }
    if (this.paused) {
      this.paused = false
      this.hud.paused = false
      this.physics.resume()
    }
    this.scene.restart(this.levelData)
  }

  exitToMenu(): void {
    audio.stopMusic()
    this.scene.stop('TestMenuScene')
    this.scene.stop('UIScene')
    this.scene.start('MenuScene')
  }

  // --- Recolectables y objetivos ------------------------------------------

  private collectOrb: Phaser.Types.Physics.Arcade.ArcadePhysicsCallback = (
    _player,
    orbObject,
  ) => {
    const orb = orbObject as unknown as Orb
    if (!orb.active || orb.collected) return

    this.burst.explode(8, orb.x, orb.y)
    audio.orb(this.hud.orbs)
    this.hud.orbs += 1
    orb.collect()

    if (this.mode === 'campaign') this.bumpChain()
  }

  private collectCore: Phaser.Types.Physics.Arcade.ArcadePhysicsCallback = (
    _player,
    coreObject,
  ) => {
    const core = coreObject as unknown as Core
    if (!core.active || core.collected) return

    this.burst.explode(16, core.x, core.y)
    audio.core()
    this.hud.cores += 1
    core.collect()
    this.bumpChain()
  }

  private touchCheckpoint: Phaser.Types.Physics.Arcade.ArcadePhysicsCallback = (
    _player,
    checkpointObject,
  ) => {
    const beacon = checkpointObject as unknown as MemoryBeacon
    if (!beacon.active) return
    beacon.activate()
  }

  private onMemoryBeaconActivated = (beacon: MemoryBeacon): void => {
    this.respawnPoint = beacon.getRespawnPoint()
    this.hud.signals = this.hud.maxSignals
    this.playMemoryUploadEffect(beacon)
    audio.checkpoint()
    this.bumpChain()
  }

  private makeLightningBeam(x: number, topY: number, bottomY: number): Phaser.GameObjects.Graphics {
    const beam = this.add.graphics().setDepth(24)
    const offsets = [-9, 5, -7, 4, -3, 0]
    const segments = 8
    const points: Array<{ x: number; y: number }> = []

    for (let step = 0; step <= segments; step += 1) {
      const y = topY + ((bottomY - topY) * step) / segments
      const offset = step === 0 || step === segments ? 0 : offsets[step % offsets.length] ?? 0
      points.push({ x: x + offset, y })
    }

    beam.lineStyle(4, 0x7df9ff, 0.35)
    beam.beginPath()
    points.forEach((point, index) => {
      if (index === 0) beam.moveTo(point.x, point.y)
      else beam.lineTo(point.x, point.y)
    })
    beam.strokePath()

    beam.lineStyle(2, 0x7df9ff, 0.85)
    beam.beginPath()
    points.forEach((point, index) => {
      if (index === 0) beam.moveTo(point.x, point.y)
      else beam.lineTo(point.x, point.y)
    })
    beam.strokePath()

    beam.lineStyle(1, 0xeafeff, 0.95)
    beam.beginPath()
    points.forEach((point, index) => {
      if (index === 0) beam.moveTo(point.x, point.y)
      else beam.lineTo(point.x, point.y)
    })
    beam.strokePath()

    return beam
  }

  private playMemoryUploadEffect(beacon: MemoryBeacon): void {
    this.burst.explode(14, beacon.x, beacon.y - 8)
    this.burst.explode(8, this.player.x, this.player.y)

    const beam = this.makeLightningBeam(beacon.x, beacon.y - 150, beacon.y - 4)
    this.tweens.add({
      targets: beam,
      alpha: 0,
      duration: 450,
      ease: 'Cubic.easeOut',
      onComplete: () => beam.destroy(),
    })

    const ghost = this.add
      .image(this.player.x, this.player.y, this.player.texture.key)
      .setDepth(24)
      .setAlpha(0.65)
      .setTint(0x7df9ff)
    this.tweens.add({
      targets: ghost,
      y: ghost.y - 96,
      alpha: 0,
      duration: 450,
      ease: 'Cubic.easeOut',
      onComplete: () => ghost.destroy(),
    })
  }

  private playMemoryDownloadEffect(x: number, y: number): void {
    const beam = this.makeLightningBeam(x, y - 150, y)
    this.tweens.add({
      targets: beam,
      alpha: 0,
      duration: 240,
      ease: 'Cubic.easeOut',
      onComplete: () => beam.destroy(),
    })

    this.burst.explode(12, x, y)
    this.burst.explode(6, x, y - 48)
  }

  private reachGoal: Phaser.Types.Physics.Arcade.ArcadePhysicsCallback = (_player, gateObject) => {
    if (this.completed) return
    const gate = gateObject as unknown as ExitGate
    gate.reach()
  }

  private onExitGateReached = (): void => {
    if (this.completed) return
    this.completeLevel()
  }

  // --- Enemigos y daño -----------------------------------------------------

  private onEnemyContact: Phaser.Types.Physics.Arcade.ArcadePhysicsCallback = (
    _player,
    enemyObject,
  ) => {
    const enemy = enemyObject as unknown as Enemy
    if (!enemy.active || this.completed || this.respawning) return

    if (enemy.isLethalContact()) {
      this.respawn(true)
      return
    }

    if (this.player.isInvulnerable(this.time.now)) return

    if (enemy.isStompContact(this.player)) {
      this.stomp(enemy)
      return
    }

    this.hitPlayer(enemy.x)
  }

  private stomp(enemy: Enemy): void {
    if (!this.enemies) return

    this.burst.explode(16, enemy.x, enemy.y)
    this.enemies.remove(enemy, true, true)
    this.player.body.setVelocityY(-335)
    this.cameras.main.shake(90, 0.004)
    audio.stomp()
    this.bumpChain()
  }

  private hitPlayer(fromX: number): void {
    if (this.player.isInvulnerable(this.time.now) || this.completed || this.respawning) return

    this.hud.signals = Math.max(0, this.hud.signals - 1)
    this.hud.chain = 1
    this.player.knockback(this.player.x < fromX ? -1 : 1)
    this.burst.explode(10, this.player.x, this.player.y)
    audio.damage()
    this.cameras.main.shake(140, 0.006)
    this.cameras.main.flash(90, 255, 70, 70)

    if (this.hud.signals <= 0) {
      this.respawn(false)
    }
  }

  private checkLaserHits(time: number): void {
    if (!this.enemies || this.player.isInvulnerable(time) || this.respawning) return

    const playerBounds = this.player.getBounds()

    for (const child of this.enemies.getChildren()) {
      const enemy = child as Enemy
      const hazardBounds = enemy.getHazardBounds()
      if (!hazardBounds) continue
      if (Phaser.Geom.Intersects.RectangleToRectangle(playerBounds, hazardBounds)) {
        this.hitPlayer(enemy.x)
        return
      }
    }
  }

  private respawn(byFall: boolean): void {
    if (this.respawning || this.completed) return

    this.respawning = true
    this.deaths += 1
    this.hud.state = 'dead'
    this.clearHint()
    this.hud.chain = 1
    this.player.die()

    if (byFall) audio.fall()
    this.cameras.main.shake(160, 0.006)
    this.cameras.main.flash(140, 255, 70, 70)

    if (this.built?.goal.mode === 'chase') {
      this.time.delayedCall(520, () => {
        this.scene.restart(this.levelData)
      })
      return
    }

    this.time.delayedCall(380, () => this.reviveAtCheckpoint())
  }

  private reviveAtCheckpoint(): void {
    this.hud.signals = this.hud.maxSignals
    this.hud.state = 'playing'

    const targetX = this.respawnPoint.x
    const targetY = this.respawnPoint.y
    this.player.revive(targetX, targetY - 72)
    this.player.setAlpha(0.45)
    this.player.setTint(0x7df9ff)
    this.player.body.setAllowGravity(false)
    this.player.body.setVelocity(0, 300)
    this.playMemoryDownloadEffect(targetX, targetY)
    this.cameras.main.centerOn(targetX, targetY)
    this.cameras.main.flash(80, 125, 249, 255)

    this.time.delayedCall(240, () => {
      this.respawning = false
      this.player.body.setAllowGravity(true)
      this.player.body.setVelocity(0, 0)
      this.player.clearTint()
      this.player.setAlpha(1)
      this.burst.explode(8, targetX, targetY + 8)
    })
  }

  private bumpChain(): void {
    if (this.mode !== 'campaign') return

    this.hud.chain = Math.min(8, this.hud.chain + 1)
    this.maxChain = Math.max(this.maxChain, this.hud.chain)
    this.chainExpiresAt = this.elapsedMs + 1500
  }

  // --- Fin de nivel y resultados ------------------------------------------

  private completeLevel(): void {
    if (this.completed || !this.built || !this.definition) return

    this.completed = true
    this.hud.state = 'complete'
    this.clearHint()
    this.physics.pause()
    audio.beacon()
    this.cameras.main.flash(180, 125, 249, 255)

    const result = this.buildResult()
    const nextLevelId = getNextLevelId(this.definition.id)
    const unlockedDash = this.definition.unlocksAirDash === true && !hasAirDash()
    if (this.definition.unlocksAirDash) saveAirDashUnlocked()
    recordLevelResult(result, nextLevelId)

    const payload = {
      result,
      nextLevelId,
      unlockedDash,
      levelName: this.definition.name,
      districtName: this.definition.districtName,
    }

    this.time.delayedCall(950, () => {
      this.scene.stop('UIScene')
      this.scene.start('ResultsScene', payload)
    })
  }

  private buildResult(): LevelResult {
    const built = this.built
    const definition = this.definition
    if (!built || !definition) {
      return {
        levelId: '1-1',
        timeMs: Math.round(this.elapsedMs),
        orbs: this.hud.orbs,
        orbTotal: 0,
        cores: this.hud.cores,
        coreTotal: 0,
        deaths: this.deaths,
        maxChain: this.maxChain,
        rank: 'C',
      }
    }

    const orbRatio = built.orbTotal > 0 ? this.hud.orbs / built.orbTotal : 1
    const coreRatio = built.coreTotal > 0 ? this.hud.cores / built.coreTotal : 1
    const underPar = this.elapsedMs <= definition.parTimeSec * 1000

    let rank: Rank = 'C'
    if (coreRatio === 1 && orbRatio >= 0.9 && underPar && this.deaths <= 1) {
      rank = 'S'
    } else if (coreRatio === 1 && orbRatio >= 0.7) {
      rank = 'A'
    } else if (orbRatio >= 0.5 || (built.coreTotal > 0 && this.hud.cores >= 1)) {
      rank = 'B'
    }

    return {
      levelId: definition.id,
      timeMs: Math.round(this.elapsedMs),
      orbs: this.hud.orbs,
      orbTotal: built.orbTotal,
      cores: this.hud.cores,
      coreTotal: built.coreTotal,
      deaths: this.deaths,
      maxChain: this.maxChain,
      rank,
    }
  }

  // --- Muerte en Carrera libre --------------------------------------------

  private dieEndless(): void {
    if (this.dead) return

    this.dead = true
    this.hud.state = 'dead'
    this.player.die()
    audio.death()

    this.cameras.main.stopFollow()
    this.cameras.main.shake(180, 0.008)
    this.cameras.main.flash(120, 255, 70, 70)

    if (this.mode === 'endless' && this.hud.distance > this.record) {
      this.record = this.hud.distance
      setEndlessRecord(this.record)
    }
    this.hud.record = this.record

    this.canRestartAt = this.time.now + 900

    this.time.delayedCall(380, () => {
      this.overlayDistance.setText(`DISTANCIA  ${this.hud.distance} m`)
      this.overlayRecord.setText(
        this.mode === 'test' ? 'LABORATORIO TEST' : `RÉCORD  ${this.record} m`,
      )
      this.overlay.setVisible(true)
    })
  }

  // --- Escenario y FX ------------------------------------------------------

  private createBackground(): void {
    const backgroundId =
      this.mode === 'test'
        ? testSettings.backgroundId
        : (this.definition?.backgroundId ?? DEFAULT_BACKGROUND_ID)
    const definition = getBackgroundDefinition(backgroundId)
    this.background = new ParallaxBackground(this, definition)
  }

  private updateBackground(delta: number): void {
    const camera = this.cameras.main
    this.background.advanceAmbient(delta)
    this.background.setScroll(camera.scrollX, camera.scrollY)
  }

  private createParticles(): void {
    this.dust = this.add
      .particles(0, 0, 'dust', {
        lifespan: { min: 220, max: 420 },
        speed: { min: 15, max: 70 },
        angle: { min: 195, max: 345 },
        gravityY: 320,
        scale: { start: 1, end: 0 },
        alpha: { start: 0.85, end: 0 },
        emitting: false,
      })
      .setDepth(19)

    this.burst = this.add
      .particles(0, 0, 'dust', {
        lifespan: { min: 280, max: 460 },
        speed: { min: 40, max: 130 },
        gravityY: 120,
        scale: { start: 1.4, end: 0 },
        alpha: { start: 1, end: 0 },
        tint: 0x7df9ff,
        emitting: false,
      })
      .setDepth(21)

    this.jet = this.add
      .particles(0, 0, 'dust', {
        lifespan: { min: 160, max: 320 },
        speed: { min: 55, max: 115 },
        angle: { min: 70, max: 110 },
        gravityY: 80,
        scale: { start: 1.2, end: 0 },
        alpha: { start: 0.95, end: 0 },
        tint: 0xffb257,
        emitting: false,
      })
      .setDepth(21)
  }

  private registerFx(): void {
    this.events.off(FX_EVENT.land, this.onLandFx)
    this.events.off(FX_EVENT.jump, this.onJumpFx)
    this.events.off(FX_EVENT.doubleJump, this.onDoubleJumpFx)
    this.events.off(FX_EVENT.wallJump, this.onWallJumpFx)
    this.events.off(FX_EVENT.dash, this.onDashFx)
    this.events.off(FX_EVENT.jetpack, this.onJetpackFx)
    this.events.off(FX_EVENT.jetpackStart, this.onJetpackStartFx)

    this.events.on(FX_EVENT.land, this.onLandFx)
    this.events.on(FX_EVENT.jump, this.onJumpFx)
    this.events.on(FX_EVENT.doubleJump, this.onDoubleJumpFx)
    this.events.on(FX_EVENT.wallJump, this.onWallJumpFx)
    this.events.on(FX_EVENT.dash, this.onDashFx)
    this.events.on(FX_EVENT.jetpack, this.onJetpackFx)
    this.events.on(FX_EVENT.jetpackStart, this.onJetpackStartFx)
  }

  private onLandFx = (x: number, y: number): void => {
    this.dust.explode(6, x, y)
    audio.land()
  }

  private onJumpFx = (x: number, y: number): void => {
    this.dust.explode(3, x, y)
    audio.jump()
    this.bumpChain()
  }

  private onDoubleJumpFx = (x: number, y: number): void => {
    this.burst.explode(7, x, y)
    audio.doubleJump()
    this.bumpChain()
  }

  private onWallJumpFx = (x: number, y: number): void => {
    this.dust.explode(8, x, y)
    audio.wallJump()
    this.bumpChain()
  }

  private onDashFx = (x: number, y: number): void => {
    this.burst.explode(10, x, y)
    audio.doubleJump()
    this.bumpChain()
  }

  private onJetpackFx = (x: number, y: number): void => {
    this.jet.explode(3, x, y)
  }

  private onJetpackStartFx = (x: number, y: number): void => {
    this.jet.explode(6, x, y)
    audio.doubleJump()
  }

  // --- Interfaz ------------------------------------------------------------

  private createOverlay(): void {
    const background = this.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x05070d, 0.74)
      .setOrigin(0)

    const title = this.add
      .text(GAME_WIDTH / 2, 84, 'GAME OVER', {
        fontFamily: 'monospace',
        fontSize: '26px',
        color: '#ff6b6b',
        align: 'center',
        stroke: '#0b0f1a',
        strokeThickness: 5,
      })
      .setOrigin(0.5)

    this.overlayDistance = this.add
      .text(GAME_WIDTH / 2, 126, '', {
        fontFamily: 'monospace',
        fontSize: '11px',
        color: '#cfe8ff',
      })
      .setOrigin(0.5)

    this.overlayRecord = this.add
      .text(GAME_WIDTH / 2, 146, '', {
        fontFamily: 'monospace',
        fontSize: '10px',
        color: '#7df9ff',
      })
      .setOrigin(0.5)

    const hint = this.add
      .text(GAME_WIDTH / 2, 190, 'PULSA R O TOCA PARA REINICIAR', {
        fontFamily: 'monospace',
        fontSize: '9px',
        color: '#ffd479',
      })
      .setOrigin(0.5)

    this.overlay = this.add
      .container(0, 0, [background, title, this.overlayDistance, this.overlayRecord, hint])
      .setDepth(100)
      .setScrollFactor(0)
      .setVisible(false)
  }

  private createInput(): void {
    this.inputProvider = new InputProvider(this)

    this.input.off('pointerdown', this.handlePointerDown)
    this.input.on('pointerdown', this.handlePointerDown)
  }

  private handlePointerDown = (pointer: Phaser.Input.Pointer): void => {
    if (this.testMenuOpen) return
    audio.resume()

    // La franja superior es el HUD: ahí viven pausa y sonido.
    if (pointer.y < 34) return
    if (this.paused || this.completed) return

    if (this.dead && this.time.now > this.canRestartAt) {
      this.restartQueued = true
    }
  }
}
