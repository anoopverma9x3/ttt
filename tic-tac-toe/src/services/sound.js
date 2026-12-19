// Web Audio API sound engine — no external dependencies needed

let ctx = null
let enabled = true

function getCtx() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)()
  return ctx
}

export function setSoundEnabled(val) { enabled = val }
export function isSoundEnabled()     { return enabled }

function play(fn) {
  if (!enabled) return
  try { fn(getCtx()) } catch (_) {}
}

// Short beep helper
function beep(ac, freq, type, duration, vol = 0.3, startDelay = 0) {
  const osc  = ac.createOscillator()
  const gain = ac.createGain()
  osc.connect(gain)
  gain.connect(ac.destination)
  osc.type = type
  osc.frequency.setValueAtTime(freq, ac.currentTime + startDelay)
  gain.gain.setValueAtTime(vol, ac.currentTime + startDelay)
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + startDelay + duration)
  osc.start(ac.currentTime + startDelay)
  osc.stop(ac.currentTime + startDelay + duration + 0.01)
}

export const sounds = {
  // Player places X
  placeX() {
    play(ac => beep(ac, 440, 'sine', 0.12, 0.25))
  },
  // CPU / Player 2 places O
  placeO() {
    play(ac => beep(ac, 330, 'sine', 0.12, 0.25))
  },
  // Win fanfare
  win() {
    play(ac => {
      beep(ac, 523, 'sine', 0.15, 0.3, 0.00)
      beep(ac, 659, 'sine', 0.15, 0.3, 0.12)
      beep(ac, 784, 'sine', 0.20, 0.4, 0.24)
      beep(ac, 1047,'sine', 0.25, 0.5, 0.40)
    })
  },
  // Draw — descending
  draw() {
    play(ac => {
      beep(ac, 400, 'triangle', 0.15, 0.25, 0.00)
      beep(ac, 300, 'triangle', 0.15, 0.25, 0.18)
    })
  },
  // Button click
  click() {
    play(ac => beep(ac, 600, 'square', 0.06, 0.15))
  },
  // CPU thinking done
  aiMove() {
    play(ac => beep(ac, 280, 'triangle', 0.14, 0.2))
  },
}
