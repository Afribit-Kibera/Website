import { prisma } from './prisma'
import { enterpriseEmail, sendEnterpriseEmail } from './enterprise-email'

export async function deliverEnterpriseNotification(id: string) {
  // A lease prevents concurrent retries from sending the same notification.
  const now = new Date()
  const claimed = await prisma.enterpriseInterviewSession.updateMany({
    where: { id, notificationStatus: { not: 'ACCEPTED' }, notificationTries: { lt: 8 }, OR: [{ lastAttemptAt: null }, { lastAttemptAt: { lt: new Date(now.valueOf() - 5 * 60_000) } }] },
    data: { notificationStatus: 'SENDING', lastAttemptAt: now, notificationTries: { increment: 1 } },
  })
  if (!claimed.count) return (await prisma.enterpriseInterviewSession.findUnique({ where: { id }, select: { notificationStatus: true } }))?.notificationStatus || 'PENDING'
  const record = await prisma.enterpriseInterviewSession.findUniqueOrThrow({ where: { id } })
  const result = await sendEnterpriseEmail(record.id, enterpriseEmail(record))
  await prisma.enterpriseInterviewSession.update({ where: { id }, data: result.accepted
    ? { notificationStatus: 'ACCEPTED', notificationId: result.messageId, notificationError: null, notifiedAt: new Date() }
    : { notificationStatus: 'FAILED', notificationError: result.code } })
  return result.accepted ? 'ACCEPTED' : 'FAILED'
}
