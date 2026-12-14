import { JSX, useEffect, useRef } from 'react'
import type { MutableRefObject } from 'react'

import { Currency } from '@cowprotocol/currency'
import { TokenLogo } from '@cowprotocol/tokens'

import { runHaulAnimation, scaleStage } from './haulAnimation'

import '../styles/dung.css'

export interface HaulStageProps {
  sellToken?: Currency
  buyToken?: Currency
  sellAmount?: string
  buyAmount?: string
}

interface FlySlotProps {
  className: string
  flyElsRef: MutableRefObject<(HTMLDivElement | null)[]>
  index: number
}

interface HaulRefs {
  stage: MutableRefObject<HTMLDivElement | null>
  stageWrap: MutableRefObject<HTMLDivElement | null>
  batchNote: MutableRefObject<HTMLDivElement | null>
  shovel: MutableRefObject<HTMLDivElement | null>
  fillSell: MutableRefObject<HTMLDivElement | null>
  fillBuy: MutableRefObject<HTMLDivElement | null>
  labelBuy: MutableRefObject<HTMLDivElement | null>
  fallHost: MutableRefObject<HTMLDivElement | null>
  poof: MutableRefObject<HTMLDivElement | null>
}

/**
 * The manure shovelling animation, rendered inline above the trade summary.
 * It replaces the sold/received token pair: the buckets carry the from/to
 * tokens, the header strip carries the labels and the amounts sit under
 * each bucket.
 */
export function HaulStage({ sellToken, buyToken, sellAmount, buyAmount }: HaulStageProps): JSX.Element {
  const refs = {
    stage: useRef<HTMLDivElement | null>(null),
    stageWrap: useRef<HTMLDivElement | null>(null),
    batchNote: useRef<HTMLDivElement | null>(null),
    shovel: useRef<HTMLDivElement | null>(null),
    fillSell: useRef<HTMLDivElement | null>(null),
    fillBuy: useRef<HTMLDivElement | null>(null),
    labelBuy: useRef<HTMLDivElement | null>(null),
    fallHost: useRef<HTMLDivElement | null>(null),
    poof: useRef<HTMLDivElement | null>(null),
  }
  const { stage, stageWrap, batchNote, shovel, fillSell, fillBuy, labelBuy, fallHost, poof } = refs
  const flyElsRef = useRef<(HTMLDivElement | null)[]>([])

  useScaleStage(stage, stageWrap)
  useHaulAnimation(refs)
  useFlyWander(flyElsRef)

  return (
    <div className="dung-haul-inline dung-scope" role="status">
      <div className="dung-stage-wrap" ref={stageWrap}>
        <div className="dung-stage" ref={stage}>
          <div className="dung-batch-note" ref={batchNote}>
            Batch #420 — spreading…
          </div>
          <div className="dung-ground" />
          <div className="dung-bucket">
            <div className="dung-bucket-body">
              <div className="dung-bucket-fill" ref={fillSell} />
            </div>
            <div className="dung-bucket-rim" />
            <div className="dung-bucket-label">
              {sellToken && <TokenLogo token={sellToken} size={15} hideNetworkBadge />}
              <span>{shortSymbol(sellToken?.symbol || 'PILE')}</span>
            </div>
          </div>
          <div className="dung-bucket dung-bucket-right">
            <div className="dung-bucket-body">
              <div className="dung-bucket-fill" ref={fillBuy} />
            </div>
            <div className="dung-bucket-rim" />
            <div className="dung-bucket-label" ref={labelBuy}>
              {buyToken && <TokenLogo token={buyToken} size={15} hideNetworkBadge />}
              <span>{shortSymbol(buyToken?.symbol || 'DUNG')}</span>
            </div>
            <div className="dung-fall-host" ref={fallHost} />
            <div className="dung-poof" ref={poof}>
              💨
            </div>
          </div>
          <div className="dung-shovel" ref={shovel}>
            <ShovelSvg />
            <div className="dung-cargo dung-cargo-1" />
            <div className="dung-cargo dung-cargo-2" />
            <div className="dung-cargo dung-cargo-3" />
          </div>
          <FlySlot className="dung-fly dung-fly-1" flyElsRef={flyElsRef} index={0} />
          <FlySlot className="dung-fly dung-fly-2" flyElsRef={flyElsRef} index={1} />
          <div className="dung-haul-caption dung-haul-caption-left">
            <span className="dung-haul-caption-label">sold</span>
            {sellAmount && <span className="dung-haul-caption-amount">{sellAmount}</span>}
          </div>
          <div className="dung-haul-mid-arrow" aria-hidden="true">
            ➜
          </div>
          <div className="dung-haul-caption dung-haul-caption-right">
            <span className="dung-haul-caption-label">received</span>
            {buyAmount && <span className="dung-haul-caption-amount">{buyAmount}</span>}
          </div>
        </div>
      </div>
    </div>
  )
}

