import { z } from 'zod'

export const INTERVIEW_VERSION = 1
export const INTERVIEW_PATH = '/business-foundations'
export const NOTIFICATION_RECIPIENT = 'ronnie@afribit.africa'
export type SessionNumber = 1 | 2 | 3
export type Answer = { value: string; state: 'answered' | 'unsure' | 'skipped'; basis: 'reported' | 'estimated' | 'observed' | 'records'; evidence: string }
export type InterviewAnswers = Record<string, Answer>
export type Question = { id: string; topic: string; title: string; prompts: string[]; source: number[]; kind?: 'choice' | 'money'; options?: string[]; when?: { id: string; value: string }; sensitive?: boolean }
const q = (id: string, topic: string, title: string, prompts: string[], source: number[], extra: Partial<Question> = {}): Question => ({ id, topic, title, prompts, source, ...extra })
export const SESSIONS: { number: SessionNumber; title: string; description: string; topics: string[]; questions: Question[] }[] = [
  { number: 1, title: 'Your business', description: 'The story, skills and everyday work behind what you make.', topics: ['Your story', 'Products & design', 'Customers', 'Production'], questions: [
    q('story-start', 'Your story', 'Tell us about your business name and when you began.', ['What does the name mean to you?', 'A year or approximate starting date is fine.'], [1, 2]),
    q('story-origin', 'Your story', 'How did you come to start this business?', ['What were you doing before?', 'What skills or experience helped you begin?'], [3, 4, 5]),
    q('story-help', 'Your story', 'What helped you get started?', ['Who supported you, and how?', 'What did you need to obtain or learn before your first sale?'], [6, 7]),
    q('story-change', 'Your story', 'What has changed since you started?', ['What achievements make you proud?', 'What do people sometimes overlook or misunderstand about your work?'], [8, 9, 10]),
    q('products-range', 'Products & design', 'What do you make and sell?', ['Describe or show an example of each main product.', 'Which sell most often? Which leave the most money after costs?'], [11, 12, 13]),
    q('products-ideas', 'Products & design', 'How does a new product or design take shape?', ['How do you choose what to make, and where does inspiration come from?', 'Do you keep sketches, patterns, samples or photographs? You can describe or show them.'], [14, 15, 16, 17]),
    q('products-rights', 'Products & design', 'What makes your designs your own?', ['Who contributes, and how do you agree who can use, reproduce or sell a design?', 'Are any techniques or combinations of materials distinctive to you?'], [18, 19]),
    q('products-custom', 'Products & design', 'How do you know a design is ready for a customer?', ['Have you made something to a customer’s request?', 'How do you judge whether a new design is good enough to sell?'], [20, 21]),
    q('products-future', 'Products & design', 'What would you like to create next?', ['Have you collaborated with designers, or experienced designs being copied?', 'What products or designs would you like to develop?'], [22, 23]),
    q('customers-who', 'Customers', 'Tell us about the people who buy from you.', ['Where do they live or work, and who tends to spend the most?', 'What do they value: style, practical use, gifts, the environment, or something else?'], [24, 25, 26, 27, 28]),
    q('customers-repeat', 'Customers', 'Do customers come back?', ['Share an example of a repeat customer, without private contact details.'], [29]),
    q('customers-reach', 'Customers', 'How do customers find and buy from you?', ['Markets, shops, exhibitions, WhatsApp, Instagram or other channels?', 'Do retailers, wholesalers, designers or organisations buy from you?'], [30, 31, 32]),
    q('customers-pricing', 'Customers', 'How do you decide what to charge?', ['Who sells similar products?', 'What makes yours different?'], [33, 34]),
    q('customers-feedback', 'Customers', 'What have customers helped you learn?', ['Has their feedback led you to change a product?', 'Which new customers or markets would you like to reach, and what gets in the way?'], [35, 36]),
    q('production-journey', 'Production', 'Walk us through making and delivering a product.', ['Start with an order or the decision to make something.', 'Include cleaning, preparation, cutting, assembly, finishing and delivery.'], [37, 40]),
    q('production-materials', 'Production', 'Where do your materials come from?', ['How do you find used garments and other materials?', 'How do you decide which are suitable?'], [38, 39]),
    q('production-capacity', 'Production', 'How much can you normally make?', ['How long does each main product take?', 'Give an approximate weekly or monthly quantity, and say which period you use.'], [41, 42]),
    q('production-equipment', 'Production', 'What tools, equipment and workspace do you use?', ['Which do you own, rent, borrow or share?', 'When did you get them, what did they cost, and what condition are they in?'], [43, 44, 45]),
    q('production-quality', 'Production', 'What keeps production running well?', ['How do you maintain equipment and check finished products?', 'What tends to interrupt or delay the work?'], [46, 47, 48]),
    q('production-order', 'Production', 'Imagine an order for 100 handbags arrived tomorrow. What would you need?', ['How would you organise the work?', 'What extra people, materials, equipment or money would help?'], [49]),
  ] },
  { number: 2, title: 'People and impact', description: 'The people, relationships and resources your business supports.', topics: ['People & learning', 'Women & work', 'Savings & support', 'Environment', 'Community'], questions: [
    q('people-team', 'People & learning', 'Who works in or contributes to the business?', ['How many people, and what does each do?', 'Are they regular workers, occasional helpers, apprentices or partners? How are they paid or otherwise supported?'], [50, 51, 52, 53]),
    q('people-recruit', 'People & learning', 'How do you find people to work with?', ['What helps you decide that someone is right for the work?'], [54]),
    q('training-provided', 'People & learning', 'Have you taught other people skills through your business?', ['This could include sewing, design, customer service or running a business.'], [55], { kind: 'choice', options: ['Yes', 'No'] }),
    q('training-how', 'People & learning', 'Tell us how your training works.', ['About how many people have you trained since starting?', 'How long does learning take, and how do you know someone is ready to work independently?'], [56, 57, 58], { when: { id: 'training-provided', value: 'Yes' } }),
    q('training-results', 'People & learning', 'What have people gone on to do after learning with you?', ['An example of employment, income or a new business is helpful. Please leave out private personal information.', 'Do you have attendance notes, products, photographs or training materials you are comfortable showing?'], [59, 60, 61], { when: { id: 'training-provided', value: 'Yes' } }),
    q('people-care', 'People & learning', 'How do you look after people at work?', ['How do you keep people safe around machines and cutting tools?', 'What happens if someone is ill, has an emergency or needs time away?'], [62, 63]),
    q('women-independence', 'Women & work', 'What has the business changed for your independence?', ['Has it changed your income or ability to make decisions?', 'Who decides how business income is used? Share only what feels comfortable.'], [64, 65], { sensitive: true }),
    q('women-responsibilities', 'Women & work', 'How do business and family responsibilities fit together?', ['Roughly how many hours a week do you spend managing, making, selling or training?', 'Have you adapted hours or the workplace for childcare or other caregiving?'], [66, 68, 69], { sensitive: true }),
    q('women-unpaid', 'Women & work', 'Does anyone contribute without regular pay?', ['You can describe the time, work or knowledge they contribute without naming them.'], [67], { sensitive: true }),
    q('women-challenges', 'Women & work', 'What would make it easier for women to build businesses like yours?', ['What difficulties do you encounter?', 'What practical changes would help you or the women you work with?'], [70, 72], { sensitive: true }),
    q('women-impact', 'Women & work', 'Has your business opened opportunities for other women?', ['You might describe skills, confidence, independence or income.', 'What have you observed that helps you know?'], [71]),
    q('savings-group', 'Savings & support', 'Does the business or its workers take part in a savings group?', ['For example, a chama, table banking or another collective arrangement.'], [73], { kind: 'choice', options: ['Yes', 'No'], sensitive: true }),
    q('savings-method', 'Savings & support', 'How do you save, and what are those savings for?', ['Cash, mobile money, a bank, Bitcoin or another method?', 'Please distinguish business savings, personal savings and money belonging to a group.'], [74, 75], { sensitive: true }),
    q('savings-decisions', 'Savings & support', 'How are the group’s savings managed?', ['How often do people contribute?', 'Who controls the money, and how are withdrawals or uses agreed?'], [76, 77], { when: { id: 'savings-group', value: 'Yes' }, sensitive: true }),
    q('savings-help', 'Savings & support', 'Do the savings help people through difficult times?', ['Are they intended for illness, emergencies or unemployment?', 'You can share an example without identifying another person.'], [78, 79], { when: { id: 'savings-group', value: 'Yes' }, sensitive: true }),
    q('savings-resilience', 'Savings & support', 'What support is available if the business cannot operate?', ['Do you have health insurance, a pension, business insurance or other protection?', 'What would happen to people’s incomes if work stopped for several weeks?'], [80, 81], { sensitive: true }),
    q('environment-material', 'Environment', 'Tell us about the clothing or fabric you recover.', ['About how much do you obtain per week or month? Say the unit and period.', 'Where would it otherwise go? Do you buy, collect or receive it as a donation?'], [82, 83, 84]),
    q('environment-leftovers', 'Environment', 'What comes out of a typical batch of material?', ['About how many products can it make?', 'What happens to leftovers? Can they be repaired, reused or given another purpose?'], [85, 86, 87]),
    q('environment-resources', 'Environment', 'How do you use resources and make products last?', ['Think about water, electricity, fuel, packaging and transport.', 'Are products made to last or to be repaired?'], [88, 89]),
    q('environment-evidence', 'Environment', 'How do customers understand the environmental side of your work?', ['Does using recovered clothing influence their decision to buy?', 'Would you be comfortable weighing or photographing one batch to compare materials, products and waste? Permission can be declined.'], [90, 91]),
    q('community-support', 'Community', 'Which relationships help your business thrive?', ['Who offers support, and what kind?', 'Do you share equipment, workspace, customers, suppliers or knowledge?'], [92, 93, 94]),
    q('community-contribution', 'Community', 'How does your business connect with the wider community?', ['Do you buy locally, help other entrepreneurs, or belong to groups and networks?', 'What relationships would you like to build next?'], [95, 96, 97, 98]),
  ] },
  { number: 3, title: 'Money and next steps', description: 'A financial picture, how decisions are made, and what comes next.', topics: ['Money', 'Ownership & decisions', 'Resilience', 'Your next chapter'], questions: [
    q('finance-products', 'Money', 'What did you sell during the reporting month?', ['For each main product, give approximate quantities and usual selling prices in KES.'], [99, 100]),
    q('finance-revenue', 'Money', 'How much did customers pay the business during the reporting month?', ['Use a total in Kenyan shillings. An estimate is welcome.'], [101], { kind: 'money' }),
    q('finance-season', 'Money', 'Was that month typical for your business?', ['Was it unusually good or difficult?', 'How do sales change through the year?'], [102, 103]),
    q('finance-unit-cost', 'Money', 'Let’s work through the cost of one typical handbag.', ['Include fabric, lining, handles, thread, zips, labour, packaging and other materials.', 'Use KES and name the product.'], [104]),
    q('finance-expenses', 'Money', 'What does it cost to run the business each month?', ['Include rent, electricity, water, transport, communications and other running costs.', 'How much do you pay other people for their work? Use KES.'], [105, 106]),
    q('finance-owner', 'Money', 'How do you pay yourself, and what is left after expenses?', ['Do you take regular pay or draw money as needed?', 'About how much remains in a typical month, in KES?'], [107, 108], { sensitive: true }),
    q('finance-current', 'Money', 'What is the business’s current money position?', ['Approximately how much is available in cash, mobile money or bank balances?', 'What do customers owe you, and what do you owe suppliers, workers or lenders? Amounts in KES only.'], [109, 110, 111], { sensitive: true }),
    q('finance-assets', 'Money', 'What stock and other valuable items does the business have?', ['Include unused materials, unfinished work and finished products.', 'Describe quantities and approximate values in KES where possible.'], [112, 113]),
    q('finance-support', 'Money', 'What money or support has gone into the business?', ['Roughly how much of your own money have you invested since starting?', 'Have you received loans, grants, donated equipment or other contributions?'], [114, 115], { sensitive: true }),
    q('finance-loans', 'Money', 'If you have borrowed money, how is repayment going?', ['Give the amount still owed in KES and the repayment arrangement.', 'If this does not apply, choose Skip. Do not include lender account details.'], [116], { sensitive: true }),
    q('finance-records', 'Money', 'How do you manage and record business money?', ['How do you separate it from personal or household money?', 'Have cash shortages delayed orders? What sales, purchase or payment records are you comfortable showing?'], [117, 118, 119]),
    q('governance-owners', 'Ownership & decisions', 'Who owns the business and makes important decisions?', ['If ownership is shared, how are responsibilities, income and expenses divided?'], [120, 121]),
    q('governance-practice', 'Ownership & decisions', 'How do you keep the business working fairly?', ['How do you resolve disagreements and track shared money or equipment?', 'How do you handle complaints, faulty products and refunds?'], [122, 123, 124]),
    q('governance-institutions', 'Ownership & decisions', 'What experience have you had with formal organisations?', ['Is the business registered, licensed or affiliated with a group?', 'Have you sought help from a bank, government office or support organisation? What was that experience like?'], [125, 126, 127]),
    q('governance-records', 'Ownership & decisions', 'What would help you access opportunities and understand your business better?', ['Have documents, collateral, fees or procedures been a barrier?', 'What information do you wish you had, and whom would you trust to help maintain your records?'], [128, 129, 130]),
    q('resilience-history', 'Resilience', 'What difficult periods has your business come through?', ['How did you respond?', 'What did you learn?'], [131, 132]),
    q('resilience-future', 'Resilience', 'What could seriously disrupt your business, and what would help you recover?', ['Think about people, savings, equipment, skills and relationships.'], [133, 134]),
    q('growth-direction', 'Your next chapter', 'What would you like your business to look like in three years?', ['Would you choose more production, better quality, new markets, higher income, more training or something else?', 'Which goal matters most?'], [135, 136]),
    q('growth-resources', 'Your next chapter', 'What would you do first if more resources became available?', ['What equipment, workspace, materials, knowledge or relationships would you need?', 'About how much would it cost in KES?'], [137, 138, 139]),
    q('growth-change', 'Your next chapter', 'What difference would those resources make?', ['How might production, employment or income change?', 'Please describe expectations as estimates, rather than guaranteed results.'], [140]),
    q('growth-values', 'Your next chapter', 'What does success mean to you?', ['What responsibilities or values would you want to protect as the business grows?'], [141, 142]),
    q('growth-message', 'Your next chapter', 'What else should people understand about you and your business?', ['What would you like partners, financial institutions or other organisations to understand?', 'What important achievement or part of your story have we missed?'], [143, 144]),
  ] },
]

