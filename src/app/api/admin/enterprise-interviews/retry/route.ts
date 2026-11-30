import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getAdminSession } from '@/lib/auth'
import { assertFormOrigin, readFormJson, FormRequestError } from '@/lib/public-form-security'
import { deliverEnterpriseNotification } from '@/lib/enterprise-notifications'

export async function POST(request: NextRequest) {
  if (!await getAdminSession()) return NextResponse.json({ error: 'Sign in as an administrator.' }, { status: 401 })
  try {
    assertFormOrigin(request)
    const { id } = z.object({ id: z.uuid() }).parse(await readFormJson(request))
    const notification = await deliverEnterpriseNotification(id)
    return NextResponse.json({ notification }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) { return NextResponse.json({ error: 'Notification could not be retried.' }, { status: error instanceof FormRequestError ? error.status : 400 }) }
}
