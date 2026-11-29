import { useRef, useState } from 'react'
import { saveListing } from './store'
import { go } from './router'
import { samplePhotos, units, formatDate, formatNumber } from './demoData'
import { CropPhoto, PageHeading } from './Shared'
const empty = {
  crop: '',
  variety: '',
  photos: [],
  quantity: '',
  unit: 'kg',
  price: '',
  harvestDate: '',
  location: '',
  quality: '',
}
const steps = [
  'The crop',
  'Quantity & price',
  'Harvest details',
  'Review & publish',
]
function validate(draft, step) {
  const errors = {}
  if (step === 0) {
    if (!draft.crop.trim()) errors.crop = 'Enter the crop name.'
    if (!draft.variety.trim())
      errors.variety = 'Enter a variety, or use “Mixed” if appropriate.'
    if (!draft.photos.length)
      errors.photos = 'Add at least one photograph or choose a sample photo.'
  }
  if (step === 1) {
    for (const field of ['quantity', 'price'])
      if (
        !Number.isFinite(Number(draft[field])) ||
        Number(draft[field]) <= 0 ||
        Number(draft[field]) > (field === 'quantity' ? 1000000000 : 10000000)
      )
        errors[field] =
          'Enter a positive number up to ' +
          (field === 'quantity' ? '1,000,000,000.' : '10,000,000.')
    if (!Object.hasOwn(units, draft.unit)) errors.unit = 'Choose a valid unit.'
  }
  if (step === 2) {
    if (
      !draft.harvestDate ||
      Number.isNaN(Date.parse(draft.harvestDate)) ||
      new Date(draft.harvestDate + 'T12:00:00').toISOString().slice(0, 10) !==
        draft.harvestDate
    )
      errors.harvestDate = 'Choose a valid harvest date.'
    if (!draft.location.trim())
      errors.location = 'Enter the village or city and state.'
    if (!draft.quality.trim())
      errors.quality = 'Describe the produce quality and packing.'
  }
  return errors
}
async function preparePhoto(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type))
    throw new Error('Use a JPEG, PNG or WebP photograph.')
  if (file.size > 8 * 1024 * 1024)
    throw new Error('Each source photo must be smaller than 8 MB.')
  let bitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw new Error(
      'This photograph could not be read. Choose another JPEG, PNG or WebP file.',
    )
  }
  try {
    const scale = Math.min(1, 1000 / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/webp', 0.78)
  } finally {
    bitmap.close()
  }
}
export default function HarvestWizard({ original: initialListing }) {
  const original = useRef(initialListing).current
  const [draft, setDraft] = useState(() =>
    original ? { ...original, photos: [...original.photos] } : { ...empty },
  )
  const [step, setStep] = useState(0),
    [errors, setErrors] = useState({}),
    [message, setMessage] = useState(''),
    [busy, setBusy] = useState(false)
  const titleRef = useRef(null),
    formRef = useRef(null),
    photoInput = useRef(null)
  function update(field, value) {
    setDraft((previous) => ({ ...previous, [field]: value }))
    setErrors((previous) => ({ ...previous, [field]: null }))
    setMessage('')
  }
  function move(next) {
    setStep(next)
    setErrors({})
    setMessage('')
    requestAnimationFrame(() => titleRef.current?.focus())
  }
  function report(errors) {
    setErrors(errors)
    requestAnimationFrame(() =>
      formRef.current?.querySelector('[aria-invalid="true"]')?.focus(),
    )
  }
  const published = useRef(false)
  function submit(event) {
    event.preventDefault()
    if (published.current) return
    const errors = validate(draft, step)
    if (Object.keys(errors).length) {
      report(errors)
      return
    }
    if (step < 3) {
      move(step + 1)
      return
    }
    for (let i = 0; i < 3; i++) {
      const issues = validate(draft, i)
      if (Object.keys(issues).length) {
        setStep(i)
        report(issues)
        return
      }
    }
    try {
      saveListing(
        {
          ...draft,
          crop: draft.crop.trim(),
          variety: draft.variety.trim(),
          quantity: Number(draft.quantity),
          price: Number(draft.price),
          location: draft.location.trim(),
          quality: draft.quality.trim(),
        },
        original,
      )
      published.current = true
      go('farmer/harvest?saved=1')
    } catch (error) {
      setMessage(error.message)
    }
  }
  async function upload(event) {
    const files = Array.from(event.target.files)
    if (!files.length) return
    if (files.length + draft.photos.length > 4) {
      setErrors((previous) => ({
        ...previous,
        photos: 'Use up to four photos. Remove a photo before adding more.',
      }))
      event.target.value = ''
      return
    }
    setBusy(true)
    try {
      const photos = await Promise.all(files.map(preparePhoto))
      setDraft((previous) => ({
        ...previous,
        photos: [...previous.photos, ...photos],
      }))
      setErrors((previous) => ({ ...previous, photos: null }))
    } catch (error) {
      setErrors((previous) => ({
        ...previous,
        photos:
          error.message === 'The source image could not be decoded.'
            ? 'This photograph could not be read. Choose another file.'
            : error.message,
      }))
    } finally {
      setBusy(false)
      if (photoInput.current) photoInput.current.value = ''
    }
  }
  const field = (name, label, type = 'text', extra = {}) => (
    <div className="office-field">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        value={draft[name]}
        onChange={(event) => update(name, event.target.value)}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? name + '-error' : undefined}
        {...extra}
      />
      {errors[name] && (
        <small id={name + '-error'} className="field-error">
          {errors[name]}
        </small>
      )}
    </div>
  )
  return (
    <>
      <PageHeading
        title={
          original ? 'Edit your harvest' : 'A new harvest, a new opportunity.'
        }
      >
        Build a clear listing for your produce. Publishing adds it to this
        browser’s demo.
      </PageHeading>
      <ol className="wizard-steps" aria-label="Listing steps">
        {steps.map((label, index) => (
          <li key={label} aria-current={index === step ? 'step' : undefined}>
            <span>0{index + 1}</span>
            {label}
          </li>
        ))}
      </ol>
      <form className="office-form" ref={formRef} onSubmit={submit} noValidate>
        <div className="wizard-title">
          <p className="office-eyebrow">Step {step + 1} of 4</p>
          <h2 ref={titleRef} tabIndex="-1">
            {steps[step]}
          </h2>
        </div>
        {step === 0 && (
          <>
            <div className="form-grid">
              {field('crop', 'Crop name', 'text', {
                maxLength: 80,
                placeholder: 'e.g. Fresh Tomatoes',
              })}
              {field('variety', 'Variety', 'text', {
                maxLength: 80,
                placeholder: 'e.g. Hybrid',
              })}
            </div>
            <fieldset className="photo-field">
              <legend>Crop photographs</legend>
              <p>
                Add up to four photos. JPEG, PNG or WebP, up to 8 MB each.
                Photos are resized and stored in this browser.
              </p>
              <input
                ref={photoInput}
                id="photos"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                disabled={busy}
                onChange={upload}
                aria-invalid={Boolean(errors.photos)}
                aria-describedby={errors.photos ? 'photos-error' : undefined}
              />
              {errors.photos && (
                <p className="field-error" id="photos-error">
                  {errors.photos}
                </p>
              )}
              <p className="office-caption">
                Or use an illustrative sample photo for this demo
              </p>
              <div className="sample-photo-options">
                {samplePhotos.map((photo) => (
                  <button
                    type="button"
                    key={photo.name}
                    onClick={() => {
                      if (draft.photos.length >= 4) {
                        setErrors((previous) => ({
                          ...previous,
                          photos: 'Use up to four photos.',
                        }))
                        return
                      }
                      update('photos', [...draft.photos, photo.value])
                    }}
                    disabled={busy || draft.photos.includes(photo.value)}
                  >
                    <img src={photo.src} alt="" />
                    Use {photo.name.toLowerCase()} photo
                  </button>
                ))}
              </div>
              <div className="uploaded-photos">
                {draft.photos.map((src, index) => (
                  <figure key={index}>
                    <CropPhoto src={src} alt={'Crop photo ' + (index + 1)} />
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        update(
                          'photos',
                          draft.photos.filter((_, i) => i !== index),
                        )
                      }
                    >
                      Remove photo {index + 1}
                    </button>
                  </figure>
                ))}
              </div>
              {busy && <p role="status">Preparing photographs…</p>}
            </fieldset>
          </>
        )}
        {step === 1 && (
          <>
            <div className="form-grid">
              {field('quantity', 'Available quantity', 'number', {
                min: 0.01,
                max: 1000000000,
                step: 'any',
                inputMode: 'decimal',
              })}
              <div className="office-field">
                <label htmlFor="unit">Unit</label>
                <select
                  id="unit"
                  value={draft.unit}
                  onChange={(event) => update('unit', event.target.value)}
                >
                  <option value="kg">Kilograms (kg)</option>
                  <option value="quintal">Quintals (100 kg)</option>
                  <option value="tonne">Tonnes (1,000 kg)</option>
                </select>
              </div>
              {field(
                'price',
                'Asking price (₹ per ' + draft.unit + ')',
                'number',
                { min: 0.01, max: 10000000, step: 'any', inputMode: 'decimal' },
              )}
            </div>
            <p className="office-caption">
              Use the same unit for your quantity and asking price. Prices are
              illustrative and you can edit them later.
            </p>
          </>
        )}
        {step === 2 && (
          <>
            <div className="form-grid">
              {field('harvestDate', 'Harvest date', 'date', {
                min: '2000-01-01',
                max: '2100-12-31',
              })}
              {field('location', 'Location', 'text', {
                maxLength: 140,
                placeholder: 'Village or city, state',
              })}
            </div>
            <div className="office-field">
              <label htmlFor="quality">Quality & packing information</label>
              <textarea
                id="quality"
                value={draft.quality}
                maxLength={1500}
                rows={4}
                onChange={(event) => update('quality', event.target.value)}
                placeholder="Describe freshness, grading, packing and collection information."
                aria-invalid={Boolean(errors.quality)}
                aria-describedby={errors.quality ? 'quality-error' : undefined}
              />
              {errors.quality && (
                <small id="quality-error" className="field-error">
                  {errors.quality}
                </small>
              )}
            </div>
          </>
        )}
        {step === 3 && (
          <>
            <div className="review-layout">
              <CropPhoto src={draft.photos[0]} alt={draft.crop} />
              <div>
                <span className="office-status">Demo listing</span>
                <h3>{draft.crop}</h3>
                <p>
                  {draft.variety} · {draft.location}
                </p>
                <dl>
                  <div>
                    <dt>Available quantity</dt>
                    <dd>
                      {formatNumber(Number(draft.quantity))} {draft.unit}
                    </dd>
                  </div>
                  <div>
                    <dt>Asking price</dt>
                    <dd>
                      ₹{formatNumber(Number(draft.price))}/{draft.unit}
                    </dd>
                  </div>
                  <div>
                    <dt>Harvest date</dt>
                    <dd>{formatDate(draft.harvestDate)}</dd>
                  </div>
                </dl>
                <p>{draft.quality}</p>
              </div>
            </div>
            <div className="review-thumbnails">
              {draft.photos.slice(1).map((src, index) => (
                <CropPhoto
                  key={index}
                  src={src}
                  alt={'Additional crop photo ' + (index + 2)}
                />
              ))}
            </div>
            <p className="demo-note">
              This publishes a demonstration listing locally. No real buyers are
              notified.
              {original?.status === 'Sold'
                ? ' This listing will remain marked as sold.'
                : ''}
            </p>
          </>
        )}
        {message && (
          <p role="alert" className="office-error">
            {message}
          </p>
        )}
        <div className="wizard-actions">
          {step > 0 ? (
            <button
              type="button"
              className="btn outline"
              onClick={() => move(step - 1)}
              disabled={busy}
            >
              Back
            </button>
          ) : (
            <a className="underlink" href="#/farmer/harvest">
              Cancel
            </a>
          )}
          <button className="btn dark" type="submit" disabled={busy}>
            {step === 3
              ? original
                ? 'Save demo changes'
                : 'Publish demo listing'
              : 'Continue'}
          </button>
        </div>
      </form>
    </>
  )
}
