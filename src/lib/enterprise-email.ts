import { escapeEmailHtml as escape } from './email-templates'
import { BASIS_LABELS, SESSIONS, displayAnswer, visibleQuestions, type InterviewAnswers, type SessionNumber } from './enterprise-interview'

type EmailRecord = {
  id: string; sessionNumber: number; visitDate: Date; reportingMonth: string; evidenceNote: string; createdAt: Date
  metadata: unknown; consent: unknown; answers: unknown
}
export function enterpriseEmail(record: EmailRecord) {
  const meta = record.metadata as { businessName: string; participantName: string; interviewer: string; location: string }
  const consent = record.consent as { aiOrganisation: boolean; recording: string }
  const answers = record.answers as InterviewAnswers
  const session = SESSIONS[record.sessionNumber - 1]
  const date = record.visitDate.toISOString().slice(0, 10)
  const header = [['Business', meta.businessName], ['Participant', meta.participantName || 'Not provided'], ['Interviewer', meta.interviewer], ['Location', meta.location || 'Not provided'], ['Visit date', date], ['Session', `${record.sessionNumber} of 3 — ${session.title}`], ...(record.sessionNumber === 3 ? [['Financial reporting month', `${record.reportingMonth} · KES`]] : []), ['Reference', record.id], ['Submitted', record.createdAt.toLocaleString('en-GB', { timeZone: 'Africa/Nairobi', dateStyle: 'medium', timeStyle: 'short' }) + ' EAT']]
  const questions = visibleQuestions(record.sessionNumber as SessionNumber, answers)
  const rows = (entries: string[][]) => entries.map(([label, value]) => `<tr><th style="text-align:left;vertical-align:top;padding:10px;border:1px solid #ddd;width:34%">${escape(label)}</th><td style="padding:10px;border:1px solid #ddd;white-space:pre-wrap">${escape(value)}</td></tr>`).join('')
  const parts = session.topics.map(topic => {
    const content = questions.filter(q => q.topic === topic).map(q => {
      const answer = answers[q.id]
      return `<h3 style="font-size:16px">${escape(q.title)}</h3><p style="white-space:pre-wrap">${escape(displayAnswer(answer))}</p>${answer?.state === 'answered' ? `<p style="color:#555;font-size:14px">Basis: ${escape(BASIS_LABELS[answer.basis])}</p>${answer.evidence ? `<p style="white-space:pre-wrap">Evidence note: ${escape(answer.evidence)}</p>` : ''}` : ''}`
    }).join('')
    return content ? `<h2 style="font-size:20px;border-bottom:2px solid #f7931a;padding-bottom:8px">${escape(topic)}</h2>${content}` : ''
  }).join('')
  const subject = `Afribit business foundations — ${meta.businessName.replace(/[\r\n]/g, ' ')} — session ${record.sessionNumber} of 3`
  const text = ['Afribit business foundations', ...header.map(([k, v]) => `${k}: ${v}`), ...questions.map(q => `${q.title}\n${displayAnswer(answers[q.id])}${answers[q.id]?.state === 'answered' ? '\nBasis: ' + BASIS_LABELS[answers[q.id].basis] + (answers[q.id].evidence ? '\nEvidence note: ' + answers[q.id].evidence : '') : ''}`), ...(record.evidenceNote ? ['Session evidence notes: ' + record.evidenceNote] : []), `Permission for AI-assisted organisation: ${consent.aiOrganisation ? 'Given' : 'Not given'}`, `Recording: ${consent.recording === 'none' ? 'None' : 'Permission obtained separately'}`, 'For Afribit review. Obtain the participant’s permission before sharing outside Afribit.'].join('\n\n')
  const html = `<div style="font-family:Arial,sans-serif;color:#222;max-width:760px;margin:auto"><h1 style="font-size:26px">Business foundations</h1><p>Session ${record.sessionNumber} of 3: ${escape(session.title)}</p><table style="border-collapse:collapse;width:100%">${rows(header)}</table>${parts}${record.evidenceNote ? `<h2>Session evidence notes</h2><p style="white-space:pre-wrap">${escape(record.evidenceNote)}</p>` : ''}<h2 style="font-size:18px">Participant permissions</h2><p>Participation agreed. AI-assisted organisation: ${consent.aiOrganisation ? 'permission given' : 'permission not given'}. Recording: ${consent.recording === 'none' ? 'none' : 'permission obtained separately'}.</p><p>For Afribit review. Obtain the participant’s permission before sharing outside Afribit.</p></div>`
  return { subject, html, text }
}

export type EmailResult = { accepted: true; messageId: string; provider: string } | { accepted: false; code: string }
export async function sendEnterpriseEmail(id: string, email: { subject: string; html: string; text: string }, request: typeof fetch = fetch): Promise<EmailResult> {
  const to = 'ronnie@afribit.africa'
  const from = process.env.ENTERPRISE_EMAIL_FROM || 'forms@updates.afribit.africa'
  const account = process.env.CLOUDFLARE_EMAIL_ACCOUNT_ID
  const cloudflareKey = process.env.CLOUDFLARE_EMAIL_API_TOKEN
  const resendKey = process.env.RESEND_API_KEY
  // A configured Cloudflare route takes precedence. Never silently send a failed
  // request through a second provider: it might already have been accepted.
  const useCloudflare = !!(account && cloudflareKey)
  if (!useCloudflare && !resendKey) return { accepted: false, code: 'NOT_CONFIGURED' }
  const url = useCloudflare ? `https://api.cloudflare.com/client/v4/accounts/${account}/email/sending/send` : 'https://api.resend.com/emails'
  try {
    const response = await request(url, {
      method: 'POST', headers: { Authorization: `Bearer ${useCloudflare ? cloudflareKey : resendKey}`, 'Content-Type': 'application/json', ...(!useCloudflare ? { 'Idempotency-Key': `enterprise/${id}` } : {}) },
      body: JSON.stringify({ from: useCloudflare ? { email: from, name: 'Afribit' } : `Afribit <${from}>`, to: [to], ...email }), signal: AbortSignal.timeout(10_000), cache: 'no-store',
    })
    const data = await response.json()
    if (!response.ok) return { accepted: false, code: `PROVIDER_${response.status}` }
    if (useCloudflare) {
      const accepted = [...(data.result?.delivered || []), ...(data.result?.queued || [])]
      if (!data.success || !data.result?.message_id || !accepted.includes(to)) return { accepted: false, code: 'RECIPIENT_NOT_ACCEPTED' }
      return { accepted: true, messageId: data.result.message_id, provider: 'cloudflare' }
    }
    return typeof data.id === 'string' ? { accepted: true, messageId: data.id, provider: 'resend' } : { accepted: false, code: 'INVALID_PROVIDER_RESPONSE' }
  } catch { return { accepted: false, code: 'PROVIDER_UNAVAILABLE' } }
}
