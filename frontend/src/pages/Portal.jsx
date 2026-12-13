import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate, useOutletContext } from 'react-router-dom'
import Brand from '../components/Brand'
import MenuToggle from '../components/MenuToggle'
import EmailCode, { EmailCodeActions, useEmailCode } from '../components/EmailCode'
import PasswordForm from '../components/PasswordForm'
import ResponsiveRecords from '../components/ResponsiveRecords'
import { useSessionTimeout } from '../data/sessionTimeout'
import { api } from '../data/api'
import { formatAmount } from '../data/amounts'
import BitcoinChart from '../components/BitcoinChart'
import MarketTicker from '../components/MarketTicker'
import { card, pill, wrap } from '../components/ui'
import { PortalBanner, PortalChat, PortalLanguageBar, PortalLocale, usePortalText } from '../components/PortalChrome'

const navigation = [
  ['Dashboard', '/dashboard'], ['Investment', '/investment'], ['Deposit', '/deposit'],
  ['Withdraw', '/withdraw'], ['Transactions', '/transactions'],
]
const referralLinks = [['Referred Users', '/referrals'], ['Referral Commissions', '/referrals/commissions']]
const accountLinks = [
  ['Profile Settings', '/account'], ['Transfer Balance', '/account/transfer'],
  ['Change password', '/account/password'],
  ['2FA Security', '/account/2fa'], ['Support Ticket', '/account/support'],
]
const dropdowns = [
  ['referrals', 'Referrals', referralLinks, 'md:min-w-52'],
  ['account', 'Account', accountLinks, 'md:min-w-44'],
]
const referralKinds = [
  ['deposit', 'Deposit Commission'], ['interest', 'Interest Commission'], ['investment', 'Investment Commission'],
]
const titles = {
  balance: ['Available Balance', 'dashboard-available.jpg'], interest_balance: ['Interest Wallet Balance', 'dashboard-interest.jpg'],
  bonus_balance: ['Bonus Balance', 'dashboard-bonus.jpg'], total_invest: ['Total Invested', 'dashboard-invested.jpg'],
  total_deposit: ['Total Deposited', 'dashboard-deposited.jpg'], total_withdraw: ['Total Withdrawn', 'dashboard-withdrawn.jpg'],
  referral_earnings: ['Referral Earnings', 'dashboard-referrals.jpg'],
}
export const field = 'rounded-lg border border-ink/20 bg-white px-4 py-3 text-ink'
const sections = {
  investments: ['/investments/plans/', '/investment/history', 'My Investments', 'Select Plan'],
  deposits: ['/deposits/methods/', '/deposit/history', 'Deposit History', 'Proceed to Deposit'],
  withdrawals: ['/withdrawals/methods/', '/withdraw/history', 'Withdrawal History', 'Withdraw Now'],
}
const wallets = {
  deposit: ['Deposit Wallet', 'balance'], interest: ['Interest Wallet', 'interest_balance'],
  bonus: ['Bonus Wallet', 'bonus_balance'], referral: ['Referral Wallet', 'referral_earnings'],
}

function amountUnits(value) {
  const [whole, fraction = ''] = String(value).split('.')
  return BigInt(whole) * 1_000_000n + BigInt(fraction.padEnd(6, '0'))
}

export function useData(path, version = 0) {
  const [result, setResult] = useState({})
  useEffect(() => {
    let active = true
    api(path).then(data => { if (active) setResult({ path, version, data }) },
      error => { if (active) setResult({ path, version, error }) })
    return () => { active = false }
  }, [path, version])
  return result.path === path && result.version === version ? result : {}
}

export function Feedback({ error, loading, children }) {
  const { t } = usePortalText()
  if (error) return <p role="alert" className="mt-4">{error.message}</p>
  if (loading) return <p role="status" className="mt-4">{t('Loading…')}</p>
  return children
}

