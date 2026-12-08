// Text-only pages, laid out like the original disclosure page.
import { Link } from 'react-router-dom'
import { wrap } from '../components/ui'

const Document = ({ eyebrow, title, intro, points, icon }) => (
  <>
    <section className="bg-gradient-to-br from-forest to-forest-dark text-white">
      <div className={`${wrap} py-14 md:py-24`}>
        <p className="mb-4 text-sm font-bold uppercase tracking-widest text-gold">{eyebrow}</p>
        <h1 className="max-w-3xl text-4xl leading-tight md:text-5xl">{title}</h1>
        <p className="mt-5 max-w-2xl text-lg text-white/75">{intro}</p>
      </div>
    </section>

    <section className="mx-auto max-w-3xl px-5 py-12 text-base md:py-16">
      <ol className="space-y-4">
        {points.map((point, n) => (
          <li key={point} className="flex gap-4 rounded-2xl border border-ink/10 bg-white p-6 shadow-sm">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sage font-display font-bold text-brand">{n + 1}</span>
            <p className="pt-1.5 text-ink">{point}</p>
          </li>
        ))}
      </ol>

      <div className="mt-10 flex flex-col items-start gap-4 rounded-2xl bg-gradient-to-br from-sage/60 to-sage p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="flex items-center gap-4">
          <span className="text-3xl" aria-hidden="true">{icon}</span>
          <p className="font-bold text-ink">Questions about this page? Get in touch and we will be happy to help.</p>
        </div>
        <Link to="/contact" className="shrink-0 rounded-full bg-forest px-7 py-2.5 font-bold text-white transition hover:bg-forest-dark">Contact us</Link>
      </div>
    </section>
  </>
)

export const Disclosure = () => (
  <Document key="disclosure" eyebrow="Please read" icon="📄" title="Important Disclosure"
    intro="BridgeFunds is an educational investment simulation. Read these limitations before using the portal."
    points={[
      'All balances, investments, deposits, withdrawals, and commissions on BridgeFunds are simulated.',
      'Simulated USDT has no cash value. BridgeFunds cannot accept real payments or cryptocurrency transfers.',
      'Illustrative rates and outcomes are fictional. They do not predict future performance or constitute investment advice.',
      'Use fictional information in deposit slips. Keep passwords, recovery codes, and real wallet details out of uploads and support messages.',
    ]} />
)

export function OperatingStatus({ license = false }) {
  return <Document eyebrow="Educational simulation" icon="📄"
    title={license ? 'Certificate Of License' : 'Certificate of Operation'}
    intro={license
      ? 'BridgeFunds does not hold or claim a financial services license.'
      : 'BridgeFunds operates as a fictional educational simulation and does not claim a certificate of operation for financial services.'}
    points={[
      'BridgeFunds provides practice exercises using simulated USDT.',
      'The platform cannot accept real funds, trade on external markets, or execute cryptocurrency transfers.',
    ]} />
}

export function CryptoGuide() {
  return <Document eyebrow="Crypto basics" title="How to Buy Crypto" icon="📘"
    intro="You can practise on BridgeFunds without buying cryptocurrency. The platform uses simulated USDT."
    points={[
      'In a real purchase, you exchange money for a digital asset. The price and fees can change, and transfers may be irreversible.',
      'On BridgeFunds, open Deposit to create a practice deposit. Use fictional information throughout the exercise.',
      'Once a simulated deposit is approved, check your Deposit Wallet or explore a simulation plan.',
    ]} />
}
