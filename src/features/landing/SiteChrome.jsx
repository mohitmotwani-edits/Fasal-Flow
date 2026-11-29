import { useEffect, useRef, useState } from 'react'
export function Wordmark() {
  return (
    <a className="wordmark" href="#top" aria-label="FasalFlow home">
      <img src="/fieldmark.svg" alt="" width="46" height="46" />
      <span>
        <b>FasalFlow</b>
        <small>THE MODERN MANDI</small>
      </span>
    </a>
  )
}
export function SiteHeader({ notify }) {
  const [open, setOpen] = useState(false)
  const header = useRef(null),
    toggle = useRef(null)
  useEffect(() => {
    if (!open) return
    const dismiss = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        toggle.current?.focus()
      }
    }
    const outside = (e) => {
      if (!header.current?.contains(e.target)) setOpen(false)
    }
    const desktop = matchMedia('(min-width: 901px)')
    const resize = () => {
      if (desktop.matches) setOpen(false)
    }
    document.addEventListener('keydown', dismiss)
    document.addEventListener('pointerdown', outside)
    desktop.addEventListener('change', resize)
    return () => {
      document.removeEventListener('keydown', dismiss)
      document.removeEventListener('pointerdown', outside)
      desktop.removeEventListener('change', resize)
    }
  }, [open])
  return (
    <header
      className="site-head"
      ref={header}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
    >
      <div className="wrap head-inner">
        <Wordmark />
        <button
          ref={toggle}
          className="menu-toggle"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="main-nav"
        >
          {open ? 'Close' : 'Menu'}{' '}
          <span aria-hidden="true">{open ? '×' : '☰'}</span>
        </button>
        <nav
          id="main-nav"
          aria-label="Main navigation"
          className={open ? 'nav open' : 'nav'}
          onClick={() => setOpen(false)}
        >
          <a href="#marketplace">Marketplace</a>
          <a href="#journey">How It Works</a>
          <a href="#story">Our Story</a>
          <button className="signin" onClick={() => notify('signin')}>
            Sign In
          </button>
          <a className="btn dark compact" href="#onboarding">
            Get Started
          </a>
        </nav>
      </div>
    </header>
  )
}
export function FinalCTA({ notify }) {
  return (
    <section id="story" className="closing">
      <div id="onboarding" className="wrap close-layout">
        <div>
          <p className="eyebrow">The next harvest starts here</p>
          <h2>
            Your harvest deserves <em>a better market.</em>
          </h2>
          <p>
            Whether you're growing, sourcing or trading, find your place in a
            more connected agricultural marketplace.
          </p>
        </div>
        <div className="close-actions">
          <button className="btn dark" onClick={() => notify('join')}>
            Join FasalFlow
          </button>
          <a className="underlink" href="#marketplace">
            Explore marketplace
          </a>
        </div>
      </div>
    </section>
  )
}
export function SiteFooter({ notify }) {
  return (
    <footer>
      <div className="wrap">
        <div className="foot-layout">
          <div>
            <Wordmark />
            <p>Connecting the people who grow, source and move our food.</p>
          </div>
          <div>
            <b>Explore</b>
            <a href="#marketplace">Marketplace</a>
            <a href="#journey">How It Works</a>
            <a href="#story">About</a>
          </div>
          <div>
            <b>FasalFlow</b>
            <button onClick={() => notify('contact')}>Contact</button>
            <button onClick={() => notify('privacy')}>Privacy Policy</button>
            <button onClick={() => notify('terms')}>Terms of Use</button>
          </div>
        </div>
        <small className="copyright">
          © {new Date().getFullYear()} FasalFlow
        </small>
      </div>
    </footer>
  )
}
