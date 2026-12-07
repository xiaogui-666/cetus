import { create } from 'zustand'
import { createId } from '../utils/id.js'

/**
 * 用户记忆：模型通过工具主动写入的、关于用户的长期信息。
 *
 * 存 localStorage 而非 IndexedDB：体量小（单条一句话）、读写都在主线程同步完成，
 * 每次请求前都要拼进系统提示，同步读能避免异步时序带来的漏注入。
 */
export type MemoryItem = {
  id: string
  content: string
  createdAt: number
  updatedAt: number
}

/** 上限，防止模型无限写入把上下文撑爆 */
const LIMIT = 200
const KEY = 'chat-demo:memories'

const normalize = (value: unknown): MemoryItem | null => {
  if (!value || typeof value !== 'object') {
    return null
  }
  const { id, content, createdAt, updatedAt } = value as Record<string, unknown>
  if (typeof id !== 'string' || typeof content !== 'string' || !content.trim()) {
    return null
  }
  const now = Date.now()
  return {
    id,
    content,
    createdAt: typeof createdAt === 'number' ? createdAt : now,
    updatedAt: typeof updatedAt === 'number' ? updatedAt : now,
  }
}

const read = (): MemoryItem[] => {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(parsed) ? parsed.flatMap((item) => normalize(item) ?? []) : []
  } catch {
    return []
  }
}

const write = (items: MemoryItem[]) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(items))
  } catch {
    // 存储不可用时只在内存中生效
  }
}

export const useMemories = create<{ items: MemoryItem[] }>(() => ({ items: read() }))

const commit = (items: MemoryItem[]) => {
  write(items)
  useMemories.setState({ items })
}

/**
 * 新增一条记忆。内容与已有条目完全相同时只刷新时间戳，避免模型反复存同一句。
 * 返回落库后的条目；内容为空时返回 null。
 */
export const addMemory = (content: string): MemoryItem | null => {
  const text = content.trim()
  if (!text) {
    return null
  }
  const now = Date.now()
  const { items } = useMemories.getState()
  const existing = items.find((item) => item.content === text)
  const next = existing
    ? items.map((item) => (item.id === existing.id ? { ...item, updatedAt: now } : item))
    : [{ id: createId(), content: text, createdAt: now, updatedAt: now }, ...items].slice(0, LIMIT)
  commit(next)
  return next.find((item) => item.content === text) ?? null
}

export const updateMemory = (id: string, content: string) => {
  const text = content.trim()
  if (!text) {
    return
  }
  commit(
    useMemories
      .getState()
      .items.map((item) => (item.id === id ? { ...item, content: text, updatedAt: Date.now() } : item))
  )
}

export const removeMemory = (id: string) => {
  commit(useMemories.getState().items.filter((item) => item.id !== id))
}

export const clearMemories = () => commit([])
