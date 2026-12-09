import { useEffect, useState } from 'react'
import { api } from '../data/api'

const dollars = new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 6,
})
const sample = [
  { coin: 'BTC', price: 47000, change: 0.2 },
  { coin: 'ETH', price: 1400, change: -1.8 },
  { coin: 'USDT', price: 1, change: 0 },
  { coin: 'USDC', price: 1, change: 0 },
  { coin: 'XRP', price: 0.78, change: -0.5 },
  { coin: 'SOL', price: 59, change: -0.3 },
  { coin: 'DOGE', price: 0.1, change: 0.4 },
]

export default function MarketTicker({ title }) {
  const [liveQuotes, setLiveQuotes] = useState([])
  const quotes = liveQuotes.length ? liveQuotes : sample

  useEffect(() => {
    let active = true
    async function refresh() {
      try {
        const { quotes } = await api('/dashboard/market/')
        if (active) setLiveQuotes(quotes)
      } catch {
        if (active) setLiveQuotes([])
      }
    }
    refresh()
    const timer = window.setInterval(refresh, 60_000)
    return () => { active = false; window.clearInterval(timer) }
  }, [])

  return <aside aria-label={title} className="fixed inset-x-0 bottom-0 z-20 flex h-12 items-center overflow-hidden border-t border-forest/15 bg-white text-sm text-forest">
    <span className="shrink-0 border-r border-forest/15 bg-sage px-3 py-2 font-semibold">
      {liveQuotes.length ? 'Kraken' : 'Sample prices'}
    </span>
    <div tabIndex={0} className="min-w-0 flex-1 overflow-hidden hover:overflow-x-auto focus:overflow-x-auto motion-reduce:overflow-x-auto">
      <div className="market-ticker-track flex w-max motion-reduce:animate-none">
        {[false, true].map(duplicate => <ul aria-hidden={duplicate || undefined} key={String(duplicate)} className="flex shrink-0 items-center">
          {quotes.map(({ coin, price, change }) => (
            <li key={coin} className="flex items-center gap-2 whitespace-nowrap border-r border-forest/10 px-5 py-2">
              <strong>{coin}</strong><span>{dollars.format(price)}</span>
              <span className={change < 0 ? 'text-red-700' : 'text-emerald-700'}>{change >= 0 ? '+' : ''}{change.toFixed(2)}%</span>
            </li>
          ))}
        </ul>)}
      </div>
    </div>
  </aside>
}
