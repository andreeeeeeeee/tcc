const MESSAGE =
  'O link de convite deve ser um convite de grupo do WhatsApp ou do Telegram.'

const WHATSAPP_CODE = /^\/[A-Za-z0-9]{22}$/
const TELEGRAM_INVITE = /^\/\+[A-Za-z0-9_-]{16,64}$/
const TELEGRAM_JOINCHAT = /^\/joinchat\/[A-Za-z0-9_-]{16,64}$/
const TELEGRAM_PUBLIC = /^\/[A-Za-z][A-Za-z0-9_]{4,31}$/

export function normalizeInviteLink(value: string | null | undefined): string | null {
  const raw = value?.trim()
  if (!raw) return null

  let url: URL
  try {
    url = new URL(raw)
  } catch {
    throw new Error(MESSAGE)
  }

  if (url.protocol !== 'https:' || url.username || url.password || url.port) {
    throw new Error(MESSAGE)
  }

  const path = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, '') : url.pathname
  const host = url.hostname
  const whatsapp = host === 'chat.whatsapp.com' && WHATSAPP_CODE.test(path)
  const telegram =
    (host === 't.me' || host === 'telegram.me') &&
    (TELEGRAM_INVITE.test(path) || TELEGRAM_JOINCHAT.test(path) || TELEGRAM_PUBLIC.test(path))

  if (!whatsapp && !telegram) throw new Error(MESSAGE)
  return `https://${host}${path}`
}

export function inviteLinkHref(value: string | null): string | null {
  try {
    return normalizeInviteLink(value)
  } catch {
    return null
  }
}
