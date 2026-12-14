// On each Pending, Expired, Fulfilled order action a corresponding sound is dispatched

import { isAnyOf } from '@reduxjs/toolkit'
import { AnyAction, Dispatch, Middleware, MiddlewareAPI } from 'redux'

import { getCowSoundError, getCowSoundSend, getCowSoundSuccess, isFartcoin, SoundBuyToken } from 'modules/sounds'

import { AppState } from '../../index'
import { AddPendingOrderParams, BatchOrdersUpdateParams, FulfillOrdersBatchParams, UpdateOrderParams } from '../actions'
import * as OrderActions from '../actions'
import { getOrderByIdFromState } from '../helpers'
import { OrdersState } from '../reducer'

// action syntactic sugar
// const isSingleOrderChangeAction = isAnyOf(OrderActions.addPendingOrder)
const isPendingOrderAction = isAnyOf(OrderActions.addPendingOrder)
const isUpdateOrderAction = isAnyOf(OrderActions.updateOrder)
const isBatchOrderAction = isAnyOf(
  OrderActions.fulfillOrdersBatch,
  OrderActions.expireOrdersBatch,
  OrderActions.cancelOrdersBatch,
  OrderActions.preSignOrders,
)
const isBatchFulfillOrderAction = isAnyOf(OrderActions.fulfillOrdersBatch)
const isBatchExpireOrderAction = isAnyOf(OrderActions.expireOrdersBatch)
const isBatchCancelOrderAction = isAnyOf(OrderActions.cancelOrdersBatch)
// const isBatchPresignOrders = isAnyOf(OrderActions.preSignOrders)

interface OrderSound {
  type: OrderSoundType
  buyToken?: SoundBuyToken
}

type OrderSoundType = 'SEND' | 'SUCCESS' | 'ERROR'

export const soundMiddleware: Middleware<Record<string, unknown>, AppState> = (store) => (next) => (action) => {
  const result = next(action)

  if (isBatchOrderAction(action)) {
    const { chainId } = action.payload
    const orders = store.getState().orders[chainId]

    // no orders were executed/expired
    if (!orders) {
      return result
    }

    const updatedElements = isBatchFulfillOrderAction(action)
      ? action.payload.orders.map(({ uid }) => uid)
      : action.payload.ids
    // no orders were executed/expired
    if (updatedElements.length === 0) {
      return result
    }
  }

  const orderSound = getOrderSound(action, store)

  if (orderSound) {
    playOrderSound(orderSound)
  }

  return result
}

function _getFulfilledBuyToken({ chainId, orders }: FulfillOrdersBatchParams): SoundBuyToken | undefined {
  return orders.map((order) => ({ chainId, address: order.buyToken })).find(isFartcoin)
}

function _getUpdatedOrderSound(payload: UpdateOrderParams): OrderSound | undefined {
  if (!payload.order.isHidden) {
    // Trigger COW sound when an order is being updated to a non-hidden state
    return { type: 'SEND', buyToken: payload.order.outputToken }
  }
  return undefined
}

function _shouldPlayExpiredOrderSound(
  payload: BatchOrdersUpdateParams,
  store: MiddlewareAPI<Dispatch<AnyAction>, { orders: OrdersState }>,
): boolean {
  const { chainId, ids } = payload
  const orders = store.getState().orders[chainId]

  // Only play COW sound if there's at least one order expired which wasn't hidden
  return ids.some((id) => {
    const order = getOrderByIdFromState(orders, id)?.order
    return order && !order.isHidden
  })
}

function _shouldPlayPendingOrderSound(payload: AddPendingOrderParams): boolean {
  // Only play COW sound if added pending order is not hidden
  return !payload.order.isHidden
}

function getCowSound(type: OrderSoundType, buyToken: SoundBuyToken | undefined): HTMLAudioElement {
  if (type === 'SEND') return getCowSoundSend(buyToken)
  if (type === 'SUCCESS') return getCowSoundSuccess(buyToken)
  return getCowSoundError()
}

function getOrderSound(
  action: AnyAction,
  store: MiddlewareAPI<Dispatch<AnyAction>, { orders: OrdersState }>,
): OrderSound | undefined {
  if (isPendingOrderAction(action)) {
    return _shouldPlayPendingOrderSound(action.payload)
      ? { type: 'SEND', buyToken: action.payload.order.outputToken }
      : undefined
  }

  if (isBatchFulfillOrderAction(action)) {
    return { type: 'SUCCESS', buyToken: _getFulfilledBuyToken(action.payload) }
  }

  if (isBatchExpireOrderAction(action)) {
    return _shouldPlayExpiredOrderSound(action.payload, store) ? { type: 'ERROR' } : undefined
  }

  if (isBatchCancelOrderAction(action)) {
    return { type: 'ERROR' }
  }

  if (isUpdateOrderAction(action)) {
    return _getUpdatedOrderSound(action.payload)
  }

  return undefined
}

function playOrderSound({ type, buyToken }: OrderSound): void {
  if (process.env['REACT_APP_BRAND'] === 'dungfun') {
    // dung.fun replaces the cow sounds with the barn synth; the lazy import keeps
    // the dungfun module out of cowswap bundles
    void import('modules/dungfun/lib/dungSounds').then(({ dungSounds }) => {
      if (type === 'SEND') return dungSounds.gunshot()
      if (type === 'SUCCESS') return dungSounds.win()
      return dungSounds.sad()
    })
    return
  }

  getCowSound(type, buyToken)
    ?.play()
    .catch((e) => {
      console.error('🐮 Moooooo sound cannot be played', e)
    })
}
