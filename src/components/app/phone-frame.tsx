import Image from 'next/image'
import { cn } from '@/lib/utils'

export function PhoneFrame({
  src,
  alt,
  className,
  priority = false,
  sizes = '(min-width: 1024px) 320px, 70vw',
}: {
  src: string
  alt: string
  className?: string
  priority?: boolean
  sizes?: string
}) {
  return (
    <div className={cn('app-phone', className)}>
      <div className="app-phone-screen">
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="app-phone-image" />
      </div>
    </div>
  )
}
