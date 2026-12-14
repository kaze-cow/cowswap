export interface Racer {
  name: string
  hue: number
  progress: number
  /** progress per second */
  speed: number
  retargetAt: number
  dashSpeed: number
  bobPhase: number
}

export const FARMHAND_NAMES = [
  'Butterchurn Prime',
  'Kernel Sanders',
  'Barn Owl DAO',
  'Milky Whey',
  'Green Acres Quant',
  'Two Chickens In A Trenchcoat',
]

const HUES = [0, 70, 140, 200, 260, 310]
const MAX_RACERS = 6
// nominal pacing: the leader would cross in ~30s, but the race ends whenever
// the real settlement lands — earlier fills finish earlier
const FINISH_TIME_SECONDS = [26, 34]
// racers re-roll their pace every few seconds so the lead keeps changing hands
const RETARGET_MS = [2000, 5000]
const SPEED_JITTER = [0.7, 1.3]

/**
 * Builds the race lineup once per order: a random shuffle of the real solvers,
 * so the race lanes and the finished results board stay in the same order.
 */
export function buildRacers(racerNames: string[]): Racer[] {
  const names = racerNames.length > 0 ? shuffle(racerNames).slice(0, MAX_RACERS) : FARMHAND_NAMES
  const now = performance.now()

  return names.map((name, i) => ({
    name,
    hue: HUES[i % HUES.length],
    progress: 0,
    speed: pace(),
    retargetAt: now + rand(RETARGET_MS[0], RETARGET_MS[1]),
    dashSpeed: 0,
    bobPhase: rand(0, Math.PI * 2),
  }))
}

export function nextRetargetAt(now: number): number {
  return now + rand(RETARGET_MS[0], RETARGET_MS[1])
}

export function pace(): number {
  return (1 / rand(FINISH_TIME_SECONDS[0], FINISH_TIME_SECONDS[1])) * rand(SPEED_JITTER[0], SPEED_JITTER[1])
}

export function rand(min: number, max: number): number {
  return min + Math.random() * (max - min)
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
