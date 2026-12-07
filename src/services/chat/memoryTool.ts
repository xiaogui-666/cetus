import type { ClientTool } from '../api/types.js'
import { addMemory, useMemories } from '../memory.js'

export const MEMORY_TOOL_NAME = 'remember'

/**
 * 记忆工具。声明成客户端工具而非服务端工具：写入 localStorage 只能在本机完成，
 * 必须由前端执行后把结果回传给模型。
 */
export const MEMORY_TOOL: ClientTool = {
  name: MEMORY_TOOL_NAME,
  description:
    '保存一条关于用户的长期记忆，供以后的所有对话参考。只在用户明确表达偏好、身份、长期目标，或直接要求记住时调用。',
  input_schema: {
    type: 'object',
    properties: {
      content: {
        type: 'string',
        description:
          '一句话陈述，描述关于用户的稳定事实，例如「是初中生，习惯用中文提问」。不要记录密码、API 密钥、住址、证件号等敏感信息，也不要记录一次性的临时信息。',
      },
    },
    required: ['content'],
  },
}

export const isMemoryTool = (name: string) => name === MEMORY_TOOL_NAME

export type MemoryToolResult = {
  ok: boolean
  id?: string
  content?: string
  message: string
}

/** 执行记忆工具：模型给的入参不可信，必须自行校验后再落库 */
export const runMemoryTool = (input: unknown): MemoryToolResult => {
  const content = (input as { content?: unknown } | null)?.content
  if (typeof content !== 'string' || !content.trim()) {
    return { ok: false, message: 'content 不能为空，未保存。' }
  }
  const item = addMemory(content)
  if (!item) {
    return { ok: false, message: 'content 不能为空，未保存。' }
  }
  return { ok: true, id: item.id, content: item.content, message: '已记住。' }
}

/**
 * 注入系统提示：既告诉模型有这个工具，也把已有记忆作为背景交给它。
 *
 * 措辞刻意强调「明确表达」和「不要记录敏感信息」——工具一旦可用，模型会倾向于
 * 什么都记，这既撑爆上下文，也可能把用户随口说的隐私永久留在本机。
 */
export const memoryPrompt = (): string => {
  const { items } = useMemories.getState()
  const parts = [
    '你可以调用 remember 工具保存关于用户的长期记忆。只在用户明确表达偏好、身份、长期目标，或直接要求记住时调用；不要记录密码、API 密钥、住址、证件号等敏感信息，也不要记录一次性的临时信息。',
  ]
  if (items.length > 0) {
    const list = items.map((item, index) => `${index + 1}. ${item.content}`).join('\n')
    parts.push(`以下是此前记住的关于用户的信息，回答时应当参考：\n${list}`)
  }
  return parts.join('\n\n')
}
