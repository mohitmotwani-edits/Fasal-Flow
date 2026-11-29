import { useEffect, useRef, useState } from 'react'
import { SiteHeader, SiteFooter, FinalCTA } from '@/features/landing/SiteChrome'
import {
  HeroSection,
  JourneySection,
  IntelligenceSection,
} from '@/features/landing/Editorial'
import { MarketplacePreview } from '@/features/landing/Marketplace'
import PreviewDialog from '@/features/landing/PreviewDialog'
export default function App() {
  const [dialog, setDialog] = useState(null)
  const trigger = useRef(null)
  function show(content) {
    trigger.current = document.activeElement
    setDialog(content)
  }
  function dismiss() {
    setDialog(null)
    requestAnimationFrame(() => {
      const el = trigger.current
      if (el?.getClientRects().length) el.focus({ preventScroll: true })
      else
        document.querySelector('.menu-toggle')?.focus({ preventScroll: true })
    })
  }
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) {
          target.classList.add('revealed')
          observer.unobserve(target)
        }
      }
    })
    document
      .querySelectorAll('.journey-picture,.crop-frame')
      .forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])
  return (
    <div id="top">
      <a className="skip-link" href="#content">
        Skip to content
      </a>
      <SiteHeader notify={show} />
      <main id="content">
        <HeroSection notify={show} />
        <div className="manifesto">
          <div className="wrap">
            {[
              'Connecting Farmers.',
              'Reducing Waste.',
              'Creating Better Markets.',
            ].map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
        </div>
        <JourneySection />
        <MarketplacePreview select={show} />
        <IntelligenceSection />
        <FinalCTA notify={show} />
      </main>
      <SiteFooter notify={show} />
      {dialog && <PreviewDialog content={dialog} onDismiss={dismiss} />}
    </div>
  )
}