function PortalHeader({ signedIn }) {
  const { t } = usePortalText()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [openMenu, setOpenMenu] = useState(null)
  const [logout, setLogout] = useState({})
  const header = useRef(null)
  const menuToggle = useRef(null)

  async function signOut() {
    setLogout({ busy: true })
    try {
      await api('/auth/logout/', { method: 'POST' })
      navigate('/login', { replace: true })
    } catch (error) {
      setLogout({ error })
    }
  }

  useEffect(() => {
    setMobileOpen(false)
    setOpenMenu(null)
  }, [pathname])

  useEffect(() => {
    if (!mobileOpen && !openMenu) return
    function closeOutside(event) {
      if (!header.current?.contains(event.target)) setMobileOpen(false)
      const currentMenu = header.current?.querySelector(`[data-portal-menu="${openMenu}"]`)
      if (!currentMenu?.contains(event.target)) setOpenMenu(null)
    }
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [mobileOpen, openMenu])

  function closeOnEscape(event) {
    if (event.key !== 'Escape') return
    if (openMenu) {
      header.current?.querySelector(`[aria-controls="portal-${openMenu}"]`)?.focus()
      setOpenMenu(null)
    } else if (mobileOpen) {
      setMobileOpen(false)
      menuToggle.current?.focus()
    }
  }

  function closeNavigation() {
    setMobileOpen(false)
    setOpenMenu(null)
  }

  return <header ref={header} onKeyDown={closeOnEscape} className="bg-forest px-5 py-4 text-white shadow-md md:py-5">
    <div className="mx-auto grid max-w-[1140px] grid-cols-[1fr_auto] items-center gap-x-3 md:gap-y-4">
      <Link to="/" className="justify-self-start"><Brand onDark /></Link>
      <MenuToggle ref={menuToggle} controls="portal-navigation" open={mobileOpen} label={t('Toggle menu')}
        className="md:hidden" onClick={() => {
          setMobileOpen(!mobileOpen)
          setOpenMenu(null)
        }} />
      <nav id="portal-navigation" aria-label="Member navigation"
        className={`col-span-2 mt-3 max-h-[min(55dvh,30rem)] flex-col divide-y divide-white/10 overflow-y-auto border-t border-white/15 font-nav md:mt-0 md:flex md:max-h-none md:flex-row md:flex-wrap md:gap-x-6 md:gap-y-3 md:divide-y-0 md:overflow-visible md:border-0 ${mobileOpen ? 'flex' : 'hidden'}`}>
        {navigation.map(([text, to]) => (
          <NavLink key={to} to={to} onClick={closeNavigation}
              className={({ isActive }) => `block py-2.5 md:py-0 ${isActive ? 'text-gold' : 'text-white hover:text-sage'}`}>{t(text)}</NavLink>
        ))}
        {dropdowns.map(([key, label, links, width]) => {
          const expanded = openMenu === key
          const menuId = `portal-${key}`
          return <div key={key} data-portal-menu={key} className="relative">
            <button type="button" aria-expanded={expanded} aria-controls={menuId} className="w-full cursor-pointer py-2.5 text-left hover:text-sage md:w-auto md:py-0"
              onClick={() => setOpenMenu(previous => previous === key ? null : key)}>
              <span aria-hidden="true">{expanded ? '▾' : '▸'}</span> {t(label)}
            </button>
            <div id={menuId} className={`mb-2 gap-1 rounded-lg bg-forest-dark px-4 py-2 md:absolute md:z-10 md:mb-0 md:mt-2 md:gap-3 md:p-4 md:shadow-lg ${expanded ? 'grid' : 'hidden'} ${width}`}>
              {links.map(([text, to]) => <NavLink key={to} to={to} end onClick={closeNavigation}
                className={({ isActive }) => `py-2 md:py-0 ${isActive ? 'text-gold' : 'hover:text-gold'}`}>{t(text)}</NavLink>)}
              {key === 'account' && signedIn && <button type="button" onClick={signOut} disabled={logout.busy}
                className="border-t border-white/20 py-2 text-left hover:text-gold disabled:opacity-60 md:pb-0 md:pt-3">{t('Logout')}</button>}
            </div>
          </div>
        })}
        {logout.error && <p role="alert" className="w-full text-sm text-sage">{logout.error.message}</p>}
      </nav>
    </div>
  </header>
}

export function PortalLayout() {
  return <PortalLocale><PortalShell /></PortalLocale>
}

function PortalShell() {
  const { t } = usePortalText()
  const { data: user, error } = useData('/account/')
  useSessionTimeout(Boolean(user), '/login')
  if (error?.status === 401) return <Navigate to="/login" replace />
  return (
    <>
      <PortalLanguageBar aboveTicker={Boolean(user)} />
      <PortalHeader signedIn={Boolean(user)} />
      <PortalBanner />
      <main className={`${wrap} pt-8 pb-24`}>
        <p className="mb-5 rounded-xl bg-sage px-5 py-3 font-bold text-forest">{t('')}</p>
        <Feedback error={error} loading={!user}>
          {user && <Outlet context={user} />}
        </Feedback>
      </main>
      {user && <>
        <MarketTicker title={t('Cryptocurrency market prices')} />
        <PortalChat />
      </>}
    </>
  )
}

export function Dashboard() {
  const { t } = usePortalText()
  const { data, error } = useData('/dashboard/')
  const { data: recent, error: recentError } = useData('/transactions/recent/')
  return <>
    <ReferralCode />
    <Feedback error={error} loading={!data}>
      {data && <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Object.entries(titles).map(([key, [title, icon]]) => <article key={key} className={`${card} flex flex-col items-center justify-center px-5 py-6 text-center ${key === 'referral_earnings' ? 'sm:col-span-2 lg:col-span-1 lg:col-start-2' : ''}`}>
          <img src={`${import.meta.env.BASE_URL}images/${icon}`} alt="" width="48" height="48" className="size-12 rounded-full object-contain" />
          <h2 className="mt-3 text-base text-ink">{t(title)}</h2>
          <p className="mt-1 max-w-full break-words font-display text-3xl font-bold tabular-nums text-forest">{formatAmount(data[key])}</p>
          <span className="mt-1 text-xs font-semibold tracking-wide text-ink/70">USDT</span>
          {key === 'interest_balance' && data.interest_pending != null && (
            <div className="mt-3 w-full border-t border-ink/10 pt-3 text-sm">
              <p>{t('Earned, awaiting payout')} <strong className="text-forest">{formatAmount(data.interest_pending)} USDT</strong></p>
              <Link to="/investment/history" className="mt-1 inline-block text-forest underline">{t('View payout dates')}</Link>
            </div>
          )}
        </article>)}
      </div>}
    </Feedback>
    <section className="mt-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl text-forest">{t('Recent activity')}</h2>
        <Link to="/transactions" className="font-bold text-brand hover:underline">{t('Transactions')}</Link>
      </div>
      <Feedback error={recentError} loading={!recent}>
        {recent && <Table rows={recent} columns={['date', 'reference', 'amount', 'wallet', 'description', 'post_balance']} />}
      </Feedback>
    </section>
    <section className="mt-10" aria-labelledby="dashboard-market-chart">
      <h2 id="dashboard-market-chart" className="text-2xl text-forest">{t('Bitcoin market chart')}</h2>
      <div className={`${card} mt-4 overflow-hidden`}>
        <BitcoinChart title={t('Interactive Bitcoin to US dollar chart')} />
      </div>
    </section>
  </>
}

