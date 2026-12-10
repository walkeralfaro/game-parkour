import Phaser from 'phaser'

const MUTE_KEY = 'neon-parkour-muted'
const MUSIC_STEP = 0.125
const MUSIC_STEPS = 32

// Progresión Am - F - C - G (frecuencias en Hz).
const LEAD: readonly number[] = [
  220, 261.63, 329.63, 440,
  174.61, 220, 261.63, 349.23,
  196, 261.63, 329.63, 392,
  196, 246.94, 293.66, 392,
]
const BASS: readonly number[] = [110, 87.31, 130.81, 98]

class AudioFx {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private sfxBus: GainNode | null = null
  private musicBus: GainNode | null = null

  private muted = false
  private musicOn = false
  private musicTimer: number | null = null
  private step = 0
  private nextNoteAt = 0

  get isMuted(): boolean {
    return this.muted
  }

  /** Toma el AudioContext de Phaser y crea las buses. Es idempotente. */
  init(scene: Phaser.Scene): void {
    if (this.ctx) {
      this.resume()
      return
    }

    const manager = scene.sound as Phaser.Sound.WebAudioSoundManager
    const ctx = manager.context
    if (!ctx || typeof ctx.createGain !== 'function') return

    this.ctx = ctx

    this.master = ctx.createGain()
    this.master.gain.value = 1
    this.master.connect(ctx.destination)

    this.sfxBus = ctx.createGain()
    this.sfxBus.gain.value = 0.7
    this.sfxBus.connect(this.master)

    this.musicBus = ctx.createGain()
    this.musicBus.gain.value = 0.0001
    this.musicBus.connect(this.master)

    try {
      this.muted = localStorage.getItem(MUTE_KEY) === '1'
    } catch {
      this.muted = false
    }

    this.applyMute()
    this.resume()
  }

