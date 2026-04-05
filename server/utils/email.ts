import { Resend } from 'resend'

let resend: Resend | null = null

function getResend() {
  if (!resend) {
    const key = (useRuntimeConfig() as any).resendApiKey
    if (!key) return null
    resend = new Resend(key)
  }
  return resend
}

export async function sendEmail(to: string, subject: string, html: string) {
  const r = getResend()
  if (!r) {
    console.warn('[email] No RESEND_API_KEY configured, skipping email')
    return null
  }
  return r.emails.send({
    from: 'Nuxt Boilerplate <noreply@example.com>',
    to,
    subject,
    html,
  })
}