const columnLabels = {
  reference: 'Reference', date: 'Date', created_at: 'Date', starts_at: 'Start date',
  matures_at: 'Maturity date', method: 'Method', plan: 'Plan', amount: 'Amount (USDT)',
  status: 'Status', fee: 'Fee (USDT)', identifier: 'Non-payable identifier',
  illustrative_rate: 'Illustrative rate (%)', description: 'Description', type: 'Type',
  username: 'Username', name: 'Name', source: 'From', level: 'Level', percent: 'Percent',
  source_wallet: 'Source wallet',
  has_proof: 'Proof',
  wallet: 'Wallet', post_balance: 'Post balance (USDT)', earned: 'Earned interest (USDT)', received: 'Received interest (USDT)',
  next_payment: 'Next payment', details: 'Details',
}
const decimalColumns = new Set(['amount', 'fee', 'illustrative_rate', 'percent', 'earned', 'received', 'post_balance'])
const dateColumns = new Set(['date', 'created_at', 'starts_at', 'matures_at', 'next_payment'])

function Table({ rows, columns, detailsBase }) {
  const { lang, t } = usePortalText()
  if (!rows.length) return <p className="mt-4">{t('No records yet.')}</p>
  const displayStatuses = { pending: 'Pending', confirmed: 'Confirmed', rejected: 'Rejected', expired: 'Expired', approved: 'Approved', completed: 'Completed', active: 'Active', matured: 'Matured' }
  function value(row, key) {
    if (key === 'source_wallet' || key === 'wallet') return t(wallets[row[key]]?.[0])
    if (key === 'has_proof') return t(row[key] ? 'Uploaded' : 'No slip')
    if (key === 'status' && displayStatuses[row[key]]) return t(displayStatuses[row[key]])
    if (key === 'details') return <Link className="font-bold text-brand underline" to={`${detailsBase}/${row.reference}`}>{t('View')}</Link>
    if (dateColumns.has(key)) return row[key] ? <time dateTime={row[key]}>{new Date(row[key]).toLocaleString(lang)}</time> : '—'
    return decimalColumns.has(key) ? formatAmount(row[key]) : key === 'type' ? t(row[key]) : row[key]
  }
  return <div className="mt-4 rounded-xl bg-white">
    <ResponsiveRecords columns={columns.map(key => ({ key, label: t(columnLabels[key]) }))} rows={rows}
      rowKey={(row, index) => row.reference ? `${row.reference}:${row.wallet ?? ''}` : index} renderCell={value} />
  </div>
}

