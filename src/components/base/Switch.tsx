import clsx from 'clsx'
import styles from './Switch.module.css'

/**
 * 开关。胶囊轨道 + 圆形滑块，与 DeepSeek 官方控件的圆角语言一致。
 * 按住时只做极轻微的收缩，不加光晕 —— 开关是高频点击的控件，夸张的反馈会很快变腻。
 */
export const Switch = ({
  checked,
  onChange,
  disabled,
  label,
}: {
  checked: boolean
  onChange: (next: boolean) => void
  disabled?: boolean
  label?: string
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    disabled={disabled}
    className={clsx(styles.switch, checked && styles.checked)}
    onClick={() => onChange(!checked)}
  >
    <span className={styles.thumb} />
  </button>
)