export const BASIS_LABELS = { reported: 'Reported by participant', estimated: 'Estimate', observed: 'Directly observed', records: 'Supported by records' } as const
export const STATE_LABELS = { answered: 'Answered', unsure: 'Not sure', skipped: 'Prefer not to answer / skipped' } as const
export const emptyAnswer = (): Answer => ({ value: '', state: 'answered', basis: 'reported', evidence: '' })
export function visibleQuestions(session: SessionNumber, answers: InterviewAnswers) {
  return SESSIONS[session - 1].questions.filter(question => !question.when || (answers[question.when.id]?.state === 'answered' && answers[question.when.id]?.value === question.when.value))
}
export function previousMonth(date = new Date()) {
  const current = new Date(Date.UTC(date.getFullYear(), date.getMonth(), 1))
  current.setUTCMonth(current.getUTCMonth() - 1)
  return current.toISOString().slice(0, 7)
}
const realDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(value => { const d = new Date(value + 'T00:00:00Z'); return !Number.isNaN(d.valueOf()) && d.toISOString().slice(0, 10) === value }, 'Use a valid date.')
export const metadataSchema = z.object({
  businessName: z.string().trim().min(2).max(160),
  participantName: z.string().trim().max(120),
  interviewer: z.string().trim().min(2).max(120),
  location: z.string().trim().max(160),
})
export const consentSchema = z.object({ participate: z.literal(true), reviewed: z.literal(true), aiOrganisation: z.boolean(), recording: z.enum(['none', 'separate-permission']) })
const answerSchema = z.object({ value: z.string().trim().max(4000), state: z.enum(['answered', 'unsure', 'skipped']), basis: z.enum(['reported', 'estimated', 'observed', 'records']), evidence: z.string().trim().max(600) }).strict()
export const tokenSchema = z.string().regex(/^[a-f0-9]{64}$/)
export const submissionSchema = z.object({
  token: tokenSchema,
  submissionId: z.uuid(),
  session: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  metadata: metadataSchema,
  consent: consentSchema,
  visitDate: realDate,
  reportingMonth: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
  answers: z.record(z.string().max(80), answerSchema),
  evidenceNote: z.string().trim().max(2000),
  captchaToken: z.string().max(4000).optional(),
  website: z.string().max(200).optional(),
}).strict().superRefine((body, ctx) => {
  // Use the field programme's timezone, including the three hours after local
  // midnight when the UTC calendar date still belongs to the previous day.
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Nairobi', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date())
  const part = (type: string) => parts.find(p => p.type === type)?.value
  const today = `${part('year')}-${part('month')}-${part('day')}`
  if (body.visitDate > today) ctx.addIssue({ code: 'custom', path: ['visitDate'], message: 'The visit date cannot be in the future.' })
  if (body.session === 3 && body.reportingMonth > body.visitDate.slice(0, 7)) ctx.addIssue({ code: 'custom', path: ['reportingMonth'], message: 'Use a month on or before this visit.' })
  const allowed = new Set(SESSIONS[body.session - 1].questions.map(q => q.id))
  for (const id of Object.keys(body.answers)) if (!allowed.has(id)) ctx.addIssue({ code: 'custom', path: ['answers', id], message: 'This answer belongs to a different session.' })
  for (const question of visibleQuestions(body.session, body.answers)) {
    const answer = body.answers[question.id]
    if (!answer || (answer.state === 'answered' && !answer.value)) ctx.addIssue({ code: 'custom', path: ['answers', question.id], message: 'Add an answer, choose Not sure, or Skip.' })
    if (answer?.state === 'answered' && question.kind === 'choice' && !question.options?.includes(answer.value)) ctx.addIssue({ code: 'custom', path: ['answers', question.id], message: 'Choose one of the options.' })
    if (answer?.state === 'answered' && question.kind === 'money' && !/^\d{1,12}(\.\d{1,2})?$/.test(answer.value.replace(/,/g, ''))) ctx.addIssue({ code: 'custom', path: ['answers', question.id], message: 'Use a non-negative amount in KES.' })
  }
})
export type Submission = z.infer<typeof submissionSchema>
export function cleanAnswers(session: SessionNumber, answers: InterviewAnswers): InterviewAnswers {
  return Object.fromEntries(visibleQuestions(session, answers).map(q => { const a = answers[q.id]; return [q.id, a.state === 'answered' ? a : { ...a, value: '', evidence: '', basis: 'reported' as const }] }))
}
export function displayAnswer(answer: Answer | undefined) {
  return !answer ? 'Not answered' : answer.state === 'answered' ? answer.value : STATE_LABELS[answer.state]
}