export function RecordHistory({ path, columns, version, detailsBase }) {
  const { t } = usePortalText()
  const [page, setPage] = useState(1)
  const { data, error } = useData(`${path}${path.includes('?') ? '&' : '?'}page=${page}`, version)
  return <Feedback error={error} loading={!data}>
    {data && <>
      <Table rows={data.results} columns={detailsBase ? [...columns, 'details'] : columns} detailsBase={detailsBase} />
      {(data.previous || data.next) && <div className="mt-4 flex flex-wrap items-center gap-3">
        <button className={field} disabled={!data.previous} onClick={() => setPage(page - 1)}>{t('Previous')}</button>
        <span>{t('Page')} {page}</span>
        <button className={field} disabled={!data.next} onClick={() => setPage(page + 1)}>{t('Next')}</button>
      </div>}
    </>}
  </Feedback>
}

const depositIcons = new Map([
  ['btc', 'btc'],
  ['eth', 'ethereum'],
  ['usdt-erc20', 'tether'],
  ['usdt-trc20', 'tether'],
  ['doge', 'doge'],
])
const legacyDepositTypes = ['btc', 'eth', 'usdt-erc20', 'usdt-trc20', 'doge']


function DepositOption({ option, action, active, busy, onSelect }) {
  const { t } = usePortalText()
  const identifierField = useRef(null)
  const [copyStatus, setCopyStatus] = useState('')
  const legacyType = /^fictional-([1-5])$/.exec(option.code)?.[1]
  const icon = depositIcons.get(option.coin_type || legacyDepositTypes[Number(legacyType) - 1])

  async function copyIdentifier() {
    try {
      await navigator.clipboard.writeText(option.identifier)
      setCopyStatus('Identifier copied.')
    } catch {
      identifierField.current?.focus()
      identifierField.current?.select()
      setCopyStatus('Identifier selected. Copy it manually.')
    }
  }

  return <article className={`${card} grid w-full min-w-0 items-center gap-5 p-4 sm:w-auto sm:basis-[calc(50%_-_0.625rem)] sm:p-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] ${active ? 'ring-2 ring-gold' : ''}`}>
    {icon ? <img src={`${import.meta.env.BASE_URL}images/deposit-${icon}.jpg`} alt=""
      width="96" height="96" className="mx-auto size-20 rounded-full object-contain lg:size-24" />
      : <div aria-hidden="true" className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-forest font-display text-5xl font-bold text-gold lg:h-24 lg:w-24 lg:text-6xl">₮</div>}
    <div className="min-w-0 divide-y divide-dashed divide-ink/15 rounded-xl border border-dashed border-ink/15 text-center">
      <h2 className="break-words px-3 py-3 text-lg text-forest">{option.name}</h2>
      <p className="px-3 py-3 text-sm">{t('Deposit fee')} <strong>0 USDT</strong></p>
      <p className="px-3 py-3 text-sm font-semibold text-ink">{t('Copy the wallet address below.')}</p>
      <div className="px-3 py-3">
        <div className="flex rounded-lg border border-ink/15">
          <input ref={identifierField} aria-label={`Identifier for ${option.name}`} readOnly value={option.identifier}
            onFocus={event => event.target.select()} className="min-w-0 flex-1 rounded-l-lg bg-paper px-3 py-2.5 font-mono text-xs text-forest" />
          <button type="button" onClick={copyIdentifier} className="shrink-0 rounded-r-lg bg-forest px-3 py-2.5 text-xs font-bold text-white hover:bg-forest-dark">
            {t(copyStatus === 'Identifier copied.' ? 'Copied' : 'Copy')}
          </button>
        </div>
        <p role="status" className="sr-only">{t(copyStatus)}</p>
      </div>
      <div className="p-3">
        <button type="button" className={`${pill} w-full px-4 text-sm`} disabled={busy} onClick={() => onSelect(option.id)}>{t(action)}</button>
      </div>
    </div>
  </article>
}

const withdrawalIcons = new Map([
  ['BTC', 'deposit-btc.jpg'],
  ['ETH', 'deposit-ethereum.jpg'],
  ['USDT', 'deposit-tether.jpg'],
])

function OperationOption({ option, kind, action, active, busy, onSelect }) {
  const { t } = usePortalText()
  if (kind === 'deposits') {
    return <DepositOption option={option} action={action} active={active} busy={busy} onSelect={onSelect} />
  }
  const investment = kind === 'investments'
  const icon = withdrawalIcons.get(option.coin?.trim().toUpperCase())
  return <article className={`${card} w-full min-w-0 p-5 sm:w-auto sm:basis-[calc(50%_-_0.625rem)] ${investment ? 'flex flex-col text-center lg:basis-[calc(25%_-_1rem)]' : 'grid items-center gap-4 sm:grid-cols-[auto_minmax(0,1fr)]'} ${active ? 'ring-2 ring-gold' : ''}`}>
    {!investment && (icon
      ? <img src={`${import.meta.env.BASE_URL}images/${icon}`} alt="" width="56" height="56" className="mx-auto size-14 rounded-xl object-contain" />
      : <span aria-hidden="true" className="grid min-h-14 min-w-14 place-items-center rounded-2xl bg-sage px-2 font-display text-lg font-bold text-forest">{option.coin}</span>)}
    <div className={`flex min-w-0 flex-1 flex-col gap-4 ${investment ? 'h-full' : ''}`}>
      <h2 className="break-words text-xl text-forest">{option.name}</h2>
      {investment ? <dl className="grid flex-1 divide-y divide-ink/10 text-sm">
        <div className="py-3"><dt>{t(option.payout_schedule === 'term' ? 'Illustrative return over the term' : 'Illustrative daily rate')}</dt><dd className="font-bold">{formatAmount(option.illustrative_rate)}%</dd></div>
        <div className="py-3"><dt>{t('Duration')}</dt><dd className="font-bold">{option.duration_months ? `${option.duration_months} ${t(option.duration_months === 1 ? 'month' : 'months')}` : `${option.duration_days} ${t('days')}`}</dd></div>
        <div className="py-3"><dt>{t('Interest payouts')}</dt><dd className="font-bold">{t(option.payout_schedule === 'weekly' ? 'Weekly and at maturity' : 'At maturity')}</dd></div>
        <div className="py-3"><dt>{t('Investment range')}</dt><dd className="break-words font-bold text-forest">{formatAmount(option.minimum)}–{formatAmount(option.maximum)} USDT</dd></div>
      </dl> : <div className="rounded-lg bg-paper p-3 text-sm"><p>{option.coin} · {option.network}</p><p>{t('Fee')} <strong>{formatAmount(option.fee)} USDT</strong></p></div>}
      <button type="button" className={`${pill} w-full px-4 text-sm`} disabled={busy} onClick={() => onSelect(option.id)}>{t(action)}</button>
    </div>
  </article>
}

function OperationDialog({ title, close, children }) {
  const { t } = usePortalText()
  const dialog = useRef(null)
  useEffect(() => {
    const element = dialog.current
    element.showModal()
    element.querySelector('input[name="amount"]')?.focus()
    return () => element.close()
  }, [])

  return <dialog ref={dialog} aria-labelledby="operation-dialog-title" className="m-auto w-full max-w-[calc(100%_-_2rem)] rounded-2xl border border-ink/15 bg-white p-0 text-ink shadow-xl backdrop:bg-forest-dark/65 sm:max-w-lg"
    onCancel={event => { event.preventDefault(); close() }}>
    <header className="flex items-center justify-between gap-4 border-b border-ink/10 px-5 py-4">
      <h2 id="operation-dialog-title" className="text-xl text-forest">{title}</h2>
      <button aria-label={t('Close')} type="button" onClick={close} className="rounded px-2 text-2xl hover:bg-sage">×</button>
    </header>
    {children}
  </dialog>
}

function DepositAmountDialog({ option, dismiss, next }) {
  const { t } = usePortalText()
  function submit(event) {
    event.preventDefault()
    const input = event.currentTarget.elements.amount
    if (!/[1-9]/.test(input.value)) {
      input.setCustomValidity(t('Enter a positive amount with up to six decimal places.'))
      input.reportValidity()
      return
    }
    next(input.value)
  }

  return <OperationDialog title={option.name} close={dismiss}>
    <form onSubmit={submit}>
      <div className="px-5 py-6">
        <label className="grid gap-2 font-bold">{t('Enter a deposit amount')}
          <span className="flex overflow-hidden rounded-lg border border-ink/20">
            <input name="amount" inputMode="decimal" pattern="[0-9]{1,12}([.][0-9]{1,6})?" required placeholder="0"
              onInput={event => event.currentTarget.setCustomValidity('')} className="min-w-0 flex-1 px-4 py-3" />
            <span className="bg-sage px-4 py-3 text-sm text-forest">USDT</span>
          </span>
        </label>
      </div>
      <footer className="flex justify-end gap-3 border-t border-ink/10 px-5 py-4">
        <button type="button" className={field} onClick={dismiss}>{t('Close')}</button>
        <button type="submit" className={pill}>{t('Next')}</button>
      </footer>
    </form>
  </OperationDialog>
}

export function Operation({ kind }) {
  const { t } = usePortalText()
  const navigate = useNavigate()
  const isDeposit = kind === 'deposits'
  const isWithdrawal = kind === 'withdrawals'
  const [optionsPath, historyPath, historyLabel, action] = sections[kind]
  const { data: options, error } = useData(optionsPath)
  const [target, setTarget] = useState('')
  const [source, setSource] = useState('deposit')
  const [amount, setAmount] = useState('')
  const { data: balances, error: balanceError } = useData('/dashboard/')
  const [review, setReview] = useState(false)
  const [status, setStatus] = useState({})
  const attempt = useRef(null)
  const selected = options?.find(option => String(option.id) === target)

  function select(id) {
    setStatus({})
    setReview(false)
    setAmount('')
    setSource('deposit')
    setTarget(String(id))
  }

  async function submit(event) {
    event.preventDefault()
    if (!selected || status.busy) return
    if (isWithdrawal) {
      if (!/[1-9]/.test(amount)) {
        setStatus({ error: new Error(t('Enter a positive amount with up to six decimal places.')) })
        return
      }
      setStatus({ busy: true })
      try {
        const request = { target: selected.id, amount, source_wallet: source, request_key: crypto.randomUUID() }
        const quote = await api('/withdrawals/quote/', { method: 'POST', data: request })
        navigate('/withdraw/review', { state: { request, quote } })
      } catch (error) {
        setStatus({ error })
      }
      return
    }
    if (!review) {
      if (!/[1-9]/.test(amount)) {
        setStatus({ error: new Error(t('Enter a positive amount with up to six decimal places.')) })
        return
      }
      if (!balances) {
        setStatus({ error: new Error(t('Your wallet balance is unavailable. Refresh the page and try again.')) })
        return
      }
      const available = balances[wallets[source][1]]
      const funds = amountUnits(available)
      const requested = amountUnits(amount)
      const minimum = amountUnits(selected.minimum)
      const maximum = amountUnits(selected.maximum)
      const wallet = t(wallets[source][0])
      let message
      if (funds < minimum) {
        message = `Your ${wallet} has ${formatAmount(available)} USDT available. This plan requires at least ${formatAmount(selected.minimum)} USDT.`
      } else if (requested < minimum || requested > maximum) {
        message = `Enter an amount between ${formatAmount(selected.minimum)} and ${formatAmount(selected.maximum)} USDT for this plan.`
      } else if (requested > funds) {
        message = `You requested ${formatAmount(amount)} USDT, but your ${wallet} has ${formatAmount(available)} USDT available.`
      }
      if (message) {
        setStatus({ error: new Error(message) })
        return
      }
      setStatus({})
      setReview(true)
      return
    }
    const signature = `${target}:${amount}:${source}`
    if (attempt.current?.signature !== signature) attempt.current = { signature, key: crypto.randomUUID() }
    setStatus({ busy: true })
    try {
      const item = await api(`/${kind}/`, { method: 'POST', data: { target, amount, source_wallet: source, request_key: attempt.current.key } })
      navigate(historyPath, { state: { reference: item.reference } })
    } catch (error) {
      setStatus({ error })
    }
  }
  return <>
    <div className="flex justify-end">
      <Link to={historyPath} className={pill}>{t(historyLabel)}</Link>
    </div>
    <Feedback error={error} loading={!options}>
      {options?.length ? <div className="mt-7 flex flex-wrap justify-center gap-5">
        {options.map(option => <OperationOption key={option.id} option={option} kind={kind} action={action}
          active={selected?.id === option.id} busy={status.busy} onSelect={select} />)}
      </div> : <p className="mt-6 rounded-xl bg-white p-5">{t('No options are available right now.')}</p>}
      {isDeposit && selected && <DepositAmountDialog option={selected} dismiss={() => setTarget('')} next={value => {
        setTarget('')
        navigate('/deposit/confirm', { state: { target: selected.id, amount: value, requestKey: crypto.randomUUID() } })
      }} />}
      {!isDeposit && selected && <OperationDialog key={selected.id} title={selected.name}
        close={() => { if (!status.busy) setTarget('') }}>
        <form onSubmit={submit} className="grid gap-4 px-5 py-6">
        {review ? <dl className="grid gap-3 rounded-xl bg-paper p-4">
          <div className="flex flex-wrap justify-between gap-2"><dt>{t('Source wallet')}</dt><dd className="font-bold">{t(wallets[source][0])}</dd></div>
          <div className="flex flex-wrap justify-between gap-2"><dt>{t('Amount USDT)')}</dt><dd className="font-bold">{formatAmount(amount)} USDT</dd></div>
          {selected.fee != null && <div className="flex flex-wrap justify-between gap-2"><dt>{t('Fee')}</dt><dd className="font-bold">{formatAmount(selected.fee)} USDT</dd></div>}
        </dl> : <>
        <label className="grid gap-2">{t('Source wallet')}
            <select className={field} value={source} onChange={event => setSource(event.target.value)}>
              {(kind === 'investments' ? ['deposit', 'bonus'] : ['deposit', 'interest', 'referral']).map(key => (
                <option key={key} value={key}>{t(wallets[key][0])}</option>
              ))}
            </select>
        </label>
        <Feedback error={balanceError} loading={!balances}>
          {balances && <p>{t('Available Balance')} <strong>{formatAmount(balances[source === 'referral' ? 'referral_withdrawable' : wallets[source][1]])} USDT</strong></p>}
        </Feedback>
        {source === 'referral' && <p className="text-sm">{t('Referral earnings become available to withdraw seven days after they are credited.')}</p>}
        {selected.fee != null && <p>{t('Fee')} {formatAmount(selected.fee)} USDT</p>}
        {kind === 'investments' && <p>{t('Investment range')} {formatAmount(selected.minimum)}–{formatAmount(selected.maximum)} USDT</p>}
        <label className="grid gap-2">{t('Amount (USDT)')}
          <input name="amount" className={field} inputMode="decimal" pattern="[0-9]{1,12}([.][0-9]{1,6})?" required value={amount} onChange={event => setAmount(event.target.value)} />
        </label>
        </>}
        <div className="flex flex-wrap justify-end gap-3">
          {review && <button type="button" className={field} disabled={status.busy} onClick={() => { setStatus({}); setReview(false) }}>{t('Edit')}</button>}
          <button className={pill} type="submit" disabled={status.busy}>{t(status.busy ? 'Submitting…' : isWithdrawal ? 'Confirm' : review ? 'Confirm request' : 'Next')}</button>
        </div>
        {status.error && <p role="alert">{status.error.message}</p>}
      </form></OperationDialog>}
    </Feedback>
  </>
}

export function TransferBalance() {
  const { t } = usePortalText()
  const [amount, setAmount] = useState('')
  const [version, setVersion] = useState(0)
  const [status, setStatus] = useState({})
  const attempt = useRef(null)
  const { data: balances, error } = useData('/dashboard/', version)

  async function submit(event) {
    event.preventDefault()
    if (attempt.current?.amount !== amount) attempt.current = { amount, key: crypto.randomUUID() }
    setStatus({ busy: true })
    try {
      const item = await api('/account/transfer/', { method: 'POST', data: { amount, request_key: attempt.current.key } })
      attempt.current = null
      setAmount('')
      setStatus({ message: `Transferred ${formatAmount(item.amount)} USDT. Reference ${item.reference}.` })
      setVersion(value => value + 1)
    } catch (error) {
      setStatus({ error })
    }
  }

  return <>
    <form onSubmit={submit} className={`${card} mt-6 grid max-w-xl gap-4 p-6`}>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-2">{t('From')}<input className={field} value={t('Interest Wallet')} readOnly /></label>
        <label className="grid gap-2">{t('To')}<input className={field} value={t('Deposit Wallet')} readOnly /></label>
      </div>
      <p>{t('Fee')} <strong>0 USDT</strong></p>
      <Feedback error={error} loading={!balances}>
        {balances && <p>{t('Available interest')} {formatAmount(balances.interest_balance)} USDT</p>}
      </Feedback>
      <label className="grid gap-2">{t('Amount (USDT)')}
        <input className={field} inputMode="decimal" pattern="[0-9]+([.][0-9]{1,6})?" required value={amount} onChange={event => setAmount(event.target.value)} />
      </label>
      <button type="submit" className={pill} disabled={status.busy || !balances}>{t('Transfer')}</button>
      {status.error && <p role="alert">{status.error.message}</p>}
      {status.message && <p role="status" className="break-words">{status.message}</p>}
    </form>
    <h2 className="mt-8 text-2xl">{t('Transfer history')}</h2>
    <RecordHistory key={version} path="/transactions/interest/?type=wallet_transfer" version={version} columns={['reference', 'date', 'amount', 'description', 'status']} />
  </>
}

export function Transactions({ wallet = 'deposit' }) {
  const { t } = usePortalText()
  const [ordering, setOrdering] = useState('-date')
  const [type, setType] = useState('')
  const path = `/transactions/${wallet}/?${new URLSearchParams({ ordering, type })}`
  return <>
    <div className="mt-6 flex flex-wrap gap-4">
      <NavLink to="/transactions" end className={({ isActive }) => isActive ? pill : field}>{t('Deposit Wallet')}</NavLink>
      <NavLink to="/transactions/interest" className={({ isActive }) => isActive ? pill : field}>{t('Interest Wallet')}</NavLink>
      <select aria-label="Sort order" className={field} value={ordering} onChange={event => setOrdering(event.target.value)}>
        <option value="-date">{t('Newest first')}</option><option value="date">{t('Oldest first')}</option>
        <option value="-amount">{t('Highest amount')}</option><option value="amount">{t('Lowest amount')}</option>
      </select>
      <input aria-label={t('Filter by type')} className={field} placeholder={t('Filter by type')} value={type} onChange={event => setType(event.target.value)} />
    </div>
    <RecordHistory key={path} path={path} columns={['date', 'reference', 'description', 'amount', 'post_balance']} />
  </>
}

function ReferralCode() {
  const { t } = usePortalText()
  const { data, error } = useData('/referrals/')
  const [copyStatus, setCopyStatus] = useState('')
  const referralCode = data?.code ?? ''

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(referralCode)
      setCopyStatus('Referral code copied.')
    } catch {
      setCopyStatus('Copy is unavailable. Select the code to copy it manually.')
    }
  }

  return <Feedback error={error} loading={!data}>
    {data && <div className="mt-4 rounded-2xl border border-ink/10 bg-white p-4 shadow-sm sm:p-5">
      <label className="block font-bold" htmlFor="referral-code">{t('Your referral code')}</label>
      <div className="mt-2 grid gap-2 sm:flex sm:gap-0">
        <input id="referral-code" className={`${field} min-w-0 flex-1 bg-paper font-mono text-xs [padding-inline:0.5rem] sm:rounded-r-none sm:[padding-inline:1rem]`} value={referralCode} readOnly onFocus={event => event.target.select()} />
        <button type="button" className="rounded-lg bg-forest px-5 py-3 text-sm font-bold text-white hover:bg-forest-dark sm:rounded-l-none" onClick={copyCode}>{t('Copy')}</button>
      </div>
      {copyStatus && <p role="status" className="mt-2">{t(copyStatus)}</p>}
    </div>}
  </Feedback>
}

