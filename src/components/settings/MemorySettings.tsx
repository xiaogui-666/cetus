import { useState } from 'react'
import { BorderBeam } from 'border-beam'
import { useTheme } from '../../app/theme.js'
import { useTranslate } from '../../i18n/index.js'
import { setMemoryEnabled, useSettings } from '../../services/settings.js'
import { addMemory, clearMemories, removeMemory, useMemories } from '../../services/memory.js'
import { Button } from '../base/Button.js'
import { Switch } from '../base/Switch.js'
import { IconCloseFill14 } from '../base/icons.js'
import styles from './MemorySettings.module.css'

/**
 * Beta 记忆功能：默认关闭，用户手动开启后模型才会拿到 remember 工具。
 *
 * 关闭时连列表一起收起 —— 开关的意义就是「我不要这个功能」，这时再摆一屏
 * 记忆条目只会让人困惑。
 */
export const MemorySettings = () => {
  const t = useTranslate()
  const theme = useTheme()
  const enabled = useSettings((state) => state.memoryEnabled)
  const items = useMemories((state) => state.items)
  const [draft, setDraft] = useState('')

  const submit = () => {
    if (!draft.trim()) {
      return
    }
    addMemory(draft)
    setDraft('')
  }

  return (
    <div className={styles.block}>
      <div className={styles.row}>
        <div className={styles.text}>
          <div className={styles.label}>
            {t('settingsMemory')}
            <span className={styles.beta}>{t('settingsMemoryBeta')}</span>
          </div>
          <div className={styles.description}>{t('settingsMemoryDescription')}</div>
        </div>
        <Switch checked={enabled} onChange={setMemoryEnabled} label={t('settingsMemory')} />
      </div>
      {enabled ? (
        // Beta 功能用流光描边标识；参数刻意调淡，提示「这是新的」而不是抢走注意力
        <BorderBeam
          active
          borderRadius={16}
          colorVariant="ocean"
          theme={theme}
          duration={4}
          brightness={0.85}
          className={styles.beam}
        >
          <div className={styles.panel}>
          <div className={styles.add}>
            <input
              className={styles.input}
              value={draft}
              placeholder={t('settingsMemoryAddPlaceholder')}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  submit()
                }
              }}
            />
            <Button size="s" onClick={submit} disabled={!draft.trim()}>
              {t('settingsMemoryAdd')}
            </Button>
          </div>
          {items.length === 0 ? (
            <div className={styles.empty}>{t('settingsMemoryEmpty')}</div>
          ) : (
            <>
              <ul className={styles.list}>
                {items.map((item) => (
                  <li key={item.id} className={styles.item}>
                    <span className={styles.content}>{item.content}</span>
                    <button
                      type="button"
                      className={styles.remove}
                      aria-label={t('settingsMemoryRemove')}
                      onClick={() => removeMemory(item.id)}
                    >
                      <IconCloseFill14 />
                    </button>
                  </li>
                ))}
              </ul>
              <div className={styles.clear}>
                <Button size="s" variant="dangerOutlined" onClick={clearMemories}>
                  {t('settingsMemoryClear')}
                </Button>
              </div>
            </>
          )}
          </div>
        </BorderBeam>
      ) : null}
    </div>
  )
}
