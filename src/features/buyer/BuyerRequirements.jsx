import { useRef, useState } from 'react'
import {
  useOffice,
  addRequirement,
  removeRequirement,
} from '@/features/office/store'
import { PageHeading, Dialog } from '@/features/office/Shared'
import { formatDate, formatNumber } from '@/features/office/demoData'
import { validateRequirement } from './selectors'
const blank = {
  crop: '',
  quantity: '',
  unit: 'kg',
  location: '',
  price: '',
  requiredDate: '',
  notes: '',
}
export default function BuyerRequirements() {
  const { buyer } = useOffice()
  const [draft, setDraft] = useState({ ...blank }),
    [errors, setErrors] = useState({}),
    [error, setError] = useState(''),
    [notice, setNotice] = useState(''),
    [removing, setRemoving] = useState(null)
  const form = useRef(null)
  function update(key, value) {
    setDraft((previous) => ({ ...previous, [key]: value }))
    setErrors((previous) => ({ ...previous, [key]: undefined }))
    setError('')
    setNotice('')
  }
  function submit(event) {
    event.preventDefault()
    const issues = validateRequirement(draft)
    setErrors(issues)
    setNotice('')
    if (Object.keys(issues).length) {
      requestAnimationFrame(() =>
        form.current?.querySelector('[aria-invalid="true"]')?.focus(),
      )
      return
    }
    try {
      addRequirement(draft)
      setDraft({ ...blank })
      setError('')
      setNotice('Buying requirement saved in this browser.')
    } catch (error) {
      setError(error.message)
    }
  }
  function field(key, label, type = 'text', extra = {}) {
    return (
      <div className="office-field">
        <label htmlFor={'requirement-' + key}>{label}</label>
        <input
          id={'requirement-' + key}
          type={type}
          value={draft[key]}
          onChange={(event) => update(key, event.target.value)}
          aria-invalid={Boolean(errors[key])}
          aria-describedby={
            errors[key] ? 'requirement-' + key + '-error' : undefined
          }
          {...extra}
        />
        {errors[key] && (
          <small id={'requirement-' + key + '-error'} className="field-error">
            {errors[key]}
          </small>
        )}
      </div>
    )
  }
  return (
    <>
      <PageHeading eyebrow="Procurement desk" title="Buying Requirements">
        A clear brief for your next purchase.
      </PageHeading>
      <div className="buyer-requirements-layout">
        <form ref={form} className="office-form" noValidate onSubmit={submit}>
          <h2>What are you looking for?</h2>
          <p className="office-caption">
            Target price is optional. Leave it blank to disclose an unspecified
            budget in matching.
          </p>
          <p className="office-caption">
            Requirements are saved locally. They are not broadcast to suppliers.
          </p>
          <div className="form-grid">
            {field('crop', 'Desired crop', 'text', { maxLength: 80 })}
            {field('location', 'Preferred location', 'text', {
              maxLength: 140,
            })}
            {field('quantity', 'Required quantity', 'number', {
              min: 0.01,
              max: 1e9,
              step: 'any',
              inputMode: 'decimal',
            })}
            <div className="office-field">
              <label htmlFor="requirement-unit">Quantity unit</label>
              <select
                id="requirement-unit"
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
              'Target price (₹ per ' + draft.unit + ')',
              'number',
              { min: 0.01, max: 1e7, step: 'any', inputMode: 'decimal' },
            )}
            {field('requiredDate', 'Required date', 'date', {
              min: new Date().toLocaleDateString('en-CA'),
            })}
          </div>
          <div className="office-field">
            <label htmlFor="requirement-notes">
              Additional requirements (optional)
            </label>
            <textarea
              rows={4}
              maxLength={1500}
              id="requirement-notes"
              value={draft.notes}
              onChange={(event) => update('notes', event.target.value)}
              placeholder="Preferred grading, packing or collection details."
              aria-invalid={Boolean(errors.notes)}
            />
            {errors.notes && (
              <small className="field-error">{errors.notes}</small>
            )}
          </div>
          {error && (
            <p className="office-error" role="alert">
              {error}
            </p>
          )}
          <p className="office-message" role="status">
            {notice}
          </p>
          <button type="submit" className="btn dark">
            Save buying requirement
          </button>
        </form>
        <section>
          <div className="office-section-title">
            <h2>Your sourcing briefs</h2>
            <span>{buyer.requirements.length} saved</span>
          </div>
          {buyer.requirements.length ? (
            buyer.requirements.map((item) => (
              <article className="buyer-requirement" key={item.id}>
                <span className="office-status">
                  {item.requiredDate < new Date().toLocaleDateString('en-CA')
                    ? 'Past due date'
                    : 'Saved locally'}
                </span>
                <h3>{item.crop}</h3>
                <p>{item.location}</p>
                <dl>
                  <div>
                    <dt>Quantity</dt>
                    <dd>
                      {formatNumber(item.quantity)} {item.unit}
                    </dd>
                  </div>
                  <div>
                    <dt>Target price</dt>
                    <dd>
                      {item.price == null
                        ? 'Not specified'
                        : '₹' + formatNumber(item.price) + '/' + item.unit}
                    </dd>
                  </div>
                  <div>
                    <dt>Required by</dt>
                    <dd>{formatDate(item.requiredDate)}</dd>
                  </div>
                </dl>
                {item.notes && <p>{item.notes}</p>}
                <button
                  className="underlink danger"
                  onClick={() => setRemoving(item)}
                >
                  Remove requirement
                </button>
              </article>
            ))
          ) : (
            <p className="office-empty">
              Your saved requirements will appear here. Add your first sourcing
              brief using this form.
            </p>
          )}
        </section>
      </div>
      {removing && (
        <Dialog
          title="Remove this requirement?"
          dismiss={() => setRemoving(null)}
        >
          <p>
            {removing.crop} · {removing.location}
          </p>
          <div className="wizard-actions">
            <button
              className="btn outline"
              onClick={() => setRemoving(null)}
              autoFocus
            >
              Keep requirement
            </button>
            <button
              className="btn dark"
              onClick={() => {
                try {
                  removeRequirement(removing.id)
                  setRemoving(null)
                  setError('')
                  setNotice('Buying requirement removed.')
                } catch (error) {
                  setError(error.message)
                }
              }}
            >
              Remove requirement
            </button>
          </div>
          {error && (
            <p className="field-error" role="alert">
              {error}
            </p>
          )}
        </Dialog>
      )}
    </>
  )
}
