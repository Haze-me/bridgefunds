import { useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { usePortalText } from '../components/PortalChrome'
import { card, pill } from '../components/ui'
import { api } from '../data/api'
import { formatAmount } from '../data/amounts'
import { field } from './Portal'

const money = value => `${formatAmount(value)} USDT`

export function WithdrawalReview() {
  const { t } = usePortalText()
  const { state } = useLocation()
  const navigate = useNavigate()
  const { request, quote } = state ?? {}
  const [destination, setDestination] = useState(quote?.destination ?? '')
  const [editing, setEditing] = useState(!quote?.destination)
  const [status, setStatus] = useState({})
  const sending = useRef(false)
  if (!request || !quote) return <Navigate to="/withdraw" replace />

  async function confirm(event) {
    event.preventDefault()
    if (sending.current) return
    sending.current = true
    setStatus({ busy: true })
    try {
      const record = await api('/withdrawals/', {
        method: 'POST',
        data: { ...request, destination, fee: quote.fee, coin: quote.coin, network: quote.network },
      })
      navigate('/withdraw/submitted', { replace: true, state: { reference: record.reference } })
    } catch (error) {
      setStatus({ error })
    } finally {
      sending.current = false
    }
  }

  return <>
    <Link to="/withdraw" className="font-semibold text-forest underline">{t('Back to withdrawal methods')}</Link>
    <div className="mt-5 grid gap-5 md:grid-cols-2">
      <section className={`${card} p-5 sm:p-7`}>
        <h2 className="text-xl text-forest">{t('Withdrawal summary')}</h2>
        <dl className="mt-4 divide-y divide-ink/10">
          {[
            ['Current available balance', money(quote.available)],
            ['Requested amount', money(request.amount)],
            ['Withdrawal charges', money(quote.fee)],
            ['Estimated remaining balance', money(quote.remaining)],
          ].map(([label, value]) => <div key={label} className="flex flex-wrap justify-between gap-2 py-3">
            <dt>{t(label)}</dt><dd className="font-bold text-forest">{value}</dd>
          </div>)}
        </dl>
      </section>
      <form onSubmit={confirm} className={`${card} grid content-start gap-4 p-5 sm:p-7`}>
        <h2 className="text-xl text-forest">{t('Check your wallet address')}</h2>
        <p>{quote.coin} · {quote.network}</p>
        <p>{t('Check or update the destination for this simulated withdrawal.')}</p>
        <label className="grid gap-2 font-semibold">{t('Simulated destination address')}
          <input className={field} value={destination} readOnly={!editing || status.busy}
            onChange={event => setDestination(event.target.value)} required maxLength={128} />
        </label>
        {status.error && <p role="alert">{status.error.message}</p>}
        <div className="flex flex-wrap gap-2">
          {!editing && <button type="button" className={field} disabled={status.busy} onClick={() => setEditing(true)}>{t('Edit address')}</button>}
          <button type="submit" className={pill} disabled={status.busy}>{t(status.busy ? 'Submitting…' : 'Confirm Withdrawal')}</button>
        </div>
      </form>
    </div>
  </>
}

export function WithdrawalSubmitted() {
  const { t } = usePortalText()
  const { state } = useLocation()
  if (!state?.reference) return <Navigate to="/withdraw/history" replace />
  return <section className={`${card} mx-auto max-w-xl p-6 text-center sm:p-9`}>
    <h2 className="text-2xl text-forest">{t('Your simulated withdrawal is awaiting review')}</h2>
    <p className="mt-3">{t('The requested amount and any fee are reserved while staff review your request.')}</p>
    <p className="mt-3 break-all text-sm">{t('Reference')} {state.reference}</p>
    <Link to="/withdraw/history" className={`${pill} mt-5`}>{t('Withdrawal History')}</Link>
  </section>
}