function FlySlot({ className, flyElsRef, index }: FlySlotProps): JSX.Element {
  return (
    <div
      className={className}
      ref={(el) => {
        flyElsRef.current[index] = el
      }}
    >
      <FlySvg />
    </div>
  )
}

/**
 * Same fly as the barnyard background: dark body, pale wings,
 * jittering with steps() motion.
 */
function FlySvg(): JSX.Element {
  return (
    <svg width="20" height="15" viewBox="-29 -27 20 15" aria-hidden="true">
      <ellipse cx="-20" cy="-20" rx="3.5" ry="4.5" fill="#111" />
      <ellipse cx="-24" cy="-23" rx="4" ry="2" fill="#e0f7fa" opacity="0.8" />
      <ellipse cx="-16" cy="-23" rx="4" ry="2" fill="#e0f7fa" opacity="0.8" />
    </svg>
  )
}

const rand = (min: number, max: number): number => min + Math.random() * (max - min)

function shortSymbol(symbol: string): string {
  return symbol.length > 7 ? `${symbol.slice(0, 6)}…` : symbol
}

function ShovelSvg(): JSX.Element {
  return (
    <svg viewBox="0 0 46 140" width="46" height="140" aria-hidden="true">
      <rect x="20" y="4" width="6" height="84" rx="3" fill="#8a5a2b" />
      <rect x="17" y="2" width="12" height="8" rx="3" fill="#6d4522" />
      <rect x="15" y="84" width="16" height="6" rx="2" fill="#4d4d4d" />
      <path d="M6 90 H40 L36 122 Q23 134 10 122 Z" fill="#aeb6bf" />
      <path d="M6 90 H40 L39 97 H7 Z" fill="#8d97a1" />
    </svg>
  )
}

function useFlyWander(flyElsRef: MutableRefObject<(HTMLDivElement | null)[]>): void {
  useEffect(() => {
    const flies = flyElsRef.current
      .filter((el): el is HTMLDivElement => !!el)
      .map((el) => ({ el, x: 0, y: 0, tx: rand(-46, 46), ty: rand(-34, 22), speed: rand(28, 85) }))
    if (flies.length === 0) {
      return
    }

    let raf = 0
    let last = performance.now()

    const step = (now: number): void => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now

      flies.forEach((fly) => {
        const dx = fly.tx - fly.x
        const dy = fly.ty - fly.y
        const dist = Math.hypot(dx, dy)
        if (dist < 2) {
          fly.tx = rand(-46, 46)
          fly.ty = rand(-34, 22)
          fly.speed = rand(28, 85)
          return
        }
        fly.x += (dx / dist) * fly.speed * dt
        fly.y += (dy / dist) * fly.speed * dt
        fly.el.style.transform = `translate(${fly.x}px, ${fly.y}px)`
      })

      raf = requestAnimationFrame(step)
    }

    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [flyElsRef])
}

function useHaulAnimation(refs: HaulRefs): void {
  const { stage, stageWrap, batchNote, shovel, fillSell, fillBuy, labelBuy, fallHost, poof } = refs

  useEffect(() => {
    if (
      !stage.current ||
      !stageWrap.current ||
      !batchNote.current ||
      !shovel.current ||
      !fillSell.current ||
      !fillBuy.current ||
      !labelBuy.current ||
      !fallHost.current ||
      !poof.current
    ) {
      return
    }

    let cancelled = false
    const isCancelled = (): boolean => cancelled
    void runHaulAnimation(
      {
        batchNote: batchNote.current,
        shovel: shovel.current,
        fillSell: fillSell.current,
        fillBuy: fillBuy.current,
        labelBuy: labelBuy.current,
        fallHost: fallHost.current,
        poof: poof.current,
      },
      isCancelled,
    )

    return () => {
      cancelled = true
    }
    // the refs are stable for the life of the stage; run once on mount
  }, [stage, stageWrap, batchNote, shovel, fillSell, fillBuy, labelBuy, fallHost, poof])
}

function useScaleStage(
  stage: MutableRefObject<HTMLDivElement | null>,
  stageWrap: MutableRefObject<HTMLDivElement | null>,
): void {
  useEffect(() => {
    const stageEl = stage.current
    const wrapEl = stageWrap.current
    if (!stageEl || !wrapEl) return

    // keep the fixed-size stage fitting its host when the viewport (or the
    // confirm modal width) changes, not only on first mount
    const rescale = (): void => {
      if (stage.current && stageWrap.current) scaleStage(stage.current, stageWrap.current)
    }

    rescale()

    const host = wrapEl.parentElement
    const observer = host ? new ResizeObserver(rescale) : null
    if (observer && host) observer.observe(host)

    window.addEventListener('resize', rescale)

    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', rescale)
    }
  }, [stage, stageWrap])
}
