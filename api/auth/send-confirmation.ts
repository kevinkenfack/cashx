import { Resend } from 'resend'
import { createClient } from '@supabase/supabase-js'
import fs from 'node:fs/promises'
import path from 'node:path'

// Simple helper to ensure we always get a JSON object
async function getJsonBody(req: any): Promise<any> {
  if (req.body && typeof req.body === 'object') return req.body
  try {
    const raw = await new Promise<string>((resolve) => {
      let data = ''
      req.on('data', (chunk: Buffer) => (data += chunk.toString()))
      req.on('end', () => resolve(data))
    })
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

function replaceVars(html: string, vars: Record<string, string>): string {
  let out = html
  for (const [key, val] of Object.entries(vars)) {
    const re = new RegExp(`{{\\s*\\.${key}\\s*}}`, 'g')
    out = out.replace(re, val ?? '')
  }
  return out
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method Not Allowed' })
    return
  }

  const {
    SUPABASE_URL,
    SUPABASE_SERVICE_ROLE,
    RESEND_API_KEY,
    EMAIL_FROM,
    APP_REDIRECT_URL,
  } = process.env

  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE || !RESEND_API_KEY || !EMAIL_FROM || !APP_REDIRECT_URL) {
    res.status(500).json({ error: 'Missing environment variables' })
    return
  }

  try {
    const body = await getJsonBody(req)
    const email: string = body?.email
    const password: string = body?.password

    if (!email) {
      res.status(400).json({ error: 'Missing email' })
      return
    }

    if (!password) {
      res.status(400).json({ error: 'Missing password' })
      return
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE)

    const { data, error } = await supabase.auth.admin.generateLink({
      type: 'signup',
      email,
      password,
      options: { redirectTo: APP_REDIRECT_URL },
    })
    if (error) throw error

    const actionLink = (data as any)?.properties?.action_link as string
    if (!actionLink) throw new Error('No action link returned by Supabase')

    const templatePath = path.join(process.cwd(), 'src', 'emails', 'confirm-account.html')
    let html = await fs.readFile(templatePath, 'utf8')
    html = replaceVars(html, { Email: email, ConfirmationURL: actionLink })

    const resend = new Resend(RESEND_API_KEY)
    await resend.emails.send({
      from: EMAIL_FROM,
      to: email,
      subject: 'Confirme ton inscription',
      html,
    })

    res.status(200).json({ ok: true })
  } catch (err: any) {
    res.status(400).json({ error: err?.message || 'Unexpected error' })
  }
}
