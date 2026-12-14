import { baseGlobalStyles, Media, ThemeColorVars, ThemeColorVarsOverride, UI } from '@cowprotocol/ui'

import { createGlobalStyle, css } from 'styled-components/macro'

import { Z_INDEX } from './consts'

const DUNG_GLOBAL_STYLES = css`
  /* dung.fun brand: Comic Neue, everything lowercase except the logo wordmark */
  :root {
    ${UI.FONT_FAMILY_PRIMARY}: 'Comic Neue', 'Comic Sans MS', 'Chalkboard SE', system-ui, sans-serif;
  }

  * {
    text-transform: lowercase !important;
  }

  /* Solana Base58 (and EVM checksummed) addresses are case-sensitive: never
     lowercase what the user types or what is rendered as an address */
  input,
  textarea {
    text-transform: none !important;
  }

  svg text,
  svg tspan {
    text-transform: uppercase !important;
  }
`

export const ThemedGlobalStyle = createGlobalStyle`
  ${ThemeColorVars}
  ${baseGlobalStyles}
  ${process.env['REACT_APP_BRAND'] === 'dungfun' ? DUNG_GLOBAL_STYLES : ''}

  ::selection {
    background: var(${UI.COLOR_PRIMARY});
    color: var(${UI.COLOR_BUTTON_TEXT});
  }

  html {
    font-family: var(${UI.FONT_FAMILY_PRIMARY});
    font-size: 16px;
    font-variant: none;
    font-variant-ligatures: none;
    text-rendering: optimizeLegibility;
    -webkit-tap-highlight-color: rgba(0, 0, 0, 0);
    color: var(${UI.COLOR_TEXT_PAPER});
    background-color: ${({ theme }) => (theme.isWidget ? 'transparent' : `var(${UI.COLOR_CONTAINER_BG_02})`)};
  }

  body {
    background: transparent;
    min-height: ${({ theme }) => (theme.isWidget ? 'auto' : '100vh')};

    /*
     * Preserve the safe body inheritance boundary used before the Inter migration.
     * Otherwise Inter-specific ss/cv tags can select unrelated glyphs in another font.
     */
    font-feature-settings:
      'liga' off,
      'kern' on;

    /* Keep the lock on <body>; making <html> an overflow container shifts sticky mobile controls. */
    &.noScroll {
      overflow: hidden;
    }
  }

  // TODO: Can be removed once we control this component
  // Must stay at/above Dialog (1060) so Reach modals are not covered by Base UI overlays
  [data-reach-dialog-overlay] {
    z-index: ${Z_INDEX.modal} !important;

    ${Media.upToMedium()} {
      top: 0 !important;
      bottom: 0 !important;
    }
  }

  // Match AppKit overlay dim to dialog/drawer backdrops (inherits into w3m-modal shadow DOM).
  w3m-modal {
    --apkt-tokens-theme-overlay: color-mix(
      in srgb,
      var(${UI.MODAL_BACKDROP}) var(${UI.MODAL_BACKDROP_OPACITY}),
      transparent
    );
  }

  // Walletconnect V2 mobile override
  body #wcm-modal.wcm-overlay {
    ${Media.upToSmall()} {
      align-items: flex-start;
    }

    a {
      text-decoration: none;

      :hover {
        text-decoration: underline;
      }
    }
  }
`

export const CustomThemeColorVars = createGlobalStyle`
  ${ThemeColorVarsOverride}
`
