import type { Messages } from '@lingui/core'

import { compileMessage } from '@lingui/message-utils/compileMessage'
import { generateMessageId } from '@lingui/message-utils/generateMessageId'

/**
 * dung.fun brand overrides for the en-US catalog, keyed by the original msgid.
 * Values support ICU placeholders just like real catalog messages.
 * Keep this map as the only place where dung copy replaces upstream strings:
 * the .po catalogs must stay identical to upstream for merge-friendliness.
 */
const DUNG_MESSAGE_OVERRIDES: Record<string, string> = {
  'CoW Swap | The smartest way to trade cryptocurrencies': 'DUNG.FUN | THE #2 DEX IN DEFI',
  Swap: 'Scoop',
  'Trade tokens': 'Spread your pile',
  Limit: 'Stash',
  'Limit order': 'Stash order',
  'Set your own price': 'Wait for a ripe price',
  TWAP: 'Trickler',
  'Place orders with a time-weighted average price': 'Trickle your pile over time',
  'Connect wallet': 'Hitch wallet',
  'Connect Wallet': 'Hitch wallet',
  'Connect a wallet': 'Hitch a wallet',
  'Connecting...': 'Hitching...',
  'Wallet not connected': 'Wallet not hitched',
  'Enter an amount': 'Enter a load',
  'Confirm Swap': 'Confirm Scoop',
  'Swap anyway': 'Scoop anyway',
  'Order type': 'Haul type',
  'Select a token': 'Pick a crop',
  'Select token': 'Pick crop',
  Sell: 'Dump',
  Buy: 'Haul',
  From: 'From pile',
  To: 'To bucket',
  'You sell': 'You dump',
  Trade: 'Haul',
  Recipient: 'Deliver to',
  Surplus: 'Extra scoop',
  'Max. swap slippage': 'Max. spillage',
  'Order expires in': 'Order goes to seed in',
  "You don't have any orders at the moment.": 'The wheelbarrow is empty — no orders yet.',
  'Swap complete': 'Haul complete',
  'Share this win!': 'Share this haul',
  'Share this swap': 'Share this haul',
  'Share this tip!': 'Share this haul',
  'Solvers compete for every swap on @CoWSwap 🐮⚡\n\nStart swapping on swap.cow.fi':
    'Farmhands fight for every haul on dung.fun 🚜💩\n\nStart spreading at dung.fun',
  '{solverCount, plural, one {# solver competed for my swap on @CoWSwap.} few {# solvers competed for my swap on @CoWSwap.} many {# solvers competed for my swap on @CoWSwap.} other {# solvers competed for my swap on @CoWSwap.}} {winnerName} won 🐮⚡\n\nStart swapping on swap.cow.fi':
    '{solverCount, plural, one {# farmhand fought for my haul on dung.fun.} few {# farmhands fought for my haul on dung.fun.} many {# farmhands fought for my haul on dung.fun.} other {# farmhands fought for my haul on dung.fun.}} {winnerName} shovelled it home 🚜💩\n\nStart spreading at dung.fun',
  'Hey, I just got an extra {surplus} on @CoWSwap! 🐮💸\n\nStart swapping on swap.cow.fi':
    'My haul on dung.fun came with an extra scoop of {surplus} 🚜💩\n\nStart spreading at dung.fun',
  'Hey, I just saved an extra {surplus} on @CoWSwap! 🐮💸\n\nStart swapping on swap.cow.fi':
    'My haul on dung.fun saved me an extra scoop of {surplus} 🚜💩\n\nStart spreading at dung.fun',
  Solvers: 'Farmhands',
  'Winning solver': 'Winning farmhand',
  'Solver auction': 'Farmhand auction',
  '{solversLength, plural, one {# solver competed for your order} few {# solvers competed for your order} many {# solvers competed for your order} other {# solvers competed for your order}}':
    '{solversLength, plural, one {# farmhand competed for your order} few {# farmhands competed for your order} many {# farmhands competed for your order} other {# farmhands competed for your order}}',
  '{competedCount, plural, one {# solver competed} few {# solvers competed} many {# solvers competed} other {# solvers competed}}':
    '{competedCount, plural, one {# farmhand competed} few {# farmhands competed} many {# farmhands competed} other {# farmhands competed}}',
  '{total, plural, one {# solver} few {# solvers} many {# solvers} other {# solvers}}':
    '{total, plural, one {# farmhand} few {# farmhands} many {# farmhands} other {# farmhands}}',
  "Something went wrong. But don't worry! <0>CoW Swap solvers</0> are searching again for the best price for you.":
    "Something went wrong. But don't worry! <0>dung.fun farmhands</0> are searching again for the best price for you.",
  'CoW Swap has over 20 active solvers - more than any other exchange.':
    'dung.fun has over 20 active farmhands - more than any other exchange.',
  'Solvers included your order in a batch with other orders. There’s no separate gain to show.':
    'Farmhands included your order in a batch with other orders. There’s no separate gain to show.',
  'Solvers included your order in a batch with other orders. There was no offer for your order alone to compare, so there’s no separate gain to show.':
    'Farmhands included your order in a batch with other orders. There was no offer for your order alone to compare, so there’s no separate gain to show.',
  'You got at least the best price any solver offered for your order on its own. Bundled bids only count if every trader in the bundle gets a fair price.':
    'You got at least the best price any farmhand offered for your order on its own. Bundled bids only count if every trader in the bundle gets a fair price.',
  'Keep in mind a solver might already have included the order in a solution even if this cancellation is successful.':
    'Keep in mind a farmhand might already have included the order in a solution even if this cancellation is successful.',
  "CoW Swap's robust solver competition protects your slippage from being exploited by MEV bots.":
    "dung.fun's robust farmhand competition protects your slippage from being exploited by MEV bots.",
  'This {protocolFeeBps} BPS fee incentivizes solvers to find better prices for users. It is only applied if the trade is executed.':
    'This {protocolFeeBps} BPS fee incentivizes farmhands to find better prices for users. It is only applied if the trade is executed.',
  'When you swap (sell) <0/>, solvers handle the transaction by purchasing the required tokens, depositing them into the pool, and issuing LP tokens to you in return — all in a gas-less operation.':
    'When you swap (sell) <0/>, farmhands handle the transaction by purchasing the required tokens, depositing them into the pool, and issuing LP tokens to you in return — all in a gas-less operation.',
  '<0>CoW Swap solvers</0> are scanning liquidity sources across DeFi. The one that finds you the best price wins!':
    '<0>dung.fun farmhands</0> are scanning liquidity across DeFi. The one that finds you the best price wins!',
  'CoW Swap solvers search Uniswap, 1inch, Matcha, and more to find you the best price!':
    'dung.fun farmhands search Uniswap, 1inch, Matcha, and more to find you the best price!',
  'Your order was part of a Coincidence of Wants (CoW): solvers combined it with other traders’ orders in the same batch, and you got more than trading alone.':
    'Your order was part of a Coincidence of Wants (CoW): farmhands combined it with other traders’ orders in the same batch, and you got more than trading alone.',
  "Compares what you received with the best offer solvers made for your order alone, in the same auction. It's not compared with swapping right away or with your quote.":
    "Compares what you received with the best offer farmhands made for your order alone, in the same auction. It's not compared with swapping right away or with your quote.",

  // remaining CoW Swap self-references in the swap/stash/orders/bridge copy
  'Learn about surplus on CoW Swap': 'Learn about surplus on dung.fun',
  "If your order has not been filled by this date & time, it will expire. Don't worry - expirations and order placement are free on CoW Swap!":
    "If your order has not been filled by this date & time, it will expire. Don't worry - expirations and order placement are free on dung.fun!",
  'Limit orders on CoW Swap capture surplus - so if the price moves in your favor, you can get more than you asked for!':
    'Stash orders on dung.fun capture surplus - so if the price moves in your favor, you can get more than you asked for!',
  "On CoW Swap, you can set limit orders for balances you don't have yet.":
    "On dung.fun, you can set stash orders for balances you don't have yet.",
  'This bridge provider uses special receiver address to bridge funds. This address is deterministic for a quote and has been verified by CoW Swap.':
    'This bridge provider uses special receiver address to bridge funds. This address is deterministic for a quote and has been verified by dung.fun.',
  'Bridging deposit address is not verified! Please contact CoW Swap support!':
    'Bridging deposit address is not verified! Please contact dung.fun support!',
  'Please contact CoW Swap support!': 'Please contact dung.fun support!',
  'CoW Swap does not support all tokens. Some tokens use Token-2022 extensions, such as transfer fees, which do not operate optimally with CoW Protocol.<0>For more information, please refer to the <1>FAQ</1>.</0>':
    'dung.fun does not support all tokens. Some tokens use Token-2022 extensions, such as transfer fees, which do not operate optimally with CoW Protocol.<0>For more information, please refer to the <1>FAQ</1>.</0>',
  'CoW Swap does not support all tokens. Some tokens implement similar, but logically different ERC20 contract methods which do not operate optimally with CoW Protocol.<0>For more information, please refer to the <1>FAQ</1>.</0>':
    'dung.fun does not support all tokens. Some tokens implement similar, but logically different ERC20 contract methods which do not operate optimally with CoW Protocol.<0>For more information, please refer to the <1>FAQ</1>.</0>',
  'CoW Swap is the only token exchange that gets you extra tokens.':
    'dung.fun is the only token exchange that gets you extra tokens.',
  'CoW Swap 404 not found': 'dung.fun 404 not found',
  'Your limit price is {absoluteRateImpact}% lower than current market price. You could be selling your <0/> at a loss (although CoW Swap will always try to give you the best price regardless).':
    'Your limit price is {absoluteRateImpact}% lower than current market price. You could be selling your <0/> at a loss (although dung.fun will always try to give you the best price regardless).',
  "<0>Note:</0> {symbol} specifically requires 2 approval transactions. The first resets your spending cap to 0, and the second sets your desired spending cap. To avoid this in the future, set your spending cap to CoW Swap's recommended default amount.":
    "<0>Note:</0> {symbol} specifically requires 2 approval transactions. The first resets your spending cap to 0, and the second sets your desired spending cap. To avoid this in the future, set your spending cap to dung.fun's recommended default amount.",
  "Local device time is not accurate, CoW Swap most likely will not work correctly. Please adjust your device's time.":
    "Local device time is not accurate, dung.fun most likely will not work correctly. Please adjust your device's time.",
  'Choose a wallet to connect to CoW Swap': 'Choose a wallet to connect to dung.fun',
  'CoW Swap is limiting requests from this browser. Complete the check below to continue.':
    'dung.fun is limiting requests from this browser. Complete the check below to continue.',
  'You can avoid price impact on large trades by using TWAP orders on CoW Swap.':
    'You can avoid price impact on large trades by using TWAP orders on dung.fun.',
  'CoW Swap is the only exchange that matches Coincidences of Wants (CoWs): peer-to-peer swaps that save on settlement costs.':
    'dung.fun is the only exchange that matches Coincidences of Wants (CoWs): peer-to-peer swaps that save on settlement costs.',
  'CoW Swap uses a dedicated {accountProxyLabelString}, controlled only by you, to ensure smooooth bridging. Confirm the recipient address above is <0/>':
    'dung.fun uses a dedicated {accountProxyLabelString}, controlled only by you, to ensure smooooth bridging. Confirm the recipient address above is <0/>',
  'CoW Swap is live on {availableChainsText}. Switch the network toggle in the nav bar for quick, cheap transactions.':
    'dung.fun is live on {availableChainsText}. Switch the network toggle in the nav bar for quick, cheap transactions.',
  "Something went wrong and your order couldn't be executed with this batch. But don't worry! CoW Swap is already holding another competition for your order.":
    "Something went wrong and your order couldn't be executed with this batch. But don't worry! dung.fun is already holding another competition for your order.",
  'CoW Swap covers the Solana transaction fees and the deposits for the accounts your order needs.':
    'dung.fun covers the Solana transaction fees and the deposits for the accounts your order needs.',

  // subview copy that still spoke "swap"/"limit" instead of scoop/stash
  'Swap Settings': 'Scoop settings',
  'Swap Interface': 'Scoop interface',
  'Swap Expiration': 'Scoop expiration',
  'Want to try out limit orders?': 'Want to try out stash orders?',
  'Get started with limit orders': 'Get started with stash orders',
  'https:// list URL': 'https://your-list-url',
}

export function applyDungStringOverrides(messages: Messages): Messages {
  const overridden = { ...messages }
  const misses: string[] = []

  for (const [msgid, replacement] of Object.entries(DUNG_MESSAGE_OVERRIDES)) {
    const key = generateMessageId(msgid)
    if (key in overridden) {
      overridden[key] = compileMessage(replacement)
    } else {
      misses.push(msgid)
    }
  }

  if (misses.length) {
    console.warn(
      '[dung.fun] catalog overrides no longer match upstream msgids (rename or remove them):',
      misses.join(' | '),
    )
  }

  return overridden
}
