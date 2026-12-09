import { Link, useLocation, useParams } from 'react-router-dom'
import { usePortalText } from '../components/PortalChrome'
import { card, pill } from '../components/ui'
import { formatAmount } from '../data/amounts'
import { Feedback, RecordHistory, useData } from './Portal'

const histories = {
  investments: {
    base: '/investment', columns: ['plan', 'amount', 'illustrative_rate', 'earned', 'received', 'next_payment', 'status'],
    backLabel: 'Investment Plans',
  },
  deposits: {
    base: '/deposit', columns: ['reference', 'method', 'amount', 'status', 'created_at', 'has_proof'],
    backLabel: 'Deposit Methods',
  },
  withdrawals: {
    base: '/withdraw', columns: ['reference', 'method', 'source_wallet', 'amount', 'fee', 'status', 'created_at'],
    backLabel: 'Withdrawal Methods',
  },
}

const sourceLabels = { deposit: 'Deposit Wallet', interest: 'Interest Wallet', bonus: 'Bonus Wallet', referral: 'Referral Wallet' }
const logStatuses = { pending: 'Pending', approved: 'Approved', completed: 'Completed', confirmed: 'Confirmed',
  rejected: 'Rejected', expired: 'Expired', active: 'Active', matured: 'Matured' }

export function OperationHistory({ kind }) {
  const { state } = useLocation()
  const { t } = usePortalText()
  const { base, backLabel, columns } = histories[kind]
  return <>
    <div className="mb-5 flex flex-wrap items-center justify-end gap-4">
      {state?.reference && <p role="status" className="mr-auto break-all font-semibold text-forest">
        {t(kind === 'deposits' ? 'Deposit submitted for review.' : 'Simulation request recorded.')} {state.reference}
      </p>}
      <Link to={base} className={pill}>{t(backLabel)}</Link>
    </div>
    <RecordHistory path={`/${kind}/`} columns={columns} detailsBase={`${base}/history`} />
  </>
}

export function OperationReceipt({ kind }) {
  const { t, lang } = usePortalText()
  const { reference } = useParams()
  const { base } = histories[kind]
  const { data, error } = useData(`/${kind}/records/${encodeURIComponent(reference)}/`)
  const money = value => `${formatAmount(value)} USDT`
  const datetime = value => value ? new Date(value).toLocaleString(lang) : '—'

  return <>
    <Link className="font-bold text-brand underline" to={`${base}/history`}>{t('Back to history')}</Link>
    <Feedback error={error} loading={!data}>
      {data && <dl className={`${card} mt-5 max-w-2xl divide-y divide-ink/10 px-5`}>
        {[
          ['Reference', data.reference],
          [data.plan ? 'Plan' : 'Method', data.plan ?? data.method],
          ['Amount (USDT)', money(data.amount)],
          ['Status', t(logStatuses[data.status])],
          ['Source wallet', data.source_wallet && t(sourceLabels[data.source_wallet])],
          ['Fee (USDT)', data.fee != null && money(data.fee)],
          ['Coin and network', data.destination && `${data.coin} · ${data.network}`],
          ['Simulated destination address', data.destination],
          ['Date', data.created_at && datetime(data.created_at)],
          ['Start date', data.starts_at && datetime(data.starts_at)],
          ['Maturity date', data.matures_at && datetime(data.matures_at)],
          ['Earned interest (USDT)', data.earned != null && money(data.earned)],
          ['Received interest (USDT)', data.received != null && money(data.received)],
          ['Proof', data.has_proof != null && t(data.has_proof ? 'Uploaded' : 'No slip')],
        ].filter(([, value]) => value).map(([label, value]) => <div key={label} className="flex flex-wrap justify-between gap-2 py-4">
          <dt>{t(label)}</dt><dd className="break-all font-bold text-forest">{value}</dd>
        </div>)}
      </dl>}
    </Feedback>
  </>
}
