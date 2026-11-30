'use client'

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import HCaptcha from '@hcaptcha/react-hcaptcha'
import { Check, CheckCircle2, ClipboardCheck, Copy, Leaf, Loader2, LockKeyhole, Pause, Pencil, Sprout, Users, X } from 'lucide-react'
import { z } from 'zod'
import { BASIS_LABELS, INTERVIEW_PATH, SESSIONS, displayAnswer, emptyAnswer, metadataSchema, previousMonth, tokenSchema, visibleQuestions, type Answer, type InterviewAnswers, type SessionNumber } from '@/lib/enterprise-interview'
import './enterprise-interview.css'

const DRAFT_KEY = 'afribit:business-foundations:v1'
const MONTH_NAMES = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
type Identity = z.infer<typeof metadataSchema>
type SessionDraft = { id: string; visitDate: string; reportingMonth: string; answers: InterviewAnswers; evidenceNote: string; consent: { participate: boolean; reviewed: boolean; aiOrganisation: boolean; recording: 'none' | 'separate-permission' }; cursor: number; sent?: { id: string; notification: string } }
type Draft = { version: 1; savedAt: number; token: string; metadata: Identity; sessions: Record<string, SessionDraft> }
const draftAnswer = z.object({ value: z.string().max(4000), state: z.enum(['answered', 'unsure', 'skipped']), basis: z.enum(['reported', 'estimated', 'observed', 'records']), evidence: z.string().max(600) })
const storedDraftSchema = z.object({ version: z.literal(1), savedAt: z.number(), token: tokenSchema, metadata: z.object({ businessName: z.string().max(160), participantName: z.string().max(120), interviewer: z.string().max(120), location: z.string().max(160) }), sessions: z.record(z.string(), z.object({ id: z.uuid(), visitDate: z.string(), reportingMonth: z.string(), answers: z.record(z.string(), draftAnswer), evidenceNote: z.string().max(2000), consent: z.object({ participate: z.boolean(), reviewed: z.boolean().default(false), aiOrganisation: z.boolean(), recording: z.enum(['none', 'separate-permission']) }), cursor: z.number().int().nonnegative(), sent: z.object({ id: z.string(), notification: z.string() }).optional() })) })
const newSession = (): SessionDraft => ({ id: crypto.randomUUID(), visitDate: today(), reportingMonth: previousMonth(), answers: {}, evidenceNote: '', consent: { participate: false, reviewed: false, aiOrganisation: false, recording: 'none' }, cursor: 0 })
const newDraft = (): Draft => ({ version: 1, savedAt: Date.now(), token: Array.from(crypto.getRandomValues(new Uint8Array(32)), n => n.toString(16).padStart(2, '0')).join(''), metadata: { businessName: '', participantName: '', interviewer: '', location: '' }, sessions: {} })
function readDraft(): Draft {
  try { const d = storedDraftSchema.parse(JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null')); if (Date.now() - d.savedAt < 30 * 86400_000) return d } catch { /* New interview if storage is unavailable or invalid. */ }
  return newDraft()
}
function Brand() { return <span className="ef-brand"><Image src="/Logo/Full logo png transparent.png" width={28} height={28} alt="" priority />Afribit<span className="ef-brand-divider" /><span className="ef-brand-title">Business foundations</span><span className="ef-brand-short">Foundations</span></span> }
function Shell({ children, footer, top, progress }: { children: ReactNode; footer?: ReactNode; top?: ReactNode; progress?: number }) {
  return <div className="ef-shell" onFocus={event => { const target = event.target; if (target instanceof HTMLElement && /INPUT|TEXTAREA|SELECT/.test(target.tagName)) window.setTimeout(() => { if (document.activeElement === target) target.scrollIntoView({ block: 'center', behavior: 'instant' }) }, 250) }}>
    <header className="ef-header"><div><Brand />{top || <Link href="/" aria-label="Back to Afribit website" className="ef-icon"><X size={20} /></Link>}</div>{progress !== undefined && <div className="ef-progress" role="progressbar" aria-label="Session progress" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${progress}%` }} /></div>}</header>
    <main className={`ef-main${footer ? ' ef-with-footer' : ''}`}>{children}</main>
    {footer && <footer className="ef-footer"><div>{footer}</div></footer>}
  </div>
}
const noop = () => () => {}
export function EnterpriseInterviewForm() {
  const mounted = useSyncExternalStore(noop, () => true, () => false)
  return mounted ? <Wizard /> : <Shell><div className="ef-loading" role="status"><Loader2 className="ef-spin" /> Preparing your interview…</div></Shell>
}

function Wizard() {
  const [draft, setDraft] = useState<Draft>(readDraft)
  const [screen, setScreen] = useState<'home' | 'setup' | 'question' | 'review' | 'done'>('home')
  const [session, setSession] = useState<SessionNumber>(1)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [storageAvailable, setStorageAvailable] = useState(true)
  const [returnToReview, setReturnToReview] = useState(false)
  const [copyMessage, setCopyMessage] = useState('')
  const [returnLink, setReturnLink] = useState('')
  const [captchaToken, setCaptchaToken] = useState('')
  const [website, setWebsite] = useState('')
  const captchaRef = useRef<HCaptcha>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const sentCount = Object.values(draft.sessions).filter(s => s.sent).length
  const current = draft.sessions[session] || newSession()
  const definition = SESSIONS[session - 1]
  const questions = visibleQuestions(session, current.answers)
  const cursor = Math.min(current.cursor, Math.max(questions.length - 1, 0))
  const question = questions[cursor]
  const answer = current.answers[question.id] || emptyAnswer()
  const sitekey = process.env.NEXT_PUBLIC_HCAPTCHA_SITE_KEY

  useEffect(() => {
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...draft, savedAt: Date.now() })) } catch { setStorageAvailable(false) }
  }, [draft])
  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1))
    const resume = hash.get('resume')
    if (resume) { window.history.replaceState(window.history.state, '', window.location.pathname); void restore(resume) }
    // Return links are read once and immediately removed from the address bar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); heading.current?.focus({ preventScroll: true }); setError('') }, [screen, session, cursor])

  function updateSession(change: Partial<SessionDraft>) { setDraft(d => ({ ...d, sessions: { ...d.sessions, [session]: { ...(d.sessions[session] || current), ...change } } })) }
  function updateAnswer(change: Partial<Answer>) { updateSession({ answers: { ...current.answers, [question.id]: { ...answer, ...change } }, consent: { ...current.consent, reviewed: false } }) }
  function choose(number: SessionNumber) {
    const existing = draft.sessions[number]
    if (!existing) setDraft(d => ({ ...d, sessions: { ...d.sessions, [number]: newSession() } }))
    setSession(number); setReturnToReview(false); setError(''); setCaptchaToken(''); setScreen(existing?.sent ? 'review' : existing && Object.keys(existing.answers).length ? 'question' : 'setup')
  }
  function pause() { setScreen('home'); setError(''); setReturnToReview(false) }
  function next() {
    if (answer.state === 'answered' && !answer.value.trim()) { setError('Add an answer, choose Not sure, or Skip.'); return }
    if (question.kind === 'money' && answer.state === 'answered' && !/^\d{1,12}(\.\d{1,2})?$/.test(answer.value.replace(/,/g, ''))) { setError('Enter a non-negative amount in KES, or choose Not sure.'); return }
    if (returnToReview || cursor === questions.length - 1) { setReturnToReview(false); setScreen('review') }
    else updateSession({ cursor: cursor + 1 })
    setError('')
  }
  function skip(state: 'skipped' | 'unsure') {
    const change = { answers: { ...current.answers, [question.id]: { ...emptyAnswer(), state } }, cursor: returnToReview ? cursor : Math.min(cursor + 1, questions.length - 1), consent: { ...current.consent, reviewed: false } }
    updateSession(change)
    if (returnToReview || cursor === questions.length - 1) { setReturnToReview(false); setScreen('review') }
    setError('')
  }
  async function restore(token: string) {
    if (!tokenSchema.safeParse(token).success) { setError('This return link is not valid.'); return }
    setBusy(true); setError('')
    try {
      const response = await fetch('/api/enterprise-interview/resume', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token }), cache: 'no-store' })
      const result = await response.json()
      if (!response.ok || !result.success) throw new Error(result.error || 'We could not open that interview.')
      const sessions: Record<string, SessionDraft> = draft.token === token ? { ...draft.sessions } : {}
      for (const s of result.sessions) sessions[s.sessionNumber] = { ...newSession(), id: s.id, visitDate: s.visitDate.slice(0, 10), reportingMonth: s.reportingMonth, answers: s.answers, consent: s.consent, evidenceNote: s.evidenceNote, sent: { id: s.id, notification: s.notificationStatus === 'ACCEPTED' ? 'accepted' : 'pending' } }
      setDraft({ version: 1, savedAt: Date.now(), token, metadata: result.metadata, sessions }); setScreen('home'); setReturnLink('')
    } catch (e) { setError(e instanceof Error ? e.message : 'We could not open that interview.') } finally { setBusy(false) }
  }
  async function copyReturnLink() {
    const link = window.location.origin + INTERVIEW_PATH + '#resume=' + draft.token
    setReturnLink(link)
    try { await navigator.clipboard.writeText(link); setCopyMessage('Private return link copied') } catch { setCopyMessage('Copy the private link below') }
  }
  async function submit() {
    if (busy) return
    const missing = questions.findIndex(q => !current.answers[q.id] || (current.answers[q.id].state === 'answered' && !current.answers[q.id].value.trim()))
    if (missing !== -1) { updateSession({ cursor: missing }); setScreen('question'); return }
    if (!current.consent.participate) { setError('Please confirm that the participant agrees before sending.'); return }
    if (!current.consent.reviewed) { setError('Please confirm that the participant has reviewed these answers before sending.'); return }
    if (sitekey && !captchaToken) { setError('Please complete the human verification.'); return }
    setBusy(true); setError('')
    try {
      const response = await fetch('/api/enterprise-interview', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: draft.token, submissionId: current.id, session, metadata: draft.metadata, consent: current.consent, visitDate: current.visitDate, reportingMonth: current.reportingMonth, answers: current.answers, evidenceNote: current.evidenceNote, captchaToken, website }) })
      const result = await response.json()
      if (!response.ok || !result.success || !result.id) throw new Error(result.error || 'Your session could not be saved. Please try again.')
      updateSession({ sent: { id: result.id, notification: result.notification } }); setScreen('done')
    } catch (e) { setError(e instanceof Error ? e.message : 'Your session could not be saved. Keep this tab open and try again.') }
    finally { setBusy(false); setCaptchaToken(''); captchaRef.current?.resetCaptcha() }
  }
  const h1 = (text: string) => <h1 ref={heading} tabIndex={-1}>{text}</h1>
  const alert = error && <div className="ef-alert" role="alert">{error}</div>
  const draftNotice = !storageAvailable && <div className="ef-alert" role="status">This browser could not save a draft. Keep this tab open until you send your session.</div>
  const pauseButton = <button className="ef-text-button" onClick={pause}><Pause size={16} />Save & pause</button>

  if (screen === 'home') return <Shell>
    <div className="ef-intro"><span className="ef-eyebrow">Your story. Your work. Your next chapter.</span>{h1(sentCount ? `Welcome back${draft.metadata.businessName ? ', ' + draft.metadata.businessName : ''}.` : 'There’s more to your business.')}
      <p className="ef-lead">Let’s put into words what you’ve built, the value you create, and where you want to go. One conversation at a time.</p>
      <div className="ef-assurances"><span><ClipboardCheck size={17} />Three separate sessions</span><span><Pause size={17} />Pause whenever you need</span></div>
    </div>
    <div className="ef-session-list">{SESSIONS.map((s, index) => {
      const saved = draft.sessions[s.number]
      const Icon = [Sprout, Users, Leaf][index]
      return <button key={s.number} className={`ef-session-card${saved?.sent ? ' ef-completed' : ''}`} disabled={busy} onClick={() => choose(s.number)}><span className="ef-card-icon"><Icon size={25} /></span><span className="ef-card-content"><span className="ef-session-label">Session {s.number} of 3{saved?.sent && <span className="ef-sent"><Check size={14} />Sent</span>}</span><strong>{s.title}</strong><span>{s.description}</span><span className="ef-card-action">{saved?.sent ? 'View sent answers' : saved && Object.keys(saved.answers).length ? 'Continue this session' : 'Start this session'}</span></span></button>
    })}</div>
    <div className="ef-note"><LockKeyhole size={19} /><p>Drafts stay on this device for 30 days. When you send a session, it is saved with Afribit and sent to Ronnie for review. You can skip any question.</p></div>
    {sentCount > 0 && <div className="ef-return"><h2>Come back for the next conversation</h2><p>Keep your private return link to continue on another device. Anyone with this link can view your sent answers. Share the ordinary form link with other businesses.</p><button className="ef-secondary" onClick={copyReturnLink}><Copy size={17} />Copy my private return link</button>{copyMessage && <p role="status">{copyMessage}</p>}{returnLink && <input className="ef-input ef-link-input" aria-label="Private return link" readOnly value={returnLink} onFocus={e => e.target.select()} />}</div>}
    {!sentCount && <details className="ef-return"><summary>Already have a private return link?</summary><label className="ef-label" htmlFor="return-link">Paste your private return link</label><input id="return-link" className="ef-input" value={returnLink} onChange={e => setReturnLink(e.target.value)} autoComplete="off" /><button className="ef-secondary" disabled={busy} onClick={() => { try { void restore(new URL(returnLink).hash.slice(1).replace(/^resume=/, '')) } catch { setError('Paste the complete private return link.') } }}>{busy ? 'Opening…' : 'Open my interview'}</button></details>}
    {sentCount > 0 && <button className="ef-text-button ef-new" onClick={() => { if (window.confirm('Start a different business interview on this device? Keep your private return link before replacing this draft.')) { setDraft(newDraft()); setReturnLink(''); setCopyMessage('') } }}>Start an interview for another business</button>}
    {busy && <div role="status" className="ef-loading"><Loader2 className="ef-spin" />Opening your interview…</div>}{alert}{draftNotice}
  </Shell>

  if (screen === 'done') return <Shell top={<button className="ef-text-button" onClick={pause}>All sessions</button>}>
    <div className="ef-done"><span className="ef-success-icon"><CheckCircle2 size={38} /></span><span className="ef-eyebrow">Session {session} of 3</span>{h1('That’s one conversation complete.')}<p className="ef-lead">Thank you. Your answers for <strong>{definition.title.toLowerCase()}</strong> are saved with Afribit.</p><p>{current.sent?.notification === 'accepted' ? 'A copy has been sent to Ronnie for review.' : 'Ronnie can review your saved answers with the Afribit team.'}</p><p className="ef-reference">Reference {current.sent?.id.slice(0, 8).toUpperCase()}</p><button className="ef-primary" onClick={pause}>Back to your sessions</button><button className="ef-secondary" onClick={copyReturnLink}><Copy size={17} />Save my private return link</button>{copyMessage && <p role="status">{copyMessage}</p>}{returnLink && <input className="ef-input ef-link-input" readOnly aria-label="Private return link" value={returnLink} onFocus={e => e.target.select()} />}<p className="ef-small">Your return link is private. Keep it somewhere safe. You can take a break and do the next session another day.</p></div>
  </Shell>

  if (screen === 'setup') return <Shell top={pauseButton} footer={<><button className="ef-secondary" onClick={pause}>Back</button><button className="ef-primary" onClick={() => {
    if (!metadataSchema.safeParse(draft.metadata).success) { setError('Add the business name and the name of the person filling this form.'); return }
    if (!current.visitDate || current.visitDate > today()) { setError('Use today or an earlier visit date.'); return }
    if (!current.consent.participate) { setError('Ask for the participant’s agreement before continuing.'); return }
    updateSession({ consent: { ...current.consent, reviewed: false } })
    setScreen('question')
  }}>Begin this session</button></>}>
    <span className="ef-eyebrow">Session {session} of 3 · Before we begin</span>{h1(definition.title)}<p className="ef-lead">{definition.description} There are no right or wrong answers. Estimates are welcome, and every interview question can be skipped.</p>
    <div className="ef-field-grid">{([['businessName', 'Business name', true], ['participantName', 'Participant’s name (optional)', false], ['interviewer', 'Your name — the person filling this form', true], ['location', 'Location (optional)', false]] as const).map(([key, label, required]) => <label className="ef-label" key={key}>{label}<input className="ef-input" name={key} required={required} maxLength={key === 'businessName' || key === 'location' ? 160 : 120} value={draft.metadata[key]} readOnly={key === 'businessName' && sentCount > 0} onChange={e => setDraft(d => ({ ...d, metadata: { ...d.metadata, [key]: e.target.value } }))} autoComplete="off" /></label>)}
    <label className="ef-label">Date of this conversation<input type="date" className="ef-input" value={current.visitDate} max={today()} onChange={e => updateSession({ visitDate: e.target.value })} required /></label>
    {session === 3 && <label className="ef-label">Month covered by the financial figures<input className="ef-input" type="month" value={current.reportingMonth} max={current.visitDate.slice(0, 7)} onChange={e => updateSession({ reportingMonth: e.target.value })} required /><span className="ef-hint">Use one reporting month throughout. All amounts are in Kenyan shillings (KES).</span></label>}</div>
    <div className="ef-permission"><h2>A conversation on your terms</h2><p>You can decline a question, pause, or ask for a correction. Written records are not required. Participation does not guarantee funding or assistance. Afribit will ask permission before sharing your information outside the team.</p><label className="ef-check"><input type="checkbox" checked={current.consent.participate} onChange={e => updateSession({ consent: { ...current.consent, participate: e.target.checked } })} /><span>The participant agrees to this session and to sharing their answers with Afribit for Ronnie’s review.</span></label><label className="ef-check"><input type="checkbox" checked={current.consent.aiOrganisation} onChange={e => updateSession({ consent: { ...current.consent, aiOrganisation: e.target.checked } })} /><span>Optional: the participant allows AI to help organise their answers into business documents, which they will review.</span></label><label className="ef-label">Will this conversation be recorded separately?<select className="ef-input" value={current.consent.recording} onChange={e => updateSession({ consent: { ...current.consent, recording: e.target.value as 'none' | 'separate-permission' } })}><option value="none">No recording</option><option value="separate-permission">Participant gave permission separately</option></select><span className="ef-hint">This form does not record audio or video. Ask separately before using any recorder.</span></label></div>
    {session !== 1 && <p className="ef-small">Share only what feels comfortable. Do not include passwords, PINs, wallet recovery phrases or account numbers.</p>}{alert}{draftNotice}
  </Shell>

  if (screen === 'question') return <Shell top={pauseButton} progress={(cursor + 1) / (questions.length + 1) * 100} footer={<><button className="ef-secondary" onClick={() => { if (returnToReview) { setReturnToReview(false); setScreen('review') } else if (cursor === 0) setScreen('setup'); else updateSession({ cursor: cursor - 1 }) }}>Back</button><button className="ef-primary" onClick={next}>{returnToReview || cursor === questions.length - 1 ? 'Review session' : 'Continue'}</button></>}>
    <div className="ef-question-meta"><span className="ef-eyebrow">Session {session} · {question.topic}</span><span>{cursor + 1} of {questions.length}</span></div>
    <div className="ef-topic-trail" aria-label="Topics in this session">{definition.topics.map(topic => <span className={topic === question.topic ? 'ef-topic-active' : ''} key={topic}>{topic}</span>)}</div>
    {h1(question.title)}
    {question.sensitive && <p className="ef-sensitive"><LockKeyhole size={15} />Share only what feels comfortable.</p>}
    {question.prompts.length > 0 && <details className="ef-prompts" key={'prompts-' + question.id}><summary>Helpful prompts, if you need them</summary><ul>{question.prompts.map(prompt => <li key={prompt}>{prompt}</li>)}</ul></details>}
    {session === 3 && question.topic === 'Money' && <p className="ef-period">Figures for {/^\d{4}-\d{2}$/.test(current.reportingMonth) ? MONTH_NAMES.format(new Date(current.reportingMonth + '-01T00:00:00Z')) : 'your reporting month'} · KES</p>}
    <label className="ef-label ef-answer-label" htmlFor="interview-answer">Your answer</label>
    {question.kind === 'choice' ? <fieldset className="ef-options" aria-label={question.title}>{question.options?.map(option => <label key={option} className={`ef-option${answer.value === option && answer.state === 'answered' ? ' ef-option-selected' : ''}`}><input type="radio" name={question.id} checked={answer.value === option && answer.state === 'answered'} onChange={() => updateAnswer({ value: option, state: 'answered' })} />{option}</label>)}</fieldset>
    : question.kind === 'money' ? <div className="ef-money"><span>KES</span><input id="interview-answer" className="ef-input" inputMode="decimal" autoComplete="off" aria-describedby="answer-help" maxLength={16} placeholder="0" value={answer.state === 'answered' ? answer.value : ''} onChange={e => updateAnswer({ value: e.target.value, state: 'answered' })} /></div>
    : <textarea id="interview-answer" key={'answer-' + question.id} className="ef-input ef-textarea" aria-describedby="answer-help" placeholder="Use your own words. A few sentences are enough." rows={6} maxLength={4000} value={answer.state === 'answered' ? answer.value : ''} onChange={e => updateAnswer({ value: e.target.value, state: 'answered' })} />}
    <p id="answer-help" className="ef-hint">You can estimate, say you’re not sure, or skip this question.</p>
    {answer.state === 'answered' && answer.value && <details className="ef-basis" key={question.id + '-basis'}><summary>How do we know this? <span>{BASIS_LABELS[answer.basis]}</span></summary><label className="ef-label">Basis of this answer<select className="ef-input" value={answer.basis} onChange={e => updateAnswer({ basis: e.target.value as Answer['basis'] })}>{Object.entries(BASIS_LABELS).map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label>{answer.basis !== 'reported' && <label className="ef-label">Evidence or explanation (optional)<textarea className="ef-input" rows={3} maxLength={600} placeholder="For example, counted together or checked a sales notebook. Leave out private identifiers." value={answer.evidence} onChange={e => updateAnswer({ evidence: e.target.value })} /></label>}</details>}
    <div className="ef-skip"><button className="ef-text-button" onClick={() => skip('unsure')}>Not sure</button><button className="ef-text-button" onClick={() => skip('skipped')}>Skip this question</button></div>
    {answer.state !== 'answered' && <p className="ef-small">Previously marked: {displayAnswer(answer)}. You can add an answer now.</p>}{alert}{draftNotice}
  </Shell>

  return <Shell top={pauseButton} progress={100} footer={current.sent ? <button className="ef-primary" onClick={pause}>Back to your sessions</button> : <><button className="ef-secondary" disabled={busy} onClick={() => { updateSession({ cursor: questions.length - 1 }); setScreen('question') }}>Back</button><button className="ef-primary" disabled={busy} onClick={submit}>{busy ? <><Loader2 className="ef-spin" size={18} />Sending…</> : 'Send this session'}</button></>}>
    <span className="ef-eyebrow">Session {session} of 3 · {current.sent ? 'Sent answers' : 'Review together'}</span>{h1(current.sent ? definition.title : 'Does this sound like you?')}<p className="ef-lead">{current.sent ? 'These are the answers you shared with Afribit.' : 'Read through the answers together. Change anything that needs correcting before you send.'}</p>
    <div className="ef-review-identity"><strong>{draft.metadata.businessName}</strong><span>{draft.metadata.participantName || 'Participant name not provided'} · {current.visitDate}</span>{session === 3 && <span>Reporting month {current.reportingMonth} · KES</span>}</div>
    {definition.topics.map(topic => <section className="ef-review-topic" key={topic}><h2>{topic}</h2>{questions.filter(q => q.topic === topic).map(q => {
      const a = current.answers[q.id]
      return <div key={q.id} className="ef-review-answer"><div><h3>{q.title}</h3>{!current.sent && <button className="ef-icon" aria-label={`Edit: ${q.title}`} onClick={() => { updateSession({ cursor: questions.findIndex(item => item.id === q.id) }); setReturnToReview(true); setScreen('question') }}><Pencil size={17} /></button>}</div><p>{displayAnswer(a)}</p>{a?.state === 'answered' && <span className="ef-small">{BASIS_LABELS[a.basis]}{a.evidence && ' · ' + a.evidence}</span>}</div>
    })}</section>)}
    <label className="ef-label">Session evidence notes (optional)<textarea className="ef-input" readOnly={!!current.sent} maxLength={2000} rows={4} value={current.evidenceNote} onChange={e => updateSession({ evidenceNote: e.target.value, consent: { ...current.consent, reviewed: false } })} placeholder="What was shown, observed or measured together? Describe only evidence the participant is comfortable sharing with Ronnie." /></label>
    {!current.sent && <div className="ef-permission"><label className="ef-check"><input type="checkbox" checked={current.consent.reviewed} onChange={e => updateSession({ consent: { ...current.consent, reviewed: e.target.checked } })} /><span>The participant has reviewed these answers and agrees to share this session with Afribit for Ronnie’s review.</span></label><p className="ef-small">We will ask for permission before sharing information with other organisations. You can contact Ronnie to request a correction after sending.</p></div>}
    {!current.sent && <><div className="ef-honeypot" aria-hidden="true"><label>Website<input value={website} onChange={e => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" /></label></div>{sitekey && <div className="ef-captcha"><HCaptcha sitekey={sitekey} ref={captchaRef} theme="dark" onVerify={setCaptchaToken} onExpire={() => setCaptchaToken('')} onError={() => { setCaptchaToken(''); setError('Human verification could not load. Please try again.') }} /></div>}</>}
    {alert}{draftNotice}
  </Shell>
}
