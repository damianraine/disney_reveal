import confetti from 'canvas-confetti'

export function burstConfetti() {
  const duration = 1200
  const end = Date.now() + duration

  const frame = () => {
    confetti({
      particleCount: 4,
      angle: 60,
      spread: 55,
      origin: { x: 0, y: 0.65 },
      colors: ['#ffd700', '#ff6b6b', '#e8d5ff', '#ffffff'],
    })
    confetti({
      particleCount: 4,
      angle: 120,
      spread: 55,
      origin: { x: 1, y: 0.65 },
      colors: ['#ffd700', '#ff6b6b', '#e8d5ff', '#ffffff'],
    })
    if (Date.now() < end) {
      requestAnimationFrame(frame)
    }
  }
  frame()
  confetti({
    particleCount: 80,
    spread: 100,
    origin: { y: 0.55 },
    colors: ['#ffd700', '#c9a227', '#ff4d6d', '#f8f4ff'],
  })
}