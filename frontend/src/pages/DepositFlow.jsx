import { useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { usePortalText } from '../components/PortalChrome'
import { card, pill } from '../components/ui'
import { api } from '../data/api'
import { formatAmount } from '../data/amounts'
import { Feedback, field, useData } from './Portal'

const reviewCard = `${card} mx-auto grid max-w-2xl gap-5 p-5 sm:p-8`
const PROOF_BYTES = 100_000

async function prepareProof(file) {
  let image
  try {
    image = await createImageBitmap(file)
  } catch {
    throw new Error('We couldn’t open this image. Try a PNG or JPEG photo.')
  }
  try {
    if (file.size <= PROOF_BYTES && image.width * image.height <= 4_000_000 &&
        ['image/png', 'image/jpeg'].includes(file.type)) return file

    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d', { alpha: false })
    let scale = Math.min(1, 2000 / Math.max(image.width, image.height))
    while (true) {
      canvas.width = Math.max(1, Math.round(image.width * scale))
      canvas.height = Math.max(1, Math.round(image.height * scale))
      context.fillStyle = 'white'
      context.fillRect(0, 0, canvas.width, canvas.height)
      context.drawImage(image, 0, 0, canvas.width, canvas.height)
      for (const quality of [0.88, 0.76, 0.64, 0.5]) {
        const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', quality))
        if (!blob) throw new Error('We couldn’t prepare this image. Try a different photo.')
        if (blob.size <= PROOF_BYTES) return new File([blob], 'deposit-slip.jpg', { type: 'image/jpeg' })
      }
      scale *= 0.8
    }
  } finally {
    image.close()
  }
}

export function DepositReview({ proof = false }) {
  const { state } = useLocation()
  const navigate = useNavigate()
  const { t } = usePortalText()
  const [copy, setCopy] = useState('')
  const [status, setStatus] = useState({})
  const identifierField = useRef(null)
  const submitting = useRef(false)
  const { data, error } = useData('/deposits/methods/')
  if (!state?.target || !state?.amount || !state?.requestKey) return <Navigate to="/deposit" replace />
  const method = data?.find(option => option.id === state.target)
  const amount = `${formatAmount(state.amount)} USDT`

  async function copyIdentifier() {
    try {
      await navigator.clipboard.writeText(method.identifier)
      setCopy('Simulation identifier copied.')
    } catch {
      identifierField.current?.focus()
      identifierField.current?.select()
      setCopy('Identifier selected. Copy it manually.')
    }
  }

  async function submit(event) {
    event.preventDefault()
    if (submitting.current) return
    const payload = new FormData(event.currentTarget)
    const upload = payload.get('proof')
    if (!upload?.size) {
      setStatus({ error: t('Choose a PNG or JPEG image.') })
      return
    }
    payload.set('target', state.target)
    payload.set('amount', state.amount)
    payload.set('request_key', state.requestKey)
    submitting.current = true
    setStatus({ busy: true })
    try {
      payload.set('proof', await prepareProof(upload))
      const result = await api('/deposits/with-proof/', { method: 'POST', data: payload })
      navigate('/deposit/history', { replace: true, state: { reference: result.reference } })
    } catch (error) {
      setStatus({ error: error.message })
    } finally {
      submitting.current = false
    }
  }

  return <Feedback loading={!data} error={error}>
    {!method ? <Link to="/deposit" className={pill}>{t('Back to deposit methods')}</Link> :
      proof ? <form className={reviewCard} onSubmit={submit}>
        <p className="font-display text-xl font-bold text-forest">{method.name} · {amount}</p>
        <p>{t('A submitted slip creates a pending request. Your balance updates after staff approval.')}</p>
        <label className="grid gap-2 rounded-xl border border-dashed border-ink/25 bg-paper p-4 font-bold text-forest">
          {t('Simulation slip')}
          <span id="slip-hint" className="text-sm font-normal text-ink">{t('Choose a sample PNG or JPEG. Large images are resized and compressed before upload.')}</span>
          <input aria-describedby="slip-hint" name="proof" type="file" accept="image/png,image/jpeg" required className="w-full min-w-0 text-sm file:mr-3 file:rounded-full file:border-0 file:bg-sage file:px-4 file:py-2 file:font-bold file:text-forest" />
        </label>
        {status.error && <p role="alert">{status.error}</p>}
        <button type="submit" className={`${pill} w-full`} disabled={status.busy}>{t(status.busy ? 'Submitting…' : 'Done — View Deposit History')}</button>
        <Link className="text-sm font-bold text-brand hover:underline" to="/deposit/confirm" state={state}>{t('Confirm Deposit')}</Link>
      </form> : <section className={reviewCard}>
        <dl className="divide-y divide-dashed divide-ink/15 rounded-xl border border-ink/15">
          {[
            ['Deposit method', method.name],
            ['Amount (simulated USDT)', amount],
            ['Deposit fee', '0 USDT'],
            ['Simulated total', amount],
            ['Status', t('Awaiting a simulation slip')],
          ].map(([label, value]) => <div className="flex flex-wrap justify-between gap-2 px-4 py-3" key={label}>
            <dt>{t(label)}</dt><dd className="font-bold text-forest">{value}</dd>
          </div>)}
        </dl>
        <div className="rounded-xl bg-sage p-4">
          <label htmlFor="confirmation-identifier" className="font-bold text-forest">{t('Non-payable simulation identifier')}</label>
          <div className="mt-2 flex">
            <input id="confirmation-identifier" className={`${field} min-w-0 flex-1 rounded-r-none font-mono text-xs`}
              ref={identifierField} value={method.identifier} readOnly onFocus={event => event.currentTarget.select()} />
            <button type="button" className="rounded-r-lg bg-forest px-4 text-sm font-bold text-white" onClick={copyIdentifier}>{t('Copy')}</button>
          </div>
          {copy && <p role="status" className="mt-2 text-sm">{t(copy)}</p>}
          <p className="mt-2 text-sm">{t('Use the identifier for this exercise only. Do not send real funds.')}</p>
        </div>
        <Link to="/deposit/proof" state={state} className={`${pill} text-center`}>{t('Payment Completed (Simulation)')}</Link>
        <Link className="text-sm font-bold text-brand hover:underline" to="/deposit">{t('Back to deposit methods')}</Link>
      </section>}
  </Feedback>
}

