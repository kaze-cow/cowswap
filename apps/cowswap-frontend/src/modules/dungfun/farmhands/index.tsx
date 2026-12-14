import { JSX, ReactNode, useEffect, useRef, useState } from 'react'
import type { MutableRefObject } from 'react'

import { nextRetargetAt, pace, rand, Racer } from './racers'

import '../styles/dung.css'

// after the settlement lands, keep looking for the real winner only this long
const WINNER_LOOKUP_GRACE_MS = 5000
// the final dash: the winner pulls ahead and crosses in under a second
const WINNER_DASH_MS = 900
// tractors wait at the gate until the starting gun has fired
const START_HOLD_MS = 400
const DASH_BACKFACTOR = [0.3, 0.55]
// tractors hold just short of the line until the auction is decided
const FINISH_LINE_HOLD = 0.94
const DASH_MAX = 0.985

export interface FarmhandsRaceCardProps {
  racers: Racer[]
  orderState: RaceOrderState
  winnerName?: string
  winnerReady: boolean
  onRaceComplete(): void
}

export type RaceOrderState = 'pending' | 'fulfilled' | 'ended'

type ElsRef = MutableRefObject<(HTMLSpanElement | null)[]>

interface RaceLoopParams {
  racers: Racer[]
  tractorEls: ElsRef
  orderState: RaceOrderState
  winnerName: string | undefined
  winnerReady: boolean
  setWinner: (winner: RaceWinner) => void
  onRaceComplete: () => void
}

interface RaceWinner {
  laneIndex: number
  name: string
}

/**
 * Shown inside the trade confirmation window while the order is in flight:
 * the real solvers race for the haul. The race completes as soon as the
 * settlement lands — the winning solver pulls ahead and crosses the line.
 */
export function FarmhandsRaceCard(props: FarmhandsRaceCardProps): ReactNode {
  const { racers, orderState, winnerName, winnerReady, onRaceComplete } = props
  const [winner, setWinner] = useState<RaceWinner | null>(null)
  const tractorEls = useRef<(HTMLSpanElement | null)[]>([])

  useRaceLoop({ racers, tractorEls, orderState, winnerName, winnerReady, setWinner, onRaceComplete })

  // the auction winner name can land after the race completed: keep the banner truthful
  useEffect(() => {
    if (winnerName && winner && winner.name !== winnerName) {
      setWinner({ ...winner, name: winnerName })
    }
  }, [winnerName, winner])

  if (orderState === 'ended') return null

  return (
    <div className="dung-race-card dung-scope" role="status">
      <p className="dung-race-title">🚜 farmhands are racing to spread your pile…</p>
      <RaceLanes racers={racers} tractorEls={tractorEls} winner={winner} />
      {winner ? (
        <p className="dung-race-winner">
          🏆 <b>{winner.name}</b> hauled your pile!
        </p>
      ) : (
        <p className="dung-race-note">the winner hauls your dung — hold your shovel</p>
      )}
    </div>
  )
}

function RaceLanes({
  racers,
  tractorEls,
  winner,
}: {
  racers: Racer[]
  tractorEls: ElsRef
  winner: RaceWinner | null
}): JSX.Element {
  return (
    <div className="dung-track">
      {racers.map((racer, i) => (
        <div className={winner?.laneIndex === i ? 'dung-lane winner' : 'dung-lane'} key={racer.name}>
          <div className="dung-lane-info">
            <b>{winner?.laneIndex === i ? winner.name : racer.name}</b>
          </div>
          <div className="dung-lane-track">
            <span
              className="dung-tractor"
              style={{ filter: `hue-rotate(${racer.hue}deg) saturate(1.3)` }}
              ref={(el) => {
                if (tractorEls.current) tractorEls.current[i] = el
              }}
            >
              🚜
            </span>
            <span className="dung-finish">🏁</span>
          </div>
        </div>
      ))}
    </div>
  )
}

function useRaceLoop(params: RaceLoopParams): void {
  const paramsRef = useRef(params)

  useEffect(() => {
    paramsRef.current = params
  })

  useEffect(() => {
    const { racers, tractorEls, setWinner } = paramsRef.current

    const setLeft = (i: number, progress: number): void => {
      const el = tractorEls.current[i]
      if (el) el.style.left = `${2 + Math.min(1, progress) * 80}%`
    }

    let raf = 0
    let last = performance.now()
    const start = last
    let fulfilledAt = 0
    let winnerLaneIndex = -1
    let winnerDashSpeed = 0
    let completed = false

    const declareWinner = (): void => {
      const { winnerName, onRaceComplete } = paramsRef.current
      let laneIndex = racers.findIndex((racer) => winnerName && racer.name.toLowerCase() === winnerName.toLowerCase())
      if (laneIndex === -1) {
        laneIndex = racers.reduce((best, racer, i) => (racer.progress > racers[best].progress ? i : best), 0)
      }
      winnerLaneIndex = laneIndex
      winnerDashSpeed = (1 - racers[laneIndex].progress) / (WINNER_DASH_MS / 1000)
      racers.forEach((racer) => {
        racer.dashSpeed = winnerDashSpeed * rand(DASH_BACKFACTOR[0], DASH_BACKFACTOR[1])
      })
      completed = true
      setWinner({ laneIndex, name: winnerName || racers[laneIndex].name })
      onRaceComplete()
    }

    const step = (now: number): void => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const { orderState, winnerReady } = paramsRef.current

      if (orderState === 'fulfilled' && fulfilledAt === 0) {
        fulfilledAt = now
      }

      // starting gate: hold every tractor still until the gun has sounded
      if (!completed && now - start < START_HOLD_MS) {
        racers.forEach((_, i) => setLeft(i, 0))
        raf = requestAnimationFrame(step)
        return
      }

      if (completed) {
        racers.forEach((racer, i) => {
          if (i === winnerLaneIndex) {
            racer.progress = Math.min(1, racer.progress + winnerDashSpeed * dt)
          } else {
            racer.progress = Math.min(DASH_MAX, racer.progress + racer.dashSpeed * dt)
          }
          setLeft(i, racer.progress)
        })
        if (racers[winnerLaneIndex].progress >= 1) {
          raf = 0
          return
        }
        raf = requestAnimationFrame(step)
        return
      }

      const canComplete = orderState === 'fulfilled' && (winnerReady || now - fulfilledAt >= WINNER_LOOKUP_GRACE_MS)

      if (canComplete) {
        declareWinner()
        raf = requestAnimationFrame(step)
        return
      }

      racers.forEach((racer, i) => {
        if (now >= racer.retargetAt) {
          racer.speed = pace()
          racer.retargetAt = nextRetargetAt(now)
        }
        const hold = FINISH_LINE_HOLD + 0.015 * Math.sin(now / 900 + racer.bobPhase)
        racer.progress = Math.min(racer.progress + racer.speed * dt, hold)
        setLeft(i, racer.progress)
      })

      raf = requestAnimationFrame(step)
    }

    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [])
}
