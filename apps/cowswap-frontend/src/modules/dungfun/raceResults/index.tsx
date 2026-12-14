import { ReactNode } from 'react'

import { Currency, CurrencyAmount } from '@cowprotocol/currency'
import { TokenAmount } from '@cowprotocol/ui'

import { SolverLogo } from 'common/pure/SolverLogo/SolverLogo.pure'
import { SolverCompetition } from 'common/types/soverCompetition'

import { Racer } from '../farmhands/racers'

import '../styles/dung.css'

export interface DungfunRaceResultsProps {
  racers: Racer[]
  solvers: SolverCompetition[]
  buyToken?: Currency
  winnerName?: string
}

interface RaceResultAmountProps {
  buyToken: Currency | undefined
  isWinner: boolean
  participant: boolean
  solver: SolverCompetition | undefined
  winnerBuyAmount: CurrencyAmount<Currency> | null
}

interface RaceResultRow {
  key: string
  name: string
  hue: number
  progress: number
  participant: boolean
  isWinner: boolean
  solver?: SolverCompetition
}

/**
 * The photo finish: the very lanes from the race slide, frozen where they
 * finished, with the solver results table on the same horizontal. Farmhands
 * that never bid on the order are shown broken down by the roadside.
 */
export function DungfunRaceResults({ racers, solvers, buyToken, winnerName }: DungfunRaceResultsProps): ReactNode {
  const rows = buildRows(racers, solvers, winnerName)
  if (rows.length === 0) {
    return null
  }

  const winner = solvers[0]
  const winnerBuyAmount = buyToken && winner ? getBidAmount(winner, buyToken) : null
  const participants = rows.filter((row) => row.participant).length

  return (
    <div className="dung-results dung-scope" role="status">
      <p className="dung-results-title">
        🏁 {participants === 1 ? '1 farmhand competed' : `${participants} farmhands competed`} for your order
      </p>
      <div className="dung-results-rows">
        {rows.map((row) => (
          <div className={rowClassName(row)} key={row.key}>
            <div className="dung-results-lane">
              <span
                className="dung-results-tractor"
                style={{
                  left: `${2 + Math.min(1, row.progress) * 80}%`,
                  filter: `hue-rotate(${row.hue}deg) saturate(1.3)`,
                }}
              >
                🚜
              </span>
              {!row.participant && <span className="dung-results-smoke">💨</span>}
              <span className="dung-finish">🏁</span>
            </div>
            <div className="dung-results-info">
              <SolverLogo solver={{ displayName: row.name, image: row.solver?.image }} size={20} />
              <b className="dung-results-name">
                {row.isWinner ? '🏆 ' : ''}
                {row.name}
              </b>
            </div>
            <div className="dung-results-amount">
              <RaceResultAmount
                buyToken={buyToken}
                isWinner={row.isWinner}
                participant={row.participant}
                solver={row.solver}
                winnerBuyAmount={winnerBuyAmount}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function buildRows(racers: Racer[], solvers: SolverCompetition[], winnerName: string | undefined): RaceResultRow[] {
  const winnerKey = (winnerName || displayName(solvers[0])).toLowerCase()
  const solversByName = new Map(solvers.map((solver) => [displayName(solver).toLowerCase(), solver]))

  const rows = racers.map((racer) => {
    const nameKey = racer.name.toLowerCase()
    const solver = solversByName.get(nameKey)

    return {
      key: racer.name,
      name: nameKey === winnerKey && winnerName ? winnerName : racer.name,
      hue: racer.hue,
      // frozen positions straight from the finished race slide; non-bidders
      // never made it past their breakdown spot
      progress: solver ? racer.progress : stallAt(racer.name),
      participant: !!solver,
      isWinner: nameKey === winnerKey,
      solver,
    }
  })

  // auction participants that never made it into the race lineup
  const rowKeys = new Set(rows.map((row) => row.key.toLowerCase()))
  solvers.forEach((solver, index) => {
    const name = displayName(solver)
    if (!rowKeys.has(name.toLowerCase())) {
      rows.push({
        key: solver.solver,
        name,
        hue: (index * 70) % 360,
        progress: 1,
        participant: true,
        isWinner: name.toLowerCase() === winnerKey,
        solver,
      })
    }
  })

  return sortRows(rows, solvers)
}

function displayName(solver: SolverCompetition | undefined): string {
  return solver?.displayName || solver?.solver || ''
}

function getBidAmount(solver: SolverCompetition, buyToken: Currency): CurrencyAmount<Currency> | null {
  const rawBuyAmount = solver.executedAmounts?.buy
  return rawBuyAmount ? CurrencyAmount.fromRawAmount(buyToken, rawBuyAmount) : null
}

function RaceResultAmount({
  buyToken,
  isWinner,
  participant,
  solver,
  winnerBuyAmount,
}: RaceResultAmountProps): ReactNode {
  if (!participant) {
    return <span className="dung-results-broke">broke down</span>
  }

  const buyAmount = buyToken && solver ? getBidAmount(solver, buyToken) : null

  if (isWinner && buyAmount) {
    return <TokenAmount amount={buyAmount} noTitle tokenSymbol={buyAmount.currency} />
  }

  const deltaAmount =
    winnerBuyAmount && buyAmount && winnerBuyAmount.greaterThan(buyAmount) ? winnerBuyAmount.subtract(buyAmount) : null

  return deltaAmount ? (
    <span className="dung-results-delta">
      −<TokenAmount amount={deltaAmount} noTitle tokenSymbol={deltaAmount.currency} />
    </span>
  ) : null
}

function rowClassName(row: RaceResultRow): string {
  const classes = ['dung-results-row']
  if (row.isWinner) classes.push('winner')
  if (!row.participant) classes.push('broken')
  return classes.join(' ')
}

// the winner leads the board, then the bidders keep the auction's own order
// (backend ranks solutions ascending, so lower index = more/better solutions),
// and the farmhands that never bid trail behind
function sortRows(rows: RaceResultRow[], solvers: SolverCompetition[]): RaceResultRow[] {
  const rankBySolver = new Map(solvers.map((solver, index) => [solver, index]))

  return [...rows].sort((a, b) => {
    if (a.isWinner !== b.isWinner) return a.isWinner ? -1 : 1

    const rankA = a.solver ? (rankBySolver.get(a.solver) ?? Number.MAX_SAFE_INTEGER) : Number.MAX_SAFE_INTEGER
    const rankB = b.solver ? (rankBySolver.get(b.solver) ?? Number.MAX_SAFE_INTEGER) : Number.MAX_SAFE_INTEGER
    if (rankA !== rankB) return rankA - rankB

    return a.key.localeCompare(b.key)
  })
}

function stallAt(name: string): number {
  let hash = 0
  for (const ch of name) {
    hash = (hash * 31 + ch.charCodeAt(0)) >>> 0
  }
  return 0.12 + (hash % 45) / 100
}
