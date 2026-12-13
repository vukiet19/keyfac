import { switchInfo } from './products.ts'
import { MediaPlayer } from './media.ts'
import { recording, voices, type Build } from './model.ts'

type Sample = { buffer: AudioBuffer; slices: Record<string, [number, number][]> }
type Strike = { released: boolean; playRelease?: () => void }
const bodyTone = {
  aluminum: [1.025, -0.8, 1.6],
  wood: [0.946, 2.2, -2.7],
  plastic: [1, 0.9, -0.4],
  acrylic: [1.048, -1.4, 2.6],
}
function tone(b: Build, code: string) {
  const [base, bass, treble] = bodyTone[b.case]
  const foam = { none: 0, plate: 0.5, full: 1 }[b.foam]
  const size = code === 'Space' ? 0.89 : /Enter|Shift|Backspace/.test(code) ? 0.94 : 1
  const [bank, pitch, low, high] = voices[b.switch] ?? [b.switch, 0, 0, 0]
  const plate = {
    alu: 0,
    pc: -1.8,
    fr4: -0.9,
    carbon: 1.3,
    steel: 2.5,
    pp: -2.2,
    pom: -1.4,
    copper: 1.9,
    brass: 2.1,
  }[b.plate]
  const mount = { ring: 0, gasket: -0.8, tray: 1.2, top: 1.6, leaf: -0.62, sandwich: 1.1 }[b.mount]
  const profile = {
    cherry: 0,
    aca: 0,
    sa: -0.9,
    dsa: 0.6,
    oem: -0.35,
    asa: -0.65,
    asalow: 0.18,
    xda: 0.77,
    gk7: 0.53,
    mog: 0.24,
    mao: 0.39,
    mda: 0.47,
  }[b.profile]
  const damp =
    size < 1 ? { stock: 0, tuned: 1, durock: 0.82, tx: 0.95, cherry: 0.4, owl: 0.7 }[b.stabilizer] : 0
  const lining = { none: 0, felt: 0.45, silicone: 0.66, cork: 0.36, sorbo: 0.94 }[b.lining]
  const tape = { none: 0, single: 0.4, double: 0.85, triple: 1.2 }[b.tape]
  const film = { none: 0, pe: 0.85, ixpe: 0.6, poron: -0.7 }[b.film]
  const flex = { thin: -0.35, standard: 0, thick: 0.5 }[b.pcbGauge]
  const spring = { medium: 0, light: 0.52, heavy: -0.55, dual: 0.25 }[b.spring]
  const quiet = switchInfo(b.switch).tone === 'Silent'
  const model =
    bank === 'red' && b.material === 'pbt'
      ? -1
      : (b.switch === 'topre' || b.switch === 'oreo') && b.material === 'abs'
        ? 1
        : 0
  const travel = 1 + (Math.random() - 0.5) * 0.032
  return {
    rate:
      base *
      size *
      (1 + 0.035 * model) *
      travel *
      2 ** ((b.pitch + pitch + profile + flex + spring) / 12),
    low: bass + tape + lining + b.depth + foam + low - mount * 0.5 - plate * 0.35,
    high:
      treble +
      film -
      lining * 2.5 +
      b.brightness +
      high +
      plate +
      mount -
      2 * damp +
      2 * model -
      3.5 * foam -
      0.8 * b.lube,
    cutoff: (quiet ? 5700 : 19000) - (quiet ? 2100 : 9400) * foam,
    decay: 0.08 + lining * 0.22 + (quiet ? 0.56 : 0) + damp * 0.17 + 0.65 * foam + 0.055 * b.lube,
    level: (quiet ? 0.29 : 0.82) * 10 ** ((b.gain - foam - 0.25 * b.lube) / 20),
  }
}

export class Player {
  private media?: MediaPlayer
  private ctx?: AudioContext
  private master?: GainNode
  private cache = new Map<string, Promise<Sample>>()
  private voices = new Set<AudioBufferSourceNode>()
  private strikes = new Map<string, Strike>()
  private generation = 0
  private level = 0
  private status: (message: string) => void
  constructor(status: (message: string) => void) {
    this.status = status
    if (typeof AudioContext === 'undefined') this.media = new MediaPlayer(status)
  }

