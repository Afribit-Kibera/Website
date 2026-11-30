import { createHash } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { tokenSchema } from '@/lib/enterprise-interview'
import { assertFormOrigin, readFormJson, limitFormRequests, FormRequestError } from '@/lib/public-form-security'

export async function POST(request: NextRequest) {
  const reply = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
  try {
    assertFormOrigin(request)
    await limitFormRequests(request, 'enterprise-interview')
    const { token } = z.object({ token: tokenSchema }).strict().parse(await readFormJson(request))
    const interview = await prisma.enterpriseInterview.findUnique({ where: { tokenHash: createHash('sha256').update(token).digest('hex') }, select: { businessName: true, participantName: true, interviewer: true, location: true, sessions: { orderBy: { sessionNumber: 'asc' }, select: { id: true, sessionNumber: true, consent: true, visitDate: true, reportingMonth: true, answers: true, evidenceNote: true, notificationStatus: true } } } })
    if (!interview) return reply({ success: false, error: 'No saved interview was found for this return link.' }, 404)
    const { sessions, ...metadata } = interview
    return reply({ success: true, metadata, sessions })
  } catch (error) {
    if (error instanceof FormRequestError) return reply({ success: false, error: error.message }, error.status)
    if (error instanceof z.ZodError) return reply({ success: false, error: 'This return link is not valid.' }, 400)
    return reply({ success: false, error: 'We could not load your saved sessions. Please try again.' }, 503)
  }
}
