import { recording, type Build } from './model.ts'

type Bank = Record<string, [number, number][]>
type Active = { released: boolean; up?: () => void }
type Voice = { audio: HTMLAudioElement; gain: number; stop: () => void }

// A bounded HTML media path for engines which lack Web Audio. Scheduling is approximate.
export class MediaPlayer {
  private status: (text: string) => void
  private voices = new Set<Voice>()
  private banks = new Map<string, Promise<Bank>>()
  private active = new Map<string, Active>()
  private generation = 0
  private level = 0
  constructor(status: (text: string) => void) {
    this.status = status
  }
  volume(percent: number) {
    this.level = percent / 100
    for (const { audio, gain } of this.voices) audio.volume = Math.min(1, this.level * gain)
  }
  private bank(id: string) {
    const hit = this.banks.get(id)
    if (hit) return hit
    const req = fetch('./sounds/' + id + '.json').then((response) => {
      if (!response.ok) throw Error(id)
      return response.json() as Promise<Bank>
    })
    this.banks.set(id, req)
    req.catch(() => this.banks.delete(id))
    return req
  }
  async select(b: Build) {
    const generation = ++this.generation
    this.volume(b.volume)
    this.status('Loading sounds…')
    try {
      await this.bank(recording(b))
      if (generation === this.generation) this.status('')
    } catch {
      if (generation === this.generation) this.status('Sound unavailable. Press a key to retry.')
    }
  }
  async down(token: string, code: string, b: Build, params: { level: number; rate: number }) {
    const strike: Active = { released: false }
    this.active.set(token, strike)
    const generation = this.generation
    const id = recording(b)
    const fail = () => {
      if (generation === this.generation) this.status('Sound unavailable. Press a key to retry.')
    }
    try {
      const bank = await this.bank(id)
      if (generation !== this.generation) return
      const [down, up] = bank[code] ?? bank.KeyA
      const start = performance.now()
      const play = ([from, to]: number[]) => {
        if (!this.level) return
        if (this.voices.size >= 12) this.voices.values().next().value?.stop()
        const audio = new Audio('./sounds/' + id + '.mp3')
        audio.preload = 'auto'
        audio.volume = Math.min(1, this.level * params.level)
        audio.preservesPitch = false
        audio.playbackRate = params.rate
        audio.currentTime = from / 1000
        let timer = window.setTimeout(() => stop(), 4000)
        const stop = () => {
          window.clearTimeout(timer)
          audio.onplaying = null
          audio.pause()
          this.voices.delete(voice)
        }
        const voice = { audio, gain: params.level, stop }
        this.voices.add(voice)
        audio.onplaying = () => {
          window.clearTimeout(timer)
          // WebKit can report zero until its first timeupdate after seeking.
          timer = window.setTimeout(stop, (to - from) / params.rate)
        }
        audio.onended = stop
        audio
          .play()
          .then(() => {
            if (generation === this.generation) this.status('')
          })
          .catch(() => {
            if (this.voices.has(voice)) {
              stop()
              fail()
            }
          })
      }
      play(down)
      strike.up = () => window.setTimeout(() => play(up), Math.max(0, 36 - performance.now() + start))
      if (strike.released) strike.up()
    } catch {
      fail()
    }
  }
  up(token: string) {
    const strike = this.active.get(token)
    if (!strike) return
    this.active.delete(token)
    strike.released = true
    strike.up?.()
  }
}
