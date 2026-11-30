import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { SESSIONS, cleanAnswers, emptyAnswer, submissionSchema, visibleQuestions, type SessionNumber } from '../../src/lib/enterprise-interview'
import { enterpriseEmail, sendEnterpriseEmail } from '../../src/lib/enterprise-email'
import { readFormJson, FormRequestError } from '../../src/lib/public-form-security'

function sample(session: SessionNumber = 1) {
  const answers = Object.fromEntries(SESSIONS[session - 1].questions.map(q => [q.id, { ...emptyAnswer(), value: q.kind === 'choice' ? 'Yes' : q.kind === 'money' ? '5000' : 'A participant answer.' }]))
  return { token: 'a'.repeat(64), submissionId: '3d92472c-fc73-49c2-a353-035f6b296c37', session, metadata: { businessName: 'Test business', participantName: 'Participant', interviewer: 'Interviewer', location: 'Kibera' }, consent: { participate: true as const, reviewed: true as const, aiOrganisation: false, recording: 'none' as const }, visitDate: '2026-11-20', reportingMonth: '2026-10', answers, evidenceNote: '' }
}
test('all 144 source questions have exactly one place across three sessions', () => {
  const source = SESSIONS.flatMap(s => s.questions.flatMap(q => q.source)).sort((a, b) => a - b)
  assert.deepEqual(source, Array.from({ length: 144 }, (_, i) => i + 1))
  assert.deepEqual(SESSIONS.map(s => s.questions.length), [20, 22, 22])
})
test('irrelevant training and savings follow-ups are removed, including stale text', () => {
  const body = sample(2)
  body.answers['training-provided'].value = 'No'
  body.answers['savings-group'].value = 'No'
  const cleaned = cleanAnswers(2, body.answers)
  for (const id of ['training-how', 'training-results', 'savings-decisions', 'savings-help']) assert.equal(cleaned[id], undefined)
  assert.equal(visibleQuestions(2, body.answers).length, 18)
  assert.equal(submissionSchema.safeParse(body).success, true)
})
test('declined answers do not retain hidden sensitive text or evidence', () => {
  const body = sample()
  body.answers['story-start'] = { value: 'Do not share me', state: 'skipped', evidence: 'Private evidence', basis: 'records' }
  const cleaned = cleanAnswers(1, body.answers)
  assert.deepEqual(cleaned['story-start'], { value: '', state: 'skipped', evidence: '', basis: 'reported' })
})
test('all sessions accept complete answers, explicit unknowns and declines', () => {
  for (const number of [1, 2, 3] as const) {
    const body = sample(number)
    assert.equal(submissionSchema.safeParse(body).success, true)
    for (const answer of Object.values(body.answers)) { answer.state = 'unsure'; answer.value = '' }
    assert.equal(submissionSchema.safeParse(body).success, true)
  }
})
test('consent, dates, money, session ownership and empty answers are validated', () => {
  assert.equal(submissionSchema.safeParse({ ...sample(), consent: { ...sample().consent, participate: false } }).success, false)
  assert.equal(submissionSchema.safeParse({ ...sample(), consent: { ...sample().consent, reviewed: false } }).success, false)
  assert.equal(submissionSchema.safeParse({ ...sample(), visitDate: '2026-02-30' }).success, false)
  const money = sample(3); money.answers['finance-revenue'].value = '-50'
  assert.equal(submissionSchema.safeParse(money).success, false)
  const wrong = sample(); wrong.answers['finance-revenue'] = emptyAnswer()
  assert.equal(submissionSchema.safeParse(wrong).success, false)
  const blank = sample(); blank.answers['story-start'].value = ''
  assert.equal(submissionSchema.safeParse(blank).success, false)
  assert.equal(submissionSchema.safeParse({ ...sample(3), reportingMonth: '2026-12' }).success, false)
})
test('email escapes user HTML and contains only the questionnaire and permissions', () => {
  const body = sample(); body.metadata.businessName = '<img src=x onerror=alert(1)>'
  const email = enterpriseEmail({ ...body, id: body.submissionId, sessionNumber: 1, visitDate: new Date('2026-11-20T00:00:00Z'), createdAt: new Date('2026-11-20T10:00:00Z') })
  assert.ok(email.html.includes('&lt;img'))
  assert.ok(!email.html.includes('<img src=x'))
  assert.ok(email.text.includes('A participant answer.'))
  for (const word of ['SMTP', 'Sally', 'configuration', 'credentials', 'Gmail', 'Vercel']) assert.ok(!email.html.includes(word), word)
  assert.ok(email.text.includes('Permission for AI-assisted organisation: Not given'))
})
test('provider targets Ronnie only and uses stable idempotency; errors stay out of emails', async () => {
  const original = { resend: process.env.RESEND_API_KEY, cf: process.env.CLOUDFLARE_EMAIL_API_TOKEN }
  process.env.RESEND_API_KEY = 'test-only'; delete process.env.CLOUDFLARE_EMAIL_API_TOKEN
  try {
    const mail = { subject: 'Test', html: '<p>Answer</p>', text: 'Answer' }
    let calls = 0
    const transport: typeof fetch = async (_url, init) => { calls++; const body = JSON.parse(String(init?.body)); assert.deepEqual(body.to, ['ronnie@afribit.africa']); assert.equal(body.cc, undefined); assert.equal(new Headers(init?.headers).get('Idempotency-Key'), 'enterprise/test-id'); return Response.json({ id: 'mail-id' }) }
    assert.deepEqual(await sendEnterpriseEmail('test-id', mail, transport), { accepted: true, messageId: 'mail-id', provider: 'resend' })
    assert.equal(calls, 1)
    assert.deepEqual(await sendEnterpriseEmail('test-id', mail, async () => Response.json({ message: 'A secret provider error' }, { status: 401 })), { accepted: false, code: 'PROVIDER_401' })
  } finally { if (original.resend === undefined) delete process.env.RESEND_API_KEY; else process.env.RESEND_API_KEY = original.resend; if (original.cf !== undefined) process.env.CLOUDFLARE_EMAIL_API_TOKEN = original.cf }
})
test('body reader keeps other forms at 32KiB and caps long interview requests', async () => {
  const request = () => new Request('https://www.afribit.africa/api/test', { method: 'POST', body: JSON.stringify({ text: 'a'.repeat(35_000) }) })
  await assert.rejects(readFormJson(request()), (error: unknown) => error instanceof FormRequestError && error.status === 413)
  assert.ok(await readFormJson(request(), 128 * 1024))
})
