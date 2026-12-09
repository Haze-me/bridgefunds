import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import Brand from '../components/Brand'
import { api } from '../data/api'
import { formatAmount } from '../data/amounts'

const panel = 'rounded-2xl border border-forest/10 bg-white p-5 shadow-sm sm:p-6'
const button = 'rounded-lg bg-forest px-4 py-2.5 font-semibold text-white hover:bg-forest-dark disabled:opacity-50'
const secondary = 'rounded-lg border border-forest/20 bg-white px-4 py-2.5 font-semibold text-forest hover:bg-sage disabled:opacity-50'
const input = 'min-w-0 rounded-lg border border-forest/25 bg-white px-3 py-2 text-ink'
const names = { deposits: 'Deposits', withdrawals: 'Withdrawals' }

function useStaffData(path, revision) {
  const [result, setResult] = useState({})
  useEffect(() => {
    let active = true
    api(path).then(
      data => { if (active) setResult({ path, revision, data }) },
      error => { if (active) setResult({ path, revision, error }) },
    )
    return () => { active = false }
  }, [path, revision])
  return result.path === path && result.revision === revision ? result : {}
}

function Notice({ children, error = false }) {
  return <p role={error ? 'alert' : 'status'} className="my-4 rounded-lg bg-sage px-4 py-3 text-forest">{children}</p>
}