export function Referrals({ commissions = false }) {
  const { t } = usePortalText()
  const [kind, setKind] = useState('deposit')
  return <>
    <ReferralCode />
    {commissions ? <>
      <div role="group" aria-label="Commission types" className="mt-6 flex flex-wrap gap-3">
        {referralKinds.map(([value, label]) => <button key={value} type="button" aria-pressed={kind === value}
          onClick={() => setKind(value)} className={kind === value ? pill : field}>{t(label)}</button>)}
      </div>
      <RecordHistory key={kind} path={`/referrals/commissions/?kind=${kind}`} columns={['date', 'source', 'level', 'percent', 'amount', 'type']} />
    </> : <div className="mt-8"><RecordHistory path="/referrals/users/" columns={['name', 'date']} /></div>}
  </>
}

export function Account({ passwordOnly = false }) {
  const { t } = usePortalText()
  const user = useOutletContext()
  const navigate = useNavigate()
  const [status, setStatus] = useState({})
  const email = useEmailCode()
  async function submit(event, path, method, exit = false) {
    event.preventDefault()
    const form = event.currentTarget
    const data = Object.fromEntries(new FormData(form))
    setStatus({ busy: true })
    try {
      const result = await api(path, { method, data: email.fields(data, event.nativeEvent.submitter) })
      if (email.handleResponse(result)) setStatus({})
      else if (exit) navigate('/login', { replace: true })
      else {
        email.reset()
        setStatus({ message: 'Profile saved.' })
      }
    } catch (error) {
      email.handleError(error)
      setStatus({ error })
    }
  }
  return <>
    <div className="mt-6 grid max-w-2xl gap-6">
      {!passwordOnly && <form className={`${card} grid gap-4 p-6`} onSubmit={event => submit(event, '/account/', 'PATCH')}>
        <h2 className="text-xl">{t('Profile Settings')}</h2>
        <p>{user.username}</p>
        <fieldset hidden={Boolean(email.id)} className={email.id ? 'hidden' : 'grid gap-4'}>
        <label className="grid gap-2">{t('First name')}<input className={field} name="first_name" defaultValue={user.first_name} /></label>
        <label className="grid gap-2">{t('Last name')}<input className={field} name="last_name" defaultValue={user.last_name} /></label>
        <label className="grid gap-2">{t('Email')}<input className={field} name="email" type="email" required defaultValue={user.email} /></label>
        </fieldset>
        {email.id && <EmailCode id={email.id} resent={email.resent} field={field} t={t} />}
        <button className={pill} disabled={status.busy}>{t(email.id ? 'Verify and save profile' : 'Save profile')}</button>
        {email.id && <EmailCodeActions resendAt={email.resendAt} busy={status.busy} t={t} onBack={() => { email.reset(); setStatus({}) }} />}
      </form>}
      {passwordOnly && <PasswordForm className={`${card} grid content-start gap-4 p-6`} field={field} button={pill} signInPath="/login" t={t} />}
    </div>
    {!passwordOnly && <form className="mt-6" onSubmit={event => submit(event, '/auth/logout/', 'POST', true)}>
      <button className={pill} disabled={status.busy}>{t('Logout')}</button>
    </form>}
    {status.error && <p role="alert" className="mt-4">{status.error.message}</p>}
    {status.message && <p role="status" className="mt-4">{status.message}</p>}
  </>
}