  private context() {
    if (!this.ctx) {
      const ctx = new AudioContext({ latencyHint: 'interactive' })
      const limiter = ctx.createDynamicsCompressor()
      limiter.threshold.value = -5
      limiter.ratio.value = 12
      this.master = ctx.createGain()
      this.master.gain.value = this.level
      this.master.connect(limiter).connect(ctx.destination)
      this.ctx = ctx
    }
    return this.ctx
  }
  volume(percent: number) {
    if (this.media) return this.media.volume(percent)
    this.level = percent / 100
    if (this.master && this.ctx)
      this.master.gain.setTargetAtTime(this.level, this.ctx.currentTime, 0.008)
  }
  private load(id: string) {
    const cached = this.cache.get(id)
    if (cached) return cached
    const ctx = this.context()
    const request = async (ext: string) => {
      const response = await fetch('./sounds/' + id + ext)
      if (!response.ok) throw Error(id)
      return response
    }
    const pending = Promise.all([
      request('.json').then((r) => r.json()),
      request('.mp3')
        .then((r) => r.arrayBuffer())
        .then((data) => ctx.decodeAudioData(data)),
    ]).then(([slices, buffer]) => ({ slices, buffer }) as Sample)
    this.cache.set(id, pending)
    pending.catch(() => {
      if (this.cache.get(id) === pending) this.cache.delete(id)
    })
    while (this.cache.size > 3) this.cache.delete(this.cache.keys().next().value!)
    return pending
  }
  async select(b: Build) {
    if (this.media) return this.media.select(b)
    const version = ++this.generation
    this.volume(b.volume)
    this.status('Loading sounds…')
    try {
      await this.load(recording(b))
      if (version === this.generation) this.status('')
    } catch {
      if (version === this.generation) this.status('Sound unavailable. Press a key to retry.')
    }
  }
  async down(token: string, code: string, build: Build) {
    if (code === 'SpaceRight') code = 'Space'
    if (this.media) return this.media.down(token, code, build, tone(build, code))
    const strike: Strike = { released: false }
    this.strikes.set(token, strike)
    const b = { ...build }
    const version = this.generation
    try {
      const ctx = this.context()
      const [sample] = await Promise.all([
        this.load(recording(b)),
        ctx.state === 'running' ? undefined : ctx.resume(),
      ])
      if (version !== this.generation) return
      this.status('')
      const params = tone(b, code)
      const slices = sample.slices[code] ?? sample.slices.KeyA
      const start = ctx.currentTime
      this.play(sample.buffer, slices[0], params, start)
      strike.playRelease = () =>
        this.play(
          sample.buffer,
          slices[1] ?? slices[0],
          params,
          Math.max(ctx.currentTime, start + 0.036),
        )
      if (strike.released) strike.playRelease()
    } catch {
      if (version === this.generation) this.status('Sound unavailable. Press a key to retry.')
    }
  }
  up(token: string) {
    if (this.media) return this.media.up(token)
    const strike = this.strikes.get(token)
    if (!strike) return
    this.strikes.delete(token)
    strike.released = true
    strike.playRelease?.()
  }
  private play(buffer: AudioBuffer, [from, to]: number[], p: ReturnType<typeof tone>, time: number) {
    const ctx = this.context()
    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.playbackRate.value = p.rate
    const duration = Math.min((to - from) / 1000, buffer.duration - from / 1000)
    if (duration <= 0) return
    const end = time + duration / p.rate
    const envelope = ctx.createGain()
    envelope.gain.setValueAtTime(p.level, time)
    envelope.gain.exponentialRampToValueAtTime(
      p.level * Math.exp(-3 * p.decay),
      Math.max(time, end - 0.005),
    )
    envelope.gain.linearRampToValueAtTime(0, end)
    source
      .connect(new BiquadFilterNode(ctx, { type: 'lowshelf', frequency: 260, gain: p.low }))
      .connect(new BiquadFilterNode(ctx, { type: 'highshelf', frequency: 3600, gain: p.high }))
      .connect(new BiquadFilterNode(ctx, { type: 'lowpass', frequency: p.cutoff, Q: 0.7 }))
      .connect(envelope)
      .connect(this.master!)
    if (this.voices.size >= 32) {
      const first = this.voices.values().next().value!
      this.voices.delete(first)
      first.stop()
    }
    this.voices.add(source)
    source.onended = () => {
      this.voices.delete(source)
      source.disconnect()
      envelope.disconnect()
    }
    source.start(time, from / 1000, duration)
  }
}
