import { create } from 'zustand'
import type { TtsVoice } from './api/speech.js'
import { normalizeLocation, type UserLocation } from './location.js'

export type Locale = 'zh-CN' | 'en-US'

/** 主题偏好；默认跟随系统 */
export type ThemePreference = 'light' | 'dark' | 'system'

/** 深度思考强度，对应 API 的 thinking.level */
export type ThinkingLevel = 'low' | 'medium' | 'high'

/** 档位顺序，UI 按这个数组渲染刻度 */
export const THINKING_LEVELS: ThinkingLevel[] = ['low', 'medium', 'high']

/** 本机设置，存 localStorage：API Key、语言、主题、位置、朗读音色、深度思考与智能搜索开关、侧边栏收起状态、用户称呼 */
type Settings = {
  apiKey: string | null
  userName: string
  locale: Locale
  themePreference: ThemePreference
  location: UserLocation | null
  ttsVoice: TtsVoice
  thinking: boolean
  thinkingLevel: ThinkingLevel
  search: boolean
  siderCollapsed: boolean
  /** 新对话默认使用的模型 id；null 时取当前供应商的第一个模型 */
  model: string | null
  /** 生成会话标题用的模型；null 时跟随回复所用的模型 */
  titleModel: string | null
  /** 语音识别与朗读用的供应商 id；null 时跟随当前对话供应商 */
  speechProviderId: string | null
  /** Beta：开启后模型可以通过工具记住用户信息；默认关闭，须手动开启 */
  memoryEnabled: boolean
}

const KEYS = {
  apiKey: 'chat-demo:api-key',
  userName: 'chat-demo:user-name',
  locale: 'chat-demo:locale',
  location: 'chat-demo:location',
  themePreference: 'chat-demo:theme-preference',
  ttsVoice: 'chat-demo:tts-voice',
  thinking: 'chat-demo:thinking',
  thinkingLevel: 'chat-demo:thinking-level',
  search: 'chat-demo:search',
  siderCollapsed: 'chat-demo:sider-collapsed',
  model: 'chat-demo:model',
  titleModel: 'chat-demo:title-model',
  speechProviderId: 'chat-demo:speech-provider',
  memoryEnabled: 'chat-demo:memory-enabled',
} as const

const read = (key: string) => {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

const write = (key: string, value: string | null) => {
  try {
    if (value === null) {
      localStorage.removeItem(key)
    } else {
      localStorage.setItem(key, value)
    }
  } catch {
    // 存储不可用时只在内存中生效
  }
}

/** 位置选择模式跟随浏览器语言，与应用内选择的界面语言无关。 */
export const isChineseBrowser = (): boolean =>
  (typeof navigator === 'undefined' ? 'zh' : navigator.language).toLowerCase().startsWith('zh')

const initialLocale = (): Locale => {
  const saved = read(KEYS.locale)
  if (saved === 'zh-CN' || saved === 'en-US') {
    return saved
  }
  return isChineseBrowser() ? 'zh-CN' : 'en-US'
}

const initialLocation = (): UserLocation | null => {
  try {
    const location = normalizeLocation(JSON.parse(read(KEYS.location) ?? 'null'))
    if (!location) {
      return null
    }
    return isChineseBrowser()
      ? location.region === 'CN' && location.province
        ? location
        : null
      : { region: location.region }
  } catch {
    return null
  }
}

/** 未保存过时跟随系统 */
const initialThemePreference = (): ThemePreference => {
  const saved = read(KEYS.themePreference)
  return saved === 'light' || saved === 'dark' ? saved : 'system'
}

/** 未保存过时使用服务端默认音色 stella（海星） */
const initialTtsVoice = (): TtsVoice => (read(KEYS.ttsVoice) === 'tide' ? 'tide' : 'stella')

/** 未保存过时用最高档，与 API 默认一致 */
const initialThinkingLevel = (): ThinkingLevel => {
  const saved = read(KEYS.thinkingLevel)
  return saved === 'low' || saved === 'medium' ? saved : 'high'
}

export const useSettings = create<Settings>(() => ({
  apiKey: read(KEYS.apiKey),
  userName: read(KEYS.userName) ?? '',
  locale: initialLocale(),
  location: initialLocation(),
  themePreference: initialThemePreference(),
  ttsVoice: initialTtsVoice(),
  thinking: read(KEYS.thinking) === 'true',
  thinkingLevel: initialThinkingLevel(),
  search: read(KEYS.search) === 'true',
  siderCollapsed: read(KEYS.siderCollapsed) === 'true',
  model: read(KEYS.model) || null,
  titleModel: read(KEYS.titleModel) || null,
  speechProviderId: read(KEYS.speechProviderId) || null,
  memoryEnabled: read(KEYS.memoryEnabled) === 'true',
}))

export const setLocale = (locale: Locale) => {
  write(KEYS.locale, locale)
  useSettings.setState({ locale })
}

export const setLocation = (value: UserLocation | null) => {
  const location = normalizeLocation(value)
  write(KEYS.location, location ? JSON.stringify(location) : null)
  useSettings.setState({ location })
}

export const setThemePreference = (themePreference: ThemePreference) => {
  write(KEYS.themePreference, themePreference)
  useSettings.setState({ themePreference })
}

export const setTtsVoice = (ttsVoice: TtsVoice) => {
  write(KEYS.ttsVoice, ttsVoice)
  useSettings.setState({ ttsVoice })
}

export const setApiKey = (apiKey: string | null) => {
  write(KEYS.apiKey, apiKey)
  useSettings.setState({ apiKey })
}

export const setThinking = (thinking: boolean) => {
  write(KEYS.thinking, String(thinking))
  useSettings.setState({ thinking })
}

export const setThinkingLevel = (thinkingLevel: ThinkingLevel) => {
  write(KEYS.thinkingLevel, thinkingLevel)
  useSettings.setState({ thinkingLevel })
}

export const setSearch = (search: boolean) => {
  write(KEYS.search, String(search))
  useSettings.setState({ search })
}

export const setSiderCollapsed = (siderCollapsed: boolean) => {
  write(KEYS.siderCollapsed, String(siderCollapsed))
  useSettings.setState({ siderCollapsed })
}

export const setUserName = (userName: string) => {
  write(KEYS.userName, userName.trim() || null)
  useSettings.setState({ userName: userName.trim() })
}

export const setModel = (model: string | null) => {
  write(KEYS.model, model)
  useSettings.setState({ model })
}

export const setTitleModel = (titleModel: string | null) => {
  write(KEYS.titleModel, titleModel)
  useSettings.setState({ titleModel })
}

export const setSpeechProviderId = (speechProviderId: string | null) => {
  write(KEYS.speechProviderId, speechProviderId)
  useSettings.setState({ speechProviderId })
}

export const setMemoryEnabled = (memoryEnabled: boolean) => {
  write(KEYS.memoryEnabled, String(memoryEnabled))
  useSettings.setState({ memoryEnabled })
}