function Methods({ section, data, run, busy }) {
  const [editing, setEditing] = useState(null)
  const withdrawal = section === 'withdrawals'
  return <section className={panel}>
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="text-2xl text-forest">Manage methods</h2>
        <p className="mt-1">Visible methods appear when members start a new request.</p>
      </div>
      {data.access.add_method && <button className={button} onClick={() => setEditing({ name: '', active: true, fee: '0', coin: '', network: '' })}>Add method</button>}
    </div>
    {editing && <form key={editing.id ?? 'new'} className="my-5 grid gap-4 rounded-xl bg-paper p-4" onSubmit={event => {
      event.preventDefault()
      const fields = Object.fromEntries(new FormData(event.currentTarget))
      fields.active = fields.active === 'on'
      run(`/staff/${section}/methods/${editing.id ? `${editing.id}/` : ''}`, fields, () => setEditing(null))
    }}>
      <h3 className="text-xl text-forest">{editing.id ? 'Edit method' : 'Add a method'}</h3>
      <label className="grid gap-1 font-semibold">Name shown to members
        <input className={input} name="name" defaultValue={editing.name} required maxLength={100} />
      </label>
      {!withdrawal && <label className="grid gap-1 font-semibold">Deposit identifier
        <input className={input} name="identifier_label" defaultValue={editing.identifier_label ?? ''} maxLength={64} placeholder="Practice deposit 01" />
        <span className="text-sm font-normal">Enter any text up to 64 characters for the non-payable identifier, or leave it blank to use the default.</span>
      </label>}
      {withdrawal && <>
      <label className="grid gap-1 font-semibold">Coin
        <input className={input} name="coin" defaultValue={editing.coin} required maxLength={16} placeholder="e.g. USDT" />
      </label>
      <label className="grid gap-1 font-semibold">Network
        <input className={input} name="network" defaultValue={editing.network} required maxLength={40} placeholder="e.g. TRC20" />
      </label>
      <label className="grid gap-1 font-semibold">Fee in simulated USDT
        <input className={input} name="fee" type="number" min="0" step="0.000001" required defaultValue={editing.fee} />
        <span className="text-sm font-normal">A 100 USDT request with a 2 USDT fee reserves 102 USDT. Rejection releases the full amount.</span>
      </label>
      </>}
      <label className="flex items-center gap-2"><input name="active" type="checkbox" defaultChecked={editing.active} /> Show this method to members</label>
      <div className="flex flex-wrap gap-2">
        <button className={button} disabled={busy}>Save method</button>
        <button type="button" className={secondary} onClick={() => setEditing(null)}>Cancel</button>
      </div>
    </form>}
    {data.methods.length ? <ul className="mt-4 divide-y divide-forest/10">
      {data.methods.map(method => <li key={method.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
        <div>
          <p className="font-semibold text-forest">{method.name}</p>
          {method.identifier && <p className="break-all font-mono text-xs">{method.identifier}</p>}
          <p className="text-sm">{method.active ? 'Visible' : 'Hidden'}{withdrawal && ` · ${method.coin} · ${method.network} · ${formatAmount(method.fee)} USDT fee`}</p>
        </div>
        {data.access.edit_method && <button className={secondary} onClick={() => setEditing(method)}>Edit<span className="sr-only"> {method.name}</span></button>}
      </li>)}
    </ul> : <p className="mt-4">No methods to display.</p>}
  </section>
}

function Requests({ data, section, run, busy, params, setParams }) {
  const [selected, setSelected] = useState(null)
  const status = params.get('status') || ''
  return <section className={panel}>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-2xl text-forest">Review requests</h2>
      <label className="flex items-center gap-2">Status
        <select className={input} value={status} onChange={event => setParams({ section, status: event.target.value })}>
          <option value="">All requests</option>
          {data.statuses.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
    </div>
    {selected && <aside className="mt-4 rounded-xl bg-sage p-4">
      <p className="font-semibold">{selected.label} {formatAmount(selected.record.amount)} USDT for {selected.record.user}?</p>
      <p className="mt-1 break-all text-sm">Reference {selected.record.reference}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button className={button} disabled={busy} onClick={() => run(
          `/staff/${section}/records/${selected.record.id}/`, { status: selected.value }, () => setSelected(null),
        )}>Yes, {selected.label.toLowerCase()} request</button>
        <button className={secondary} disabled={busy} onClick={() => setSelected(null)}>Cancel</button>
      </div>
    </aside>}
    {data.records.length ? <div className="mt-4 overflow-x-auto">
      <table className="w-full min-w-[38rem] text-left text-sm">
        <thead className="bg-sage text-forest"><tr>{['Member and reference', 'Method', 'Amount', 'Status', 'Actions'].map(label =>
          <th key={label} scope="col" className="p-3">{label}</th>)}</tr></thead>
        <tbody>{data.records.map(record => <tr key={record.id} className="border-b border-forest/10 align-top">
          <td className="p-3"><strong>{record.user}</strong>{record.account_name && <p>{record.account_name}</p>}{record.account_email && <p className="break-all">{record.account_email}</p>}<div className="font-mono text-xs">{record.reference}</div><time dateTime={record.created_at}>{new Date(record.created_at).toLocaleString()}</time></td>
          <td className="p-3">{record.method}{record.coin && <p>{record.coin} · {record.network}</p>}{record.wallet && <p className="capitalize">{record.wallet} wallet</p>}{record.destination && <p className="mt-1 break-all font-mono text-xs">{record.destination}</p>}</td>
          <td className="p-3 font-semibold">{formatAmount(record.amount)} USDT{record.fee !== null && <p className="font-normal">{formatAmount(record.fee)} USDT fee</p>}</td>
          <td className="p-3"><span className="rounded-full bg-sage px-2 py-1">{record.status}</span></td>
          <td className="p-3"><div className="flex flex-wrap gap-2">
            {record.has_proof && <a className={secondary} href={`/api/staff/deposits/${record.id}/proof/`}>Download slip</a>}
            {record.actions.map(([value, label]) => <button key={value} className={secondary} disabled={busy} onClick={() => setSelected({ record, value, label })}>{label}</button>)}
          </div></td>
        </tr>)}</tbody>
      </table>
    </div> : <p className="mt-4">No requests match this status.</p>}
    {data.pages > 1 && <div className="mt-4 flex flex-wrap items-center gap-3">
      <button className={secondary} disabled={data.page <= 1} onClick={() => setParams({ section, status, page: data.page - 1 })}>Previous</button>
      <span>Page {data.page} of {data.pages}</span>
      <button className={secondary} disabled={data.page >= data.pages} onClick={() => setParams({ section, status, page: data.page + 1 })}>Next</button>
    </div>}
  </section>
}

function Workflow({ section, revision, onChange, params, setParams }) {
  const [result, setResult] = useState({})
  const { data, error } = useStaffData(`/staff/${section}/?${params}`, revision)
  async function run(path, values, onSuccess) {
    if (result.busy) return
    setResult({ busy: true })
    try {
      const response = await api(path, { method: 'POST', data: values })
      onSuccess()
      setResult({ message: response.message })
      onChange()
    } catch (failure) {
      setResult({ error: failure.message })
    }
  }
  if (error) return <Notice error>{error.message}</Notice>
  return <>
    {result.message && <Notice>{result.message}</Notice>}
    {result.error && <Notice error>{result.error}</Notice>}
    {!data ? <Notice>Loading {section}…</Notice> : <div className="grid gap-5" aria-busy={Boolean(result.busy)}>
      {data.access.view_records && <Requests key={params.toString()} {...{ data, section, run, params, setParams }} busy={result.busy} />}
      {(data.access.view_methods || data.access.add_method) && <Methods {...{ data, section, run }} busy={result.busy} />}
    </div>}
  </>
}

function Management({ groups }) {
  return <>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {groups.map(group => <section className={panel} key={group.name}>
        <h2 className="text-xl text-forest">{group.name}</h2>
        <ul className="mt-3 divide-y divide-forest/10">
          {group.tools.map(tool => <li key={tool.key}>
            <Link className="block py-2 font-semibold text-forest hover:underline" to={`?section=management&tool=${tool.key}`}>{tool.name}</Link>
          </li>)}
        </ul>
      </section>)}
    </div>
    {!groups.length && <Notice>No management tools are assigned to this account.</Notice>}
  </>
}

function EditorField({ field }) {
  const common = { name: field.name, className: input, required: field.required }
  return <label className="grid gap-1 font-semibold text-forest">
    <span>{field.label}</span>
    {field.type === 'checkbox' && <input name={field.name} type="checkbox" defaultChecked={field.value} className="size-5" />}
    {(field.type === 'select' || field.type === 'multiple') && <select {...common} defaultValue={field.value} multiple={field.type === 'multiple'}>
      {field.options.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
    </select>}
    {field.type === 'textarea' && <textarea {...common} defaultValue={field.value} rows={5} />}
    {field.type === 'text' && <input {...common} defaultValue={field.value} />}
    {field.help && <span className="text-sm font-normal text-ink">{field.help}</span>}
  </label>
}

function formatCell(value) {
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  return value ?? '—'
}

function ManagementTool({ tool, params, setParams }) {
  const [revision, setRevision] = useState(0)
  const [notice, setNotice] = useState({})
  const record = params.get('record')
  const creating = record === 'new'
  const base = `/staff/management/${tool}/`
  const path = record && !creating ? `${base}${encodeURIComponent(record)}/` : base
  const query = creating ? '?new=1' : record ? '' : `?page=${encodeURIComponent(params.get('page') ?? '1')}`
  const { data, error } = useStaffData(path + query, revision)
  const list = { section: 'management', tool }
  async function save(event) {
    event.preventDefault()
    if (notice.busy) return
    const values = new FormData(event.currentTarget)
    const payload = Object.fromEntries(data.fields.map(field => [
      field.name,
      field.type === 'checkbox' ? values.has(field.name)
        : field.type === 'multiple' ? values.getAll(field.name) : values.get(field.name),
    ]))
    setNotice({ busy: true })
    try {
      const response = await api(path, { method: 'POST', data: payload })
      setNotice({ message: response.message })
      setRevision(current => current + 1)
      if (creating) setParams({ ...list, record: response.id }, { replace: true })
    } catch (failure) {
      setNotice({ error: failure.message })
    }
  }

  return <section className={panel}>
    <Link className="font-semibold text-forest underline" to={record ? `?section=management&tool=${tool}` : '?section=management'}>
      {record ? 'Back to records' : 'Back to Management'}
    </Link>
    {error && <Notice error>{error.message}</Notice>}
    {notice.error && <Notice error>{notice.error}</Notice>}
    {notice.message && <Notice>{notice.message}</Notice>}
    {!data && !error && <Notice>Loading records…</Notice>}
    {data && <>
      <div className="my-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl text-forest">{data.title}</h2>
        {data.add && <button className={button} onClick={() => setParams({ ...list, record: 'new' })}>Add record</button>}
      </div>
      {data.rows && (data.rows.length ? <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-sage text-forest"><tr>{data.columns.map(column => <th key={column.name} scope="col" className="p-3">{column.label}</th>)}<th scope="col" className="p-3">Details</th></tr></thead>
          <tbody>{data.rows.map(row => <tr key={row.id} className="border-b border-forest/10">
            {row.values.map((value, index) => <td key={data.columns[index].name} className="p-3">{formatCell(value)}</td>)}
            <td className="p-3"><Link className="font-semibold text-forest underline" to={`?section=management&tool=${tool}&record=${row.id}`}>Open</Link></td>
          </tr>)}</tbody>
        </table>
      </div> : <p>No records yet.</p>)}
      {data.pages > 1 && <div className="mt-4 flex items-center gap-3">
        <button className={secondary} disabled={data.page === 1} onClick={() => setParams({ ...list, page: data.page - 1 })}>Previous</button>
        <span>Page {data.page} of {data.pages}</span>
        <button className={secondary} disabled={data.page === data.pages} onClick={() => setParams({ ...list, page: data.page + 1 })}>Next</button>
      </div>}
      {data.details?.length > 0 && <dl className="grid gap-3 sm:grid-cols-2">
        {data.details.map(({ label, value }, index) => <div key={index} className="rounded-lg bg-paper p-3">
          <dt className="text-sm font-semibold">{label}</dt><dd className="whitespace-pre-wrap break-words">{formatCell(value)}</dd>
        </div>)}
      </dl>}
      {data.fields?.length > 0 && <form key={`${record}-${revision}`} className="mt-6 grid max-w-2xl gap-4" onSubmit={save}>
        {data.fields.map(field => <EditorField key={field.name} field={field} />)}
        <button className={`justify-self-start ${button}`} disabled={notice.busy}>Save changes</button>
      </form>}
    </>}
  </section>
}

export default function StaffWorkspace() {
  const [payouts, setPayouts] = useState({})
  const [revision, setRevision] = useState(0)
  const [signOut, setSignOut] = useState({})
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const { data, error } = useStaffData('/staff/', revision)
  const section = params.get('section')
  const management = section === 'management'

  async function processPayouts() {
    setPayouts({ busy: true })
    try {
      const result = await api('/staff/process-payouts/', { method: 'POST' })
      setPayouts({ message: `Due payouts processed. ${result.message}` })
    } catch (error) {
      setPayouts({ error: error.message })
    }
  }
  const tool = params.get('tool')
  const available = data && Object.hasOwn(data.sections, section)
  if (error?.status === 401) return <Navigate to="/staff/sign-in" replace />

  async function logout() {
    setSignOut({ busy: true })
    try {
      await api('/auth/logout/', { method: 'POST' })
      navigate('/staff/sign-in', { replace: true })
    } catch (failure) {
      setSignOut({ error: failure.message })
    }
  }

  return <div className="min-h-screen bg-paper">
    <header className="border-b-4 border-gold bg-forest px-5 py-4 text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
        <Link to="/staff"><Brand onDark /></Link>
        <nav aria-label="Staff navigation" className="flex flex-wrap items-center gap-4">
          <Link to="/staff">Overview</Link>
          {Object.keys(data?.sections ?? {}).map(key => <Link key={key} to={`?section=${key}`} aria-current={section === key ? 'page' : undefined} className={section === key ? 'font-bold underline' : undefined}>{names[key]}</Link>)}
          {data && <Link to="?section=management" aria-current={management ? 'page' : undefined}>Management</Link>}
          {data && <button className="rounded-lg border border-white/40 px-3 py-1.5" disabled={signOut.busy} onClick={logout}>Sign out</button>}
        </nav>
      </div>
    </header>
    <main className="mx-auto max-w-6xl px-5 py-8">
      <p className="mb-3 text-sm font-semibold text-forest">Staff workspace · Simulated USDT</p>
      <h1 className="mb-5 text-4xl text-forest">{management ? 'Management' : available ? names[section] : 'Overview'}</h1>
      {signOut.error && <Notice error>{signOut.error}</Notice>}
      {error && <Notice error>{error.status === 403 ? <>A staff account is required. <Link className="underline" to="/staff/sign-in">Sign in with a staff account</Link></> : error.message}</Notice>}
      {!data && !error && <Notice>Loading staff workspace…</Notice>}
      {data && !section && <>
        <p className="mb-4">Signed in as {data.name}.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {data.can_process_payouts && <section className={panel}>
            <h2 className="text-2xl text-forest">Investment payouts</h2>
            <p className="mt-2">Process scheduled interest and return principal for investments that have matured.</p>
            <button className={`${button} mt-4`} disabled={payouts.busy} onClick={processPayouts}>{payouts.busy ? 'Processing…' : 'Process Due Payouts'}</button>
            {payouts.message && <Notice>{payouts.message}</Notice>}
            {payouts.error && <Notice error>{payouts.error}</Notice>}
          </section>}
          {Object.entries(data.sections).map(([key, access]) => <Link key={key} to={`?section=${key}`} className={`${panel} hover:border-gold`}>
            <h2 className="text-2xl text-forest">{names[key]}</h2>
            <p className="mt-2">{access.pending === null ? 'Manage methods' : `${access.pending} pending requests`}</p>
          </Link>)}
          <Link to="?section=management" className={`${panel} hover:border-gold`}>
            <h2 className="text-2xl text-forest">Management</h2>
            <p className="mt-2">Find tools for users, plans, referrals, support tickets and permissions.</p>
          </Link>
        </div>
      </>}
      {available && <Workflow key={section} {...{ section, revision, params, setParams }} onChange={() => setRevision(value => value + 1)} />}
      {data && management && (tool
        ? <ManagementTool key={tool} {...{ tool, params, setParams }} />
        : <Management groups={data.management} />)}
      {data && section && !available && !management && <Notice error>This section is unavailable for your account.</Notice>}
    </main>
  </div>
}
