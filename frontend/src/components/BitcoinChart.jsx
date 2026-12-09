const chartUrl = 'https://www.tradingview.com/chart/?symbol=BITSTAMP%3ABTCUSD'
const embedUrl = 'https://s.tradingview.com/widgetembed/?symbol=BITSTAMP%3ABTCUSD&interval=D&theme=light&style=1&locale=en&withdateranges=1&allow_symbol_change=0'

export default function BitcoinChart({ title }) {
  return <figure>
    <iframe title={title} src={embedUrl} loading="lazy"
      sandbox="allow-scripts allow-same-origin allow-popups"
      referrerPolicy="strict-origin-when-cross-origin"
      className="block h-[360px] w-full border-0 sm:h-[500px]" />
    <figcaption className="border-t border-ink/10 px-4 py-3 text-sm">
      <a className="font-semibold text-forest underline" href={chartUrl} target="_blank" rel="noreferrer">Open the BTC/USD chart on TradingView</a>
    </figcaption>
  </figure>
}
