import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { BASIS_LABELS, SESSIONS, displayAnswer, visibleQuestions, type InterviewAnswers, type SessionNumber } from '@/lib/enterprise-interview'
import { RetryNotification } from '@/components/enterprise-interview/RetryNotification'

export const dynamic = 'force-dynamic'
export default async function EnterpriseInterviewsPage() {
  const interviews = await prisma.enterpriseInterview.findMany({ orderBy: { createdAt: 'desc' }, take: 100, select: { id: true, businessName: true, participantName: true, interviewer: true, location: true, sessions: { orderBy: { sessionNumber: 'asc' } } } })
  return <div className="space-y-6"><div><p className="text-sm text-orange-300">Business foundations</p><h1 className="pt-3 text-3xl font-semibold">Three-session interviews</h1><p className="pt-3 text-base text-gray-300">Latest {interviews.length} business interviews. <Link className="underline" href="/business-foundations">Open the form</Link> · <Link href="/admin" className="underline">Admin home</Link></p></div>
    {!interviews.length && <p className="rounded-2xl border border-white/15 p-6">No sessions have been submitted yet.</p>}
    {interviews.map(interview => <section className="rounded-2xl border border-white/15 p-5" key={interview.id}><h2 className="text-2xl font-semibold">{interview.businessName}</h2><p className="pt-2 text-sm text-gray-300">{interview.participantName || 'Name not provided'} · {interview.location} · {interview.sessions.length}/3 sessions received</p>
      {interview.sessions.map(record => {
        const session = SESSIONS[record.sessionNumber - 1]
        const answers = record.answers as InterviewAnswers
        const consent = record.consent as { aiOrganisation: boolean; recording: string }
        const meta = record.metadata as { interviewer: string }
        return <details key={record.id} className="mt-5 rounded-xl border border-white/10 p-4"><summary className="cursor-pointer text-lg">Session {record.sessionNumber}: {session.title}<span className="block pt-1 text-sm text-gray-300">Visited {record.visitDate.toISOString().slice(0, 10)} · Notification: {record.notificationStatus === 'ACCEPTED' ? 'accepted by email service' : 'awaiting delivery'} · {record.createdAt.toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Nairobi' })} EAT</span></summary>
          <div className="space-y-4 pt-5"><p className="text-sm text-gray-300">Interviewer: {meta.interviewer} · Reference: {record.id}{record.sessionNumber === 3 && ` · Reporting month: ${record.reportingMonth} · KES`}</p><p className="text-sm">AI-assisted organisation: {consent.aiOrganisation ? 'permission given' : 'permission not given'} · Recording: {consent.recording === 'none' ? 'none' : 'separate permission'}</p>
          {record.notificationStatus !== 'ACCEPTED' && <RetryNotification id={record.id} />}
          <dl className="space-y-5">{visibleQuestions(record.sessionNumber as SessionNumber, answers).map(q => <div key={q.id} className="border-t border-white/10 pt-4"><dt className="font-semibold">{q.title}</dt><dd className="whitespace-pre-wrap pt-2 text-gray-300">{displayAnswer(answers[q.id])}</dd>{answers[q.id]?.state === 'answered' && <dd className="pt-2 text-sm text-gray-400">{BASIS_LABELS[answers[q.id].basis]}{answers[q.id].evidence && ' · ' + answers[q.id].evidence}</dd>}</div>)}</dl>{record.evidenceNote && <div><h3 className="font-semibold">Evidence notes</h3><p className="whitespace-pre-wrap pt-2">{record.evidenceNote}</p></div>}</div>
        </details>
      })}</section>)}
  </div>
}
