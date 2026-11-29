import Photo from './Photo'
import { useState } from 'react'
import { chapters } from './data'
function FieldSprig() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
    >
      <path d="M6 27 24 7M14 19c-6 1-8-4-7-9 6 1 9 5 7 9Zm2-3c0-6 2-9 7-11 1 6-1 10-7 11Zm-4 7c4-5 8-6 14-5-3 5-8 7-14 5Z" />
    </svg>
  )
}
function HarvestPreviewCard() {
  return (
    <div className="harvest-ticket">
      <span className="ticket-title">
        <i /> Fresh harvest listing
      </span>
      <strong>Fresh Tomatoes</strong>
      <span className="ticket-loc">Ambala, Haryana</span>
      <div className="ticket-base">
        <span>500 kg</span>
        <small>Sample listing</small>
      </div>
    </div>
  )
}
export function HeroSection({ notify }) {
  return (
    <section className="wrap hero">
      <div className="hero-copy">
        <p className="eyebrow lined">A better way to move produce</p>
        <h1>
          Good harvests <br />
          deserve{' '}
          <em>
            better <br />
            markets.
          </em>
        </h1>
        <p className="hero-desc">
          From the farm to the right buyer. Discover a more connected way to
          list, source and trade agricultural produce.
        </p>
        <div className="hero-actions">
          <a href="#marketplace" className="btn dark">
            Explore marketplace <span aria-hidden="true">↗</span>
          </a>
          <button className="btn outline" onClick={() => notify('farmer')}>
            I'm a farmer
          </button>
        </div>
        <p className="support">
          <FieldSprig />
          <span>
            Built around the people who grow,
            <br /> source and move our food.
          </span>
        </p>
      </div>
      <div className="hero-visual">
        <Photo
          fetchPriority="high"
          className="hero-photo"
          name="hero"
          alt="Farmer with freshly harvested produce in a vegetable field"
        />
        <HarvestPreviewCard />
      </div>
    </section>
  )
}
export function JourneySection() {
  const [active, setActive] = useState(0)
  const current = chapters[active]
  return (
    <section id="journey" className="journey section">
      <div className="wrap">
        <div className="section-intro">
          <div>
            <p className="eyebrow lined">Farm to market</p>
            <h2>
              Every harvest has <em>a journey.</em>
            </h2>
          </div>
          <p>
            From the moment produce is ready to the moment the right buyer
            discovers it, FasalFlow brings the journey closer together.
          </p>
        </div>
        <div className="journey-spread">
          <figure className="journey-picture">
            <Photo
              key={current[3]}
              name={current[3]}
              loading="lazy"
              alt={current[4]}
            />
            <figcaption>
              0{active + 1} / {current[0]}
            </figcaption>
          </figure>
          <div className="chapters">
            {chapters.map(([label, title, desc], i) => (
              <article
                key={label}
                className={i === active ? 'chapter active' : 'chapter'}
              >
                <h3>
                  <button
                    aria-expanded={i === active}
                    aria-controls={'chapter-' + i}
                    onClick={() => setActive(i)}
                  >
                    <span className="chapter-label">
                      0{i + 1} / {label}
                    </span>
                    <span className="chapter-title">{title}</span>
                    <span className="chapter-sign" aria-hidden="true">
                      {i === active ? '−' : '+'}
                    </span>
                  </button>
                </h3>
                <div id={'chapter-' + i} hidden={i !== active}>
                  <p>{desc}</p>
                  {i === active && (
                    <Photo
                      className="mobile-chapter-photo"
                      loading="lazy"
                      name={current[3]}
                      alt={current[4]}
                    />
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
const icons = import.meta.glob('../../assets/icons/*.svg', {
  eager: true,
  import: 'default',
})
const capabilities = [
  [
    'network',
    'Intelligent matching',
    'Rank compatible buyers using crop, quantity, location and price requirements.',
  ],
  [
    'scan-search',
    'Harvest insights',
    'Understand crop listings through AI-assisted summaries and useful recommendations.',
  ],
  [
    'messages-square',
    'Agricultural assistant',
    'Get help navigating the platform and understanding recommendations.',
  ],
]
export function IntelligenceSection() {
  return (
    <section className="intelligence section">
      <div className="wrap">
        <p className="eyebrow lined">Intelligence with a purpose</p>
        <div className="section-intro">
          <h2>
            Not just another marketplace.
            <br />
            <em>A smarter way to connect.</em>
          </h2>
          <p>
            FasalFlow is designed to combine agricultural commerce with
            intelligent tools that help people make better-informed decisions.
          </p>
        </div>
        <p className="planned">Planned capabilities</p>
        <div className="capabilities">
          {capabilities.map(([icon, title, desc]) => (
            <article key={icon}>
              <img
                width="29"
                height="29"
                src={icons['../../assets/icons/' + icon + '.svg']}
                alt=""
              />
              <h3>{title}</h3>
              <p>{desc}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
