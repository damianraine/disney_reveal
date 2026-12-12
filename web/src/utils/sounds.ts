let ctx: AudioContext | null = null

function getCtx(): AudioContext | null {
  try {
    if (!ctx) ctx = new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch {
    return null
  }
}

export function playChime() {
  const audio = getCtx()
  if (!audio) return
  const now = audio.currentTime
  const notes = [523.25, 659.25, 783.99, 1046.5]
  notes.forEach((freq, i) => {
    const osc = audio.createOscillator()
    const gain = audio.createGain()
    osc.type = 'sine'
    osc.frequency.value = freq
    gain.gain.setValueAtTime(0.0001, now + i * 0.08)
    gain.gain.exponentialRampToValueAtTime(0.12, now + i * 0.08 + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 0.35)
    osc.connect(gain)
    gain.connect(audio.destination)
    osc.start(now + i * 0.08)
    osc.stop(now + i * 0.08 + 0.4)
  })
}

export function playSoftBuzz() {
  const audio = getCtx()
  if (!audio) return
  const now = audio.currentTime
  const osc = audio.createOscillator()
  const gain = audio.createGain()
  osc.type = 'triangle'
  osc.frequency.value = 180
  gain.gain.setValueAtTime(0.08, now)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25)
  osc.connect(gain)
  gain.connect(audio.destination)
  osc.start(now)
  osc.stop(now + 0.26)
}