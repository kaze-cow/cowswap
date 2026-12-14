import { useAtomValue } from 'jotai'
import { ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { safeShortenAddress } from '@cowprotocol/common-utils'
import { SolverInfo } from '@cowprotocol/core'
import { CompetitionOrderStatus, getAddressKey, SupportedChainId } from '@cowprotocol/cow-sdk'
import { Currency, CurrencyAmount } from '@cowprotocol/currency'
import { useWalletInfo } from '@cowprotocol/wallet'

import { OrderStatus, PENDING_STATES } from 'legacy/state/orders/actions'
import { useOrder } from 'legacy/state/orders/hooks'

import { buildSolverCompetition, OrderSubmittedContent, ordersProgressBarStateAtom } from 'modules/orderProgressBar'
import { useTradeConfirmState } from 'modules/trade'

import { getOrderCompetitionStatus } from 'api/cowProtocol/api'
import { useSolversInfoByAddress } from 'common/hooks/useSolversInfoByAddress'

import { FarmhandsRaceCard, RaceOrderState } from '../farmhands'
import { buildRacers, Racer } from '../farmhands/racers'
import { HaulStage } from '../haul/HaulStage'
import { DungfunRaceResults } from '../raceResults'

import '../styles/dung.css'

// the competition endpoint can lag right behind the fill; poke it a few times
const WINNER_LOOKUP_ATTEMPTS = 4
const WINNER_LOOKUP_RETRY_MS = 1500
// let the winner moment breathe before the summary takes over the window
const WINNER_MOMENT_MS = 1600

interface DungfunOrderStatusProps {
  onDismiss(): void
}

interface RaceWinnerLookupParams {
  chainId: SupportedChainId
  orderId: string | null
  orderStatus: OrderStatus | undefined
  solversInfoByAddress: Record<string, SolverInfo>
}

/**
 * dung.fun replacement for the standard submitted-order screen:
 * - order in flight → the farmhands (real solvers) race inside the confirmation window
 * - order filled → the race completes itself once the settlement lands, declares the
 *   real auction winner, then releases the trade summary in the same window with the
 *   shovel haul animation carrying the sold/received tokens
 * - order cancelled/expired → the standard status content takes over
 */
export function DungfunOrderStatus({ onDismiss }: DungfunOrderStatusProps): ReactNode {
  const { chainId } = useWalletInfo()
  const { transactionHash } = useTradeConfirmState()
  const order = useOrder({ chainId, id: transactionHash || undefined })
  const solversInfoByAddress = useSolversInfoByAddress(chainId)

  const { winnerName, winnerReady } = useRaceWinnerLookup({
    chainId,
    orderId: transactionHash,
    orderStatus: order?.status,
    solversInfoByAddress,
  })

  const [summaryReleased, setSummaryReleased] = useState(false)
  const releaseTimer = useRef<number | undefined>(undefined)

  const ordersProgressState = useAtomValue(ordersProgressBarStateAtom)
  const apiSolverCompetition = transactionHash ? ordersProgressState[transactionHash]?.solverCompetition : undefined
  const auctionSolvers = useMemo(
    () => buildSolverCompetition(apiSolverCompetition, solversInfoByAddress),
    [apiSolverCompetition, solversInfoByAddress],
  )

  const orderState = deriveRaceOrderState(order?.status)

  const handleRaceComplete = useCallback(() => {
    window.clearTimeout(releaseTimer.current)
    releaseTimer.current = window.setTimeout(() => setSummaryReleased(true), WINNER_MOMENT_MS)
  }, [])

  useEffect(() => {
    if (orderState === 'ended') {
      // no theatre for dead orders: let the standard cancelled/expired content show
      window.clearTimeout(releaseTimer.current)
      setSummaryReleased(true)
    }
  }, [orderState])

  useEffect(() => () => window.clearTimeout(releaseTimer.current), [])

  const racerNames = useMemo(() => {
    const unique = new Set(Object.values(solversInfoByAddress).map(({ displayName }) => displayName))
    return [...unique]
  }, [solversInfoByAddress])

  // one lineup per order: the race slide and the results board share these
  // exact racer objects, so the frozen positions carry over between them
  const [racers] = useState<Racer[]>(() => buildRacers(racerNames))

  let statusContent: ReactNode
  if (!order || orderState === 'ended') {
    statusContent = undefined
  } else if (summaryReleased) {
    statusContent = (
      <>
        <HaulStage
          sellToken={order.inputToken}
          buyToken={order.outputToken}
          sellAmount={describeHaulAmount(
            order.apiAdditionalInfo?.executedSellAmount,
            order.inputToken,
            order.sellAmount,
          )}
          buyAmount={describeHaulAmount(order.apiAdditionalInfo?.executedBuyAmount, order.outputToken, order.buyAmount)}
        />
        {winnerName && <DungfunWinnerBanner winnerName={winnerName} />}
        <DungfunRaceResults
          racers={racers}
          solvers={auctionSolvers}
          buyToken={order.outputToken}
          winnerName={winnerName}
        />
      </>
    )
  } else {
    statusContent = (
      <FarmhandsRaceCard
        racers={racers}
        orderState={orderState}
        winnerName={winnerName}
        winnerReady={winnerReady}
        onRaceComplete={handleRaceComplete}
      />
    )
  }

  const deferFinishedStep = !!order && orderState !== 'ended' && !summaryReleased

  return (
    <OrderSubmittedContent
      onDismiss={onDismiss}
      statusContent={statusContent}
      deferFinishedStep={deferFinishedStep}
      hideTokenPair
      hideAuctionResult
      hideRandomBenefit
    />
  )
}

function deriveRaceOrderState(status: OrderStatus | undefined): RaceOrderState {
  if (!status || PENDING_STATES.includes(status)) {
    return 'pending'
  }
  return status === OrderStatus.FULFILLED ? 'fulfilled' : 'ended'
}

function describeHaulAmount(
  executedRawAmount: string | undefined,
  token: Currency | undefined,
  fallbackRawAmount: string | undefined,
): string | undefined {
  const rawAmount = executedRawAmount || fallbackRawAmount
  if (!rawAmount || !token) {
    return undefined
  }

  const amount = CurrencyAmount.fromRawAmount(token, rawAmount)
  // the api can briefly report zero executed amounts before the settlement
  // lands — hide the caption rather than flash a wrong value
  if (amount.equalTo(0)) {
    return undefined
  }

  return `${amount.toSignificant(6)} ${token.symbol || ''}`.trim()
}

function DungfunWinnerBanner({ winnerName }: { winnerName: string }): ReactNode {
  return (
    <div className="dung-race-winner dung-scope" role="status">
      🏆 <b>{winnerName}</b> hauled your pile!
    </div>
  )
}

function pickWinnerAddress(entries: NonNullable<CompetitionOrderStatus['value']>): string | undefined {
  // the backend sorts solutions ascending by score, so the winner is the last entry
  // that actually executed this order
  for (let i = entries.length - 1; i >= 0; i--) {
    const entry = entries[i]
    if (entry?.solver && entry.executedAmounts) {
      return entry.solver
    }
  }
  return undefined
}

function useRaceWinnerLookup(params: RaceWinnerLookupParams): { winnerName: string | undefined; winnerReady: boolean } {
  const { chainId, orderId, orderStatus, solversInfoByAddress } = params
  const [winnerName, setWinnerName] = useState<string | undefined>()
  const [winnerReady, setWinnerReady] = useState(false)

  useEffect(() => {
    if (orderStatus !== OrderStatus.FULFILLED || !orderId) {
      return
    }

    let cancelled = false
    let attempt = 0

    const lookupWinner = (): void => {
      if (cancelled) return
      getOrderCompetitionStatus(chainId, orderId)
        .then((status) => {
          if (cancelled) return
          const winnerAddress = status?.value && pickWinnerAddress(status.value)
          if (winnerAddress) {
            const solverInfo = solversInfoByAddress[getAddressKey(winnerAddress)]
            setWinnerName(solverInfo ? solverInfo.displayName : safeShortenAddress(winnerAddress))
            setWinnerReady(true)
          } else if (attempt < WINNER_LOOKUP_ATTEMPTS) {
            attempt++
            window.setTimeout(lookupWinner, WINNER_LOOKUP_RETRY_MS)
          } else {
            setWinnerReady(true)
          }
        })
        .catch(() => setWinnerReady(true))
    }

    lookupWinner()
    return () => {
      cancelled = true
    }
  }, [chainId, orderId, orderStatus, solversInfoByAddress])

  return { winnerName, winnerReady }
}
