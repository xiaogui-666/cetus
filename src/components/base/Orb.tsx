import { ThinkingOrb, type OrbSize, type OrbState } from 'thinking-orbs'
import { useTheme } from '../../app/theme.js'

/**
 * 思考指示球。
 *
 * thinking-orbs 的 theme 只认 `data-theme` 属性或 prefers-color-scheme，
 * 而本站的主题由用户设置决定（手动选择优先于系统），因此在这里统一
 * 用 useTheme 的结果显式传入，避免深浅色错位。
 */
export const Orb = ({
  state,
  size = 20,
  paused,
}: {
  state: OrbState
  size?: OrbSize
  paused?: boolean
}) => {
  const theme = useTheme()
  return (
    <ThinkingOrb
      state={state}
      size={size}
      theme={theme}
      paused={paused}
      aria-hidden
      style={{ display: 'block' }}
    />
  )
}
