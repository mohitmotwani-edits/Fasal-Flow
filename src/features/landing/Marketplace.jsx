import Photo from './Photo'
import { useState } from 'react'
import { listings } from './data'
function ProduceCard({ lot, select }) {
  return (
    <article className="produce">
      <div className="crop-frame">
        <Photo loading="lazy" name={lot.image} alt={lot.name} />
        <span className="sample-tag">Sample data</span>
      </div>
      <div className="produce-info">
        <small className="availability">{lot.availability}</small>
        <h3>{lot.name}</h3>
        <p>{lot.location}</p>
        <dl className="facts">
          <div>
            <dt>Available quantity</dt>
            <dd>{lot.quantity}</dd>
          </div>
          <div>
            <dt>Illustrative price</dt>
            <dd>{lot.price}</dd>
          </div>
        </dl>
        <button
          className="underlink"
          aria-label={'View listing for ' + lot.name}
          onClick={() => select(lot)}
        >
          View listing
        </button>
      </div>
    </article>
  )
}
export function MarketplacePreview({ select }) {
  const [category, setCategory] = useState('All')
  const visible = listings.filter(
    (lot) => category === 'All' || lot.category === category,
  )
  return (
    <section id="marketplace" className="section marketplace">
      <div className="wrap">
        <div className="section-intro">
          <div>
            <p className="eyebrow lined">Curated produce</p>
            <h2>
              A market full of <em>possibility.</em>
            </h2>
          </div>
          <p>
            Explore the kinds of produce and supplier connections that bring
            FasalFlow to life.
          </p>
        </div>
        <div className="filter-row">
          <div
            role="group"
            aria-label="Filter sample produce"
            className="filters"
          >
            {['All', 'Vegetables', 'Grains'].map((name) => (
              <button
                aria-pressed={category === name}
                key={name}
                onClick={() => setCategory(name)}
              >
                {name}
              </button>
            ))}
          </div>
          <a
            className="underlink"
            href="#marketplace"
            onClick={() => setCategory('All')}
          >
            View All Produce
          </a>
        </div>
        <div aria-live="polite" className="sr-only">
          {visible.length} sample listings
        </div>
        <div className="produce-grid">
          {visible.map((lot) => (
            <ProduceCard key={lot.name} lot={lot} select={select} />
          ))}
        </div>
        {!visible.length && <p>No sample listings match this category.</p>}
        <p className="sample-note">
          Preview shown with illustrative sample listings. Actual marketplace
          data will be displayed when connected.
        </p>
      </div>
    </section>
  )
}
