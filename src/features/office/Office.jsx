import BuyerWorkspace from '@/features/buyer/BuyerWorkspace'
import { useEffect, useRef, useState } from 'react'
import { chooseRole, leaveDemo, useOffice } from './store'
import { go } from './router'
import {
  Overview,
  MyHarvest,
  Enquiries,
  BuyerMatches,
  Insights,
  Profile,
} from './FarmerPages'
import HarvestWizard from './HarvestWizard'
import { PageHeading } from './Shared'
import './office.css'

const farmerNav = [
  ['overview', 'Overview', '01'],
  ['harvest', 'My Harvest', '02'],
  ['new', 'Add New Harvest', '+'],
  ['matches', 'Buyer Matches', '03'],
  ['enquiries', 'Incoming Enquiries', '04'],
  ['insights', 'AI Insights', '05'],
  ['profile', 'Profile', '06'],
]
const buyerNav = [
  ['overview', 'Procurement Desk', '01'],
  ['explore', 'Explore Produce', '02'],
  ['saved', 'Saved Listings', '03'],
  ['requirements', 'Buying Requirements', '04'],
  ['enquiries', 'My Enquiries', '05'],
  ['matches', 'Listing Matches', '06'],
  ['profile', 'Profile', '07'],
]
function DemoEntry({ mismatch }) {
  const { warning } = useOffice()
  const [error, setError] = useState('')
  function enter(role) {
    try {
      chooseRole(role)
      go(role + '/overview')
    } catch (error) {
      setError(error.message)
    }
  }
  return (
    <div className="office office-entry">
      <header>
        <a href="#" className="office-brand">
          <img src="/fieldmark.svg" alt="" width="39" height="39" />
          <span>
            FasalFlow<small>THE MODERN MANDI</small>
          </span>
        </a>
        <a href="#" className="underlink">
          Back to the public site
        </a>
      </header>
      <main>
        <p className="office-eyebrow">A place for your next harvest</p>
        <h1>
          Better markets.
          <br />
          <em>Different perspectives.</em>
        </h1>
        <p className="entry-description">
          Step inside FasalFlow. Choose a demonstration account to explore your
          side of the market.
        </p>
        <p className="demo-note">
          Demo accounts · Local browser data · No real authentication
        </p>
        {mismatch && (
          <p role="status">
            Choose the matching demo role to open this workspace.
          </p>
        )}
        {(error || warning) && (
          <p role="alert" className="office-error">
            {error || warning}
          </p>
        )}
        <div className="role-options">
          <article>
            <p className="office-eyebrow">For the people who grow</p>
            <h2>Your farm office.</h2>
            <p>
              List your produce, manage each harvest and keep an eye on buyer
              interest.
            </p>
            <button className="btn dark" onClick={() => enter('farmer')}>
              Farmer Demo
            </button>
          </article>
          <article>
            <p className="office-eyebrow">For the people who source</p>
            <h2>Your buying desk.</h2>
            <p>
              Explore harvests from the shared marketplace, save promising lots
              and prepare your next buying requirement.
            </p>
            <button className="btn outline" onClick={() => enter('buyer')}>
              Buyer Demo
            </button>
          </article>
        </div>
      </main>
      <p className="entry-foot">
        Connecting the people who grow, source and move our food.
      </p>
    </div>
  )
}
export default function Office({ path }) {
  const { role, profiles, listings, warning } = useOffice()
  const [menu, setMenu] = useState(false),
    [error, setError] = useState('')
  const toggle = useRef(null),
    navigation = useRef(null),
    main = useRef(null)
  const [pathname, query = ''] = path.split('?')
  const [routeRole, page = 'overview', id] = pathname.split('/')
  useEffect(() => {
    document.title =
      path === 'demo'
        ? 'FasalFlow — Choose a Demo'
        : 'FasalFlow — ' +
          (routeRole === 'buyer' ? 'Buyer Office' : 'Farm Office')
    const frame = requestAnimationFrame(() => {
      main.current?.querySelector('h1')?.focus({ preventScroll: true })
      window.scrollTo({ top: 0, behavior: 'instant' })
    })
    return () => {
      cancelAnimationFrame(frame)
      document.title = 'FasalFlow — The Modern Mandi'
    }
  }, [path, routeRole])
  useEffect(() => {
    if (!menu) return
    function key(event) {
      if (event.key === 'Escape') {
        setMenu(false)
        toggle.current?.focus()
      }
    }
    function outside(event) {
      if (
        !navigation.current?.contains(event.target) &&
        !toggle.current?.contains(event.target)
      )
        setMenu(false)
    }
    function resize() {
      if (innerWidth > 860) setMenu(false)
    }
    document.addEventListener('keydown', key)
    document.addEventListener('pointerdown', outside)
    window.addEventListener('resize', resize)
    return () => {
      document.removeEventListener('keydown', key)
      document.removeEventListener('pointerdown', outside)
      window.removeEventListener('resize', resize)
    }
  }, [menu])
  if (path === 'demo' || !role || routeRole !== role)
    return <DemoEntry mismatch={path !== 'demo'} />
  const profile = profiles[role],
    items = role === 'farmer' ? farmerNav : buyerNav
  function exit() {
    try {
      leaveDemo()
      setMenu(false)
      go('demo')
    } catch (error) {
      setError(error.message)
    }
  }
  let content
  if (page === 'profile') content = <Profile key={role} role={role} />
  else if (role === 'buyer') content = <BuyerWorkspace page={page} id={id} />
  else if (page === 'overview') content = <Overview />
  else if (page === 'harvest')
    content = (
      <MyHarvest key={path} saved={new URLSearchParams(query).has('saved')} />
    )
  else if (page === 'new') content = <HarvestWizard key="new" />
  else if (page === 'edit') {
    let listing
    try {
      listing = listings.find(
        (item) => item.id === decodeURIComponent(id || ''),
      )
    } catch {
      listing = null
    }
    content = listing ? (
      <HarvestWizard key={listing.id} original={listing} />
    ) : (
      <Missing />
    )
  } else if (page === 'matches') content = <BuyerMatches />
  else if (page === 'enquiries') content = <Enquiries />
  else if (page === 'insights') content = <Insights />
  else content = <Missing />
  return (
    <div className="office office-app">
      <a
        href="#office-main"
        onClick={(event) => {
          event.preventDefault()
          main.current?.focus()
        }}
        className="skip-link"
      >
        Skip to workspace
      </a>
      <header className="office-header">
        <a href="#/demo" className="office-brand">
          <img src="/fieldmark.svg" alt="" width="36" height="36" />
          <span>
            FasalFlow<small>THE MODERN MANDI</small>
          </span>
        </a>
        <div className="office-header-label">
          {role === 'farmer' ? 'Farm Office' : 'Buyer Office'}
        </div>
        <span className="demo-pill">Demo account</span>
        <button
          ref={toggle}
          className="office-menu-toggle"
          aria-controls="office-nav"
          aria-expanded={menu}
          onClick={() => setMenu(!menu)}
        >
          {menu ? 'Close menu' : 'Menu'}
        </button>
        <details className="profile-menu">
          <summary aria-label="Open demo account controls">
            <span className="avatar">{profile.name[0]?.toUpperCase()}</span>
            <span>{profile.name}</span>
          </summary>
          <div
            onClick={(event) => {
              event.currentTarget.closest('details').open = false
            }}
          >
            <a href={'#/' + role + '/profile'}>Your profile</a>
            <a href="#/demo">Switch demo role</a>
            <button onClick={exit}>Leave demo account</button>
          </div>
        </details>
      </header>
      <aside
        ref={navigation}
        className={'office-sidebar' + (menu ? ' is-open' : '')}
        onBlur={(event) => {
          if (
            !event.currentTarget.contains(event.relatedTarget) &&
            event.relatedTarget !== toggle.current
          )
            setMenu(false)
        }}
      >
        <p className="office-eyebrow">
          {role === 'farmer' ? 'Your growing space' : 'Your sourcing space'}
        </p>
        <nav
          id="office-nav"
          aria-label={role + ' navigation'}
          onClick={() => setMenu(false)}
        >
          {items.map(([slug, label, mark]) => (
            <a
              href={'#/' + role + '/' + slug}
              key={slug}
              aria-current={
                page === slug ||
                (slug === 'harvest' && page === 'edit') ||
                (slug === 'explore' && page === 'produce')
                  ? 'page'
                  : undefined
              }
            >
              <span aria-hidden="true">{mark}</span>
              {label}
            </a>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <p>{profile.location}</p>
          <a href="#/demo" className="underlink">
            Switch demo role
          </a>
          <a href="#" className="underlink">
            Visit public site
          </a>
        </div>
      </aside>
      <main id="office-main" tabIndex="-1" className="office-main" ref={main}>
        <div className="office-demo-banner">
          <span>DEMONSTRATION WORKSPACE</span>
          <p>Sample activity and locally saved listings. No live trading.</p>
        </div>
        {(warning || error) && (
          <p className="office-error" role="alert">
            {error || warning}
          </p>
        )}
        {content}
        <div className="office-bottom-note">
          FasalFlow · The Modern Mandi <span>Frontend demo / Phase 4</span>
        </div>
      </main>
    </div>
  )
}
function Missing() {
  return (
    <>
      <PageHeading title="This page is unavailable." />
      <p>
        The listing may have been removed, or this demo route does not exist.
      </p>
      <a href="#/demo" className="underlink">
        Choose a demo account
      </a>
    </>
  )
}
