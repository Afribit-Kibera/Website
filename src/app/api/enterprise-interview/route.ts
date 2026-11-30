import { createHash } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { INTERVIEW_VERSION, cleanAnswers, submissionSchema } from '@/lib/enterprise-interview'
import { deliverEnterpriseNotification } from '@/lib/enterprise-notifications'
import { assertFormOrigin, readFormJson, limitFormRequests, verifyFormCaptcha, FormRequestError } from '@/lib/public-form-security'

export const runtime = 'nodejs'
export const maxDuration = 30
const hash = (value: string) => createHash('sha256').update(value).digest('hex')
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

export async function POST(request: NextRequest) {
  try {
    assertFormOrigin(request)
    await limitFormRequests(request, 'enterprise-interview')
    const body = submissionSchema.parse(await readFormJson(request, 128 * 1024))
    if (body.website) return json({ success: true, saved: true })
    await verifyFormCaptcha(body.captchaToken)
    const answers = cleanAnswers(body.session, body.answers)
    const normalized = { session: body.session, metadata: body.metadata, consent: body.consent, visitDate: body.visitDate, reportingMonth: body.reportingMonth, answers, evidenceNote: body.evidenceNote }
    const digest = hash(JSON.stringify(normalized))
    const interview = await prisma.enterpriseInterview.upsert({ where: { tokenHash: hash(body.token) }, create: { tokenHash: hash(body.token), ...body.metadata }, update: {} })
    if (interview.businessName !== body.metadata.businessName) return json({ success: false, error: 'This return link belongs to another business. Start a new interview for a different business.' }, 409)
    let record = await prisma.enterpriseInterviewSession.findUnique({ where: { interviewId_sessionNumber: { interviewId: interview.id, sessionNumber: body.session } } })
    if (!record) {
      try {
        record = await prisma.enterpriseInterviewSession.create({ data: { id: body.submissionId, interviewId: interview.id, sessionNumber: body.session, formVersion: INTERVIEW_VERSION, metadata: body.metadata, consent: body.consent, visitDate: new Date(body.visitDate + 'T00:00:00Z'), reportingMonth: body.reportingMonth, answers, evidenceNote: body.evidenceNote, answersDigest: digest } })
      } catch (error) {
        if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== 'P2002') throw error
        record = await prisma.enterpriseInterviewSession.findUnique({ where: { interviewId_sessionNumber: { interviewId: interview.id, sessionNumber: body.session } } })
        if (!record) return json({ success: false, error: 'Please refresh this session and try again.' }, 409)
      }
    }
    if (record.answersDigest !== digest) return json({ success: false, error: 'This session has already been sent with different answers. Use your return link to view it, or contact Ronnie to make a correction.' }, 409)
    let notification = record.notificationStatus
    try { notification = await deliverEnterpriseNotification(record.id) }
    catch { console.error('[enterprise-interview] notification deferred', record.id) }
    return json({ success: true, saved: true, id: record.id, interviewId: interview.id, notification: notification === 'ACCEPTED' ? 'accepted' : 'pending' })
  } catch (error) {
    if (error instanceof FormRequestError) return NextResponse.json({ success: false, error: error.message }, { status: error.status, headers: { 'Cache-Control': 'no-store', ...(error.retryAfter ? { 'Retry-After': String(error.retryAfter) } : {}) } })
    if (error instanceof z.ZodError) return json({ success: false, error: 'Please check your answers, dates and participation permission before sending.', errors: error.issues.map(issue => ({ path: issue.path.join('.'), message: issue.message })) }, 400)
    console.error('[enterprise-interview] could not save submission')
    return json({ success: false, error: 'We could not save this session. Your answers are still on this device. Please try again.' }, 500)
  }
}
