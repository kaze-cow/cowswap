import type { Colors } from '@cowprotocol/ui'

/**
 * dung.fun palette overrides applied on top of baseTheme('dark').
 * Keys without an override inherit the CoW dark-mode defaults.
 */
export const DUNG_THEME_COLORS: Partial<Colors> = {
  primary: '#e3a83c',
  background: '#160e07',
  paper: '#20140a',
  paperCustom: '#2b1b0e',
  paperDarkerCustom: '#1a1109',
  paperDarkestCustom: '#120b05',
  buttonTextCustom: '#241503',
  text: '#f5ecd9',
  text1: '#f5ecd9',
  text4: '#d9c7a6',
  disabledText: '#b3a07d',
  border: '#5a3b1e',
  border2: '#3b2613',
  disabled: '#3b2613',
  bg2: '#2b1b0e',
  bg3: '#160e07',
  bg5: '#0f0904',
  bg8: '#33200f',
  blueShade: '#1a1109',
  blueShade3: '#120b05',
  blue1: '#2b1b0e',
  blue2: '#33200f',
  danger: '#f44336',
  error: '#eb3030',
  alert: '#e0763d',
  warning: '#e3a83c',
  success: '#8bb84f',
  green1: '#8bb84f',
  // CoW dark defaults below would leak the blue/indigo default theme into the
  // dung UI, so they are remapped to the barn palette
  info: '#e3a83c',
  grey1: '#9d8a6b',
  white: '#f5ecd9',
  alert2: '#e3a83c',
  orange: '#e0763d',
  yellow3: '#e3a83c',
  blueDark2: '#5a3b1e',
  gradient1: 'linear-gradient(145deg, #2b1b0e, #0f0904)',
  gradient2:
    'linear-gradient(250deg, rgba(224, 118, 61, 0.08) 10%, rgba(139, 184, 79, 0.08) 50%, rgba(139, 184, 79, 0.08) 100%)',
}

/**
 * MenuBar surface colors for dung builds. The AppMenu hardcodes CoW indigo/black
 * props for dark mode; without these the header dropdowns and the mobile nav
 * drawer keep the default CoW look.
 */
export const DUNG_MENU_BAR_COLORS = {
  activeBackgroundDark: '#3b2613',
  activeFillDark: '#f6c551',
  bgColorDark: 'rgb(245 236 217 / 7%)',
  bgDropdownColorDark: '#20140a',
  colorDark: '#f5ecd9',
  defaultFillDark: 'rgb(245 236 217 / 55%)',
  hoverBackgroundDark: '#2b1b0e',
} as const
