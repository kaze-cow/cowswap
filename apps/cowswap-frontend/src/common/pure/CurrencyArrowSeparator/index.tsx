import { ReactNode, Suspense, lazy } from 'react'

import { isInjectedWidget } from '@cowprotocol/common-utils'
import { CowLoadingIcon } from '@cowprotocol/ui'

import * as styledEl from './styled'

// dung.fun icon module is lazy-imported so it stays out of cowswap builds (same pattern as the AppContainer dung layers)
const DungLoadingIcon =
  process.env['REACT_APP_BRAND'] === 'dungfun'
    ? lazy(() => import('common/brand/dungLoadingIcon').then((m) => ({ default: m.DungLoadingIcon })))
    : null

export interface CurrencyArrowSeparatorProps {
  isLoading: boolean
  disabled?: boolean
  hasSeparatorLine?: boolean
  isCollapsed?: boolean
  isDarkMode?: boolean
  onSwitchTokens(): void
}

export function CurrencyArrowSeparator({
  isLoading,
  onSwitchTokens,
  isCollapsed = true,
  hasSeparatorLine,
  disabled = false,
  isDarkMode = false,
}: CurrencyArrowSeparatorProps): ReactNode {
  const isInjectedWidgetMode = isInjectedWidget()

  return (
    <styledEl.Box
      id="currency-arrow-separator"
      data-isLoading={isLoading ? true : undefined}
      isCollapsed={isCollapsed}
      hasSeparatorLine={hasSeparatorLine}
    >
      <styledEl.LoadingWrapper type="button" $isLoading={isLoading} disabled={disabled} onClick={onSwitchTokens}>
        {!isInjectedWidgetMode && isLoading ? (
          DungLoadingIcon ? (
            <Suspense fallback={null}>
              <DungLoadingIcon size={26} />
            </Suspense>
          ) : (
            <CowLoadingIcon size={26} isDarkMode={isDarkMode} />
          )
        ) : (
          <styledEl.ArrowDownIcon disabled={disabled} />
        )}
      </styledEl.LoadingWrapper>
    </styledEl.Box>
  )
}
