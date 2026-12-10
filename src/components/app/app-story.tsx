'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { PhoneFrame } from './phone-frame'

export type StoryStep = {
  kicker: string
  title: string
  copy: string
  image: string
  alt: string
}

// A sticky phone that changes screen as each step scrolls into the middle of
// the viewport. On small screens each step shows its own phone instead.
export function AppStory({ steps }: { steps: StoryStep[] }) {
  const [active, setActive] = useState(0)
  const refs = useRef<(HTMLElement | null)[]>([])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const index = Number((entry.target as HTMLElement).dataset.step)
          if (!Number.isNaN(index)) setActive(index)
        }
      },
      { rootMargin: '-45% 0px -45% 0px' },
    )
    for (const element of refs.current) if (element) observer.observe(element)
    return () => observer.disconnect()
  }, [steps.length])

  return (
    <div className="app-story">
      <ol className="app-story-steps">
        {steps.map((step, index) => (
          <li
            key={step.title}
            data-step={index}
            ref={(element) => {
              refs.current[index] = element
            }}
            className={cn('app-story-step', index === active && 'is-active')}
          >
            <span className="app-kicker">
              <span className="app-story-index">{String(index + 1).padStart(2, '0')}</span>
              {step.kicker}
            </span>
            <h3>{step.title}</h3>
            <p>{step.copy}</p>
            <PhoneFrame src={step.image} alt={step.alt} className="app-story-inline-phone" sizes="70vw" />
          </li>
        ))}
      </ol>
      <div className="app-story-stage" aria-hidden="true">
        <div className="app-phone app-story-phone">
          <div className="app-phone-screen">
            {steps.map((step, index) => (
              <Image
                key={step.image}
                src={step.image}
                alt=""
                fill
                sizes="320px"
                className={cn('app-phone-image app-story-shot', index === active && 'is-active')}
              />
            ))}
          </div>
        </div>
        <div className="app-story-dots">
          {steps.map((step, index) => (
            <span key={step.title} className={cn(index === active && 'is-active')} />
          ))}
        </div>
      </div>
    </div>
  )
}