  resume(): void {
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume()
    }
  }

  toggleMute(): boolean {
    this.muted = !this.muted
    try {
      localStorage.setItem(MUTE_KEY, this.muted ? '1' : '0')
    } catch {
      // Sin almacenamiento: el ajuste dura la sesión.
    }

    this.applyMute()
    if (this.muted) this.stopMusic()
    return this.muted
  }

  // --- Efectos -------------------------------------------------------------

  jump(): void {
    const bus = this.sfxTarget()
    const now = this.ctx?.currentTime
    if (!bus || now === undefined) return
    this.oscAt(now, 'triangle', 340, 640, 0.13, 0.3, bus)
    this.oscAt(now, 'square', 680, 1180, 0.08, 0.05, bus)
  }

  doubleJump(): void {
    const bus = this.sfxTarget()
    const now = this.ctx?.currentTime
    if (!bus || now === undefined) return
    this.oscAt(now, 'triangle', 520, 820, 0.1, 0.24, bus)
    this.oscAt(now + 0.07, 'triangle', 820, 1240, 0.12, 0.2, bus)
    this.noiseAt(now, 0.12, 0.07, 'highpass', 1800, 4200, bus)
  }

  wallJump(): void {
    const bus = this.sfxTarget()
    const now = this.ctx?.currentTime
    if (!bus || now === undefined) return
    this.noiseAt(now, 0.16, 0.16, 'bandpass', 1400, 420, bus)
    this.oscAt(now, 'square', 240, 520, 0.14, 0.16, bus)
  }

  land(): void {
    const bus = this.sfxTarget()
    const now = this.ctx?.currentTime
    if (!bus || now === undefined) return
    this.oscAt(now, 'sine', 150, 70, 0.12, 0.28, bus)
    this.noiseAt(now, 0.1, 0.09, 'lowpass', 900, 300, bus)
  }

  orb(index = 0): void {
    const bus = this.sfxTarget()
    const now = this.ctx?.currentTime
    if (!bus || now === undefined) return

    const scale = [0, 2, 4, 7, 9, 12, 14, 16]
    const semitone = scale[Math.abs(index) % scale.length] ?? 0
    const freq = 660 * Math.pow(2, semitone / 12)

    this.oscAt(now, 'sine', freq, freq, 0.1, 0.24, bus)
    this.oscAt(now + 0.06, 'triangle', freq * 1.5, freq * 1.5, 0.12, 0.14, bus)
  }

  death(): void {
    const bus = this.sfxTarget()
    const now = this.ctx?.currentTime
    if (!bus || now === undefined) return
    this.stopMusic()
    this.oscAt(now, 'sawtooth', 320, 70, 0.55, 0.22, bus)
    this.oscAt(now + 0.02, 'square', 160, 45, 0.6, 0.1, bus)
    this.noiseAt(now, 0.5, 0.14, 'lowpass', 1400, 120, bus)
  }

  start(): void {
    const bus = this.sfxTarget()
    const now = this.ctx?.currentTime
    if (!bus || now === undefined) return
    this.oscAt(now, 'square', 330, 330, 0.06, 0.12, bus)
    this.oscAt(now + 0.07, 'square', 494, 494, 0.09, 0.12, bus)
    this.oscAt(now + 0.16, 'square', 659, 659, 0.12, 0.12, bus)
  }

  select(): void {
    const bus = this.sfxTarget()
    const now = this.ctx?.currentTime
    if (!bus || now === undefined) return
    this.oscAt(now, 'square', 520, 520, 0.05, 0.09, bus)
    this.oscAt(now + 0.05, 'square', 700, 700, 0.07, 0.09, bus)
  }

  checkpoint(): void {
    const bus = this.sfxTarget()
    const now = this.ctx?.currentTime
    if (!bus || now === undefined) return
    this.oscAt(now, 'triangle', 520, 660, 0.1, 0.2, bus)
    this.oscAt(now + 0.09, 'triangle', 660, 880, 0.16, 0.18, bus)
  }

  core(): void {
    const bus = this.sfxTarget()
    const now = this.ctx?.currentTime
    if (!bus || now === undefined) return
    this.oscAt(now, 'sine', 880, 880, 0.12, 0.18, bus)
    this.oscAt(now + 0.06, 'sine', 1109, 1109, 0.12, 0.16, bus)
    this.oscAt(now + 0.12, 'sine', 1319, 1319, 0.18, 0.14, bus)
  }

  beacon(): void {
    const bus = this.sfxTarget()
    const now = this.ctx?.currentTime
    if (!bus || now === undefined) return
    const notes = [523.25, 659.25, 783.99, 1046.5]
    notes.forEach((freq, index) => {
      this.oscAt(now + index * 0.12, 'square', freq, freq, 0.18, 0.14, bus)
    })
  }

  damage(): void {
    const bus = this.sfxTarget()
    const now = this.ctx?.currentTime
    if (!bus || now === undefined) return
    this.oscAt(now, 'sawtooth', 260, 90, 0.3, 0.22, bus)
    this.noiseAt(now, 0.18, 0.12, 'lowpass', 1400, 300, bus)
  }

  fall(): void {
    const bus = this.sfxTarget()
    const now = this.ctx?.currentTime
    if (!bus || now === undefined) return
    this.oscAt(now, 'sawtooth', 380, 70, 0.42, 0.18, bus)
    this.noiseAt(now, 0.3, 0.08, 'lowpass', 1600, 200, bus)
  }

  stomp(): void {
    const bus = this.sfxTarget()
    const now = this.ctx?.currentTime
    if (!bus || now === undefined) return
    this.oscAt(now, 'square', 160, 60, 0.12, 0.24, bus)
    this.oscAt(now, 'sine', 90, 50, 0.16, 0.2, bus)
    this.noiseAt(now, 0.1, 0.1, 'lowpass', 1200, 300, bus)
  }

  laserCharge(): void {
    const bus = this.sfxTarget()
    const now = this.ctx?.currentTime
    if (!bus || now === undefined) return
    this.oscAt(now, 'sine', 260, 900, 0.55, 0.07, bus)
  }

  laserFire(): void {
    const bus = this.sfxTarget()
    const now = this.ctx?.currentTime
    if (!bus || now === undefined) return
    this.noiseAt(now, 0.12, 0.13, 'bandpass', 2200, 700, bus)
    this.oscAt(now, 'square', 900, 280, 0.1, 0.1, bus)
  }

  // --- Música --------------------------------------------------------------

  startMusic(): void {
    const ctx = this.ctx
    const bus = this.musicBus
    if (!ctx || !bus || this.musicOn || this.muted) return

    this.musicOn = true
    this.step = 0
    this.nextNoteAt = ctx.currentTime + 0.08

    const t = ctx.currentTime
    bus.gain.cancelScheduledValues(t)
    bus.gain.setValueAtTime(Math.max(0.0001, bus.gain.value), t)
    bus.gain.exponentialRampToValueAtTime(0.5, t + 0.6)

    this.musicTimer = window.setInterval(() => this.scheduleMusic(), 100)
  }

  stopMusic(): void {
    const ctx = this.ctx
    const bus = this.musicBus
    if (!ctx || !bus) return

    this.musicOn = false
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer)
      this.musicTimer = null
    }

    const t = ctx.currentTime
    bus.gain.cancelScheduledValues(t)
    bus.gain.setValueAtTime(Math.max(0.0001, bus.gain.value), t)
    bus.gain.exponentialRampToValueAtTime(0.0001, t + 0.35)
  }

  private scheduleMusic(): void {
    const ctx = this.ctx
    if (!ctx || !this.musicOn) return

    // Si el navegador congeló el temporizador (pestaña oculta), no acumulamos
    // notas atrasadas: saltamos al presente.
    if (this.nextNoteAt < ctx.currentTime - 0.3) {
      this.nextNoteAt = ctx.currentTime + 0.05
    }

    while (this.nextNoteAt < ctx.currentTime + 0.25) {
      this.scheduleStep(this.step, this.nextNoteAt)
      this.step = (this.step + 1) % MUSIC_STEPS
      this.nextNoteAt += MUSIC_STEP
    }
  }

  private scheduleStep(step: number, when: number): void {
    const bus = this.musicBus
    if (!bus) return

    if (step % 2 === 0) {
      const freq = LEAD[(step / 2) % LEAD.length] ?? 220
      this.oscAt(when, 'triangle', freq, freq, 0.16, 0.1, bus)
    }

    if (step % 8 === 0) {
      const freq = BASS[(step / 8) % BASS.length] ?? 110
      this.oscAt(when, 'sine', freq, freq, 0.42, 0.22, bus)
      this.oscAt(when, 'sine', 58, 42, 0.16, 0.18, bus)
    }

    if (step % 4 === 2) {
      this.noiseAt(when, 0.03, 0.05, 'highpass', 5000, 7000, bus)
    }
  }

  // --- Internos ------------------------------------------------------------

  private applyMute(): void {
    const ctx = this.ctx
    const master = this.master
    if (!ctx || !master) return

    const t = ctx.currentTime
    master.gain.cancelScheduledValues(t)
    master.gain.setTargetAtTime(this.muted ? 0.0001 : 1, t, 0.03)
  }

  private sfxTarget(): GainNode | null {
    if (!this.ctx || !this.sfxBus || this.muted) return null
    return this.sfxBus
  }

  private oscAt(
    when: number,
    type: OscillatorType,
    freqStart: number,
    freqEnd: number,
    duration: number,
    volume: number,
    bus: GainNode,
  ): void {
    const ctx = this.ctx
    if (!ctx) return

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = type
    osc.frequency.setValueAtTime(Math.max(1, freqStart), when)
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqEnd), when + duration)
    }

    gain.gain.setValueAtTime(0.0001, when)
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, volume), when + 0.008)
    gain.gain.exponentialRampToValueAtTime(0.0001, when + duration)

    osc.connect(gain)
    gain.connect(bus)
    osc.start(when)
    osc.stop(when + duration + 0.02)
  }

  private noiseAt(
    when: number,
    duration: number,
    volume: number,
    filterType: BiquadFilterType,
    filterStart: number,
    filterEnd: number,
    bus: GainNode,
  ): void {
    const ctx = this.ctx
    if (!ctx) return

    const length = Math.max(1, Math.floor(ctx.sampleRate * duration))
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < length; i += 1) {
      data[i] = Math.random() * 2 - 1
    }

    const source = ctx.createBufferSource()
    source.buffer = buffer

    const filter = ctx.createBiquadFilter()
    filter.type = filterType
    filter.frequency.setValueAtTime(Math.max(20, filterStart), when)
    if (filterEnd !== filterStart) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(20, filterEnd), when + duration)
    }
    filter.Q.value = 1

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(Math.max(0.0001, volume), when)
    gain.gain.exponentialRampToValueAtTime(0.0001, when + duration)

    source.connect(filter)
    filter.connect(gain)
    gain.connect(bus)
    source.start(when)
    source.stop(when + duration + 0.02)
  }
}

export const audio = new AudioFx()
