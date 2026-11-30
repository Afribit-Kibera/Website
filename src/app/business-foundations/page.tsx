import type { Metadata, Viewport } from 'next'
import { EnterpriseInterviewForm } from '@/components/enterprise-interview/EnterpriseInterviewForm'
import { generateMetadata as buildMetadata } from '@/lib/metadata'

export const metadata: Metadata = {
  ...buildMetadata({ title: 'Business Foundations', description: 'Three conversations about your business, the value it creates, and what comes next.', path: '/business-foundations', noIndex: true }),
  referrer: 'no-referrer',
}
export const viewport: Viewport = { themeColor: '#070807', viewportFit: 'cover', interactiveWidget: 'resizes-content' }
export default function BusinessFoundationsPage() { return <EnterpriseInterviewForm /> }
