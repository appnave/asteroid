import { isValid } from 'date-fns'

import { dateTime } from '../../../helpers/filters.js'

const TOOL_ERROR_STATES = ['output-error', 'output-denied']

export function isToolPart (part) {
  const type = part?.type

  return typeof type === 'string' && (type.startsWith('tool-') || type === 'dynamic-tool')
}

export function getVisibleParts (message) {
  if (!Array.isArray(message?.parts)) return []

  return message.parts.filter(part => {
    if (part?.type === 'text') return !!part.text

    return isToolPart(part)
  })
}

export function getToolState (part) {
  if (part?.state === 'output-available') return 'done'
  if (TOOL_ERROR_STATES.includes(part?.state)) return 'error'

  return 'running'
}

export function getNotice (message, { isLast, status } = {}) {
  const hasErrorStatus = isLast && status === 'error'

  if (message?.role === 'user') return hasErrorStatus ? 'error' : null

  const metadata = message?.metadata || {}

  if (metadata.aborted === true) return 'aborted'
  if (metadata.finishReason === 'error' || hasErrorStatus) return 'error'
  if (metadata.finishReason === 'length') return 'length'

  return null
}

export function isThinking (messages, status) {
  if (status !== 'submitted' && status !== 'streaming') return false

  const last = messages?.[messages.length - 1]

  if (!last) return false
  if (last.role === 'user') return true

  const parts = getVisibleParts(last)
  const lastPart = parts[parts.length - 1]

  if (!lastPart) return true

  return isToolPart(lastPart) && getToolState(lastPart) === 'done'
}

function toTime (value) {
  if (!value) return null

  const date = new Date(value)

  return isValid(date) ? date.getTime() : null
}

export function sortChats (chats) {
  return [...(chats || [])].sort((a, b) => {
    const timeA = toTime(a?.updatedAt)
    const timeB = toTime(b?.updatedAt)

    if (timeA === null && timeB === null) return 0
    if (timeA === null) return 1
    if (timeB === null) return -1

    return timeB - timeA
  })
}

export function formatChatDate (value) {
  const time = toTime(value)

  return time === null ? '' : dateTime(new Date(time), 'dd/MM/yyyy HH:mm')
}
