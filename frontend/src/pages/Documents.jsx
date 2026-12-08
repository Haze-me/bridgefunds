// Text-only pages, laid out like the original disclosure page.
import { Link } from 'react-router-dom'
import { wrap } from '../components/ui'

const DocumentBanner = ({ eyebrow, title, intro }) => (
    <section className="bg-gradient-to-br from-forest to-forest-dark text-white">
      <div className={`${wrap} py-14 md:py-24`}>
        <p className="mb-4 text-sm font-bold uppercase tracking-widest text-gold">{eyebrow}</p>
        <h1 className="max-w-3xl text-4xl leading-tight md:text-5xl">{title}</h1>
        <p className="mt-5 max-w-2xl text-lg text-white/75">{intro}</p>
      </div>
    </section>
)

const Document = ({ eyebrow, title, intro, points, icon }) => (
  <>
    <DocumentBanner eyebrow={eyebrow} title={title} intro={intro} />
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
  <>
    <DocumentBanner eyebrow="Please read" title="Important Disclosure"
      intro="BridgeFunds is an educational investment simulation. Read these limitations before using the portal." />
    <article className="mx-auto max-w-[52rem] space-y-5 px-5 py-12 text-sm leading-relaxed text-ink md:py-16 md:text-base">
      <p>BridgeFunds is an educational investment simulation. It gives users a place to explore investment concepts and practise account workflows using fictional balances and scenarios.</p>
      <ol className="list-inside list-decimal space-y-4 marker:font-semibold marker:text-forest">
        {[
          'All balances, investments, interest, deposits, withdrawals, and referral commissions on BridgeFunds are simulated. Simulated USDT has no cash value and cannot be exchanged for money or cryptocurrency.',
          'BridgeFunds accepts no real payments or cryptocurrency transfers. Any deposit identifier shown in the portal is for the practice exercise only.',
          'Deposit requests and withdrawal requests are subject to the platform’s simulated review process. A pending request can change status after review.',
          'Plan examples and illustrative rates describe fictional scenarios. They do not guarantee returns or predict real investment performance. Active practice plan terms are shown in the portal.',
          'Real market conditions can include price changes, costs, and risks that a simulation does not capture. BridgeFunds educational material does not constitute personalised investment advice.',
          'Use fictional information on deposit slips. Keep passwords, recovery codes, real wallet details, and personal financial documents out of uploads and support messages.',
          'Practice activity and its status can be reviewed in the portal. Contact support if you have questions about a request, balance, or account.',
        ].map(point => <li key={point}>{point}</li>)}
      </ol>
      <p>Questions about this disclosure? <Link to="/contact" className="font-semibold text-forest underline underline-offset-4">Contact BridgeFunds support</Link>.</p>
    </article>
  </>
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
  return (
    <section className="bg-sage/35 px-5 py-14 md:py-20">
      <h1 className="mx-auto max-w-xl text-center text-4xl leading-tight text-forest md:text-5xl">How to Buy Crypto</h1>
      <div className="mx-auto mt-9 grid max-w-2xl items-start gap-8 sm:grid-cols-2 md:mt-12 md:gap-12">
        <div>
          <h2 className="text-2xl leading-tight text-forest md:text-3xl">Learn how crypto purchases work</h2>
          <p className="mt-4 leading-relaxed">A crypto purchase exchanges money for a digital asset. Prices and fees can change, and transfers can be irreversible.</p>
          <p className="mt-3 leading-relaxed">BridgeFunds lets you practise with simulated USDT. You can explore the deposit process without making a purchase or sending real funds.</p>
          <Link to="/how-to-enroll" className="mt-6 inline-block rounded-full bg-forest px-6 py-2.5 font-bold text-white hover:bg-forest-dark">View the Simulation Guide</Link>
        </div>
        <img src={`${import.meta.env.BASE_URL}images/crypto-guide.jpg`} alt="A woman smiling at a phone"
          width="736" height="1104" loading="lazy"
          className="mx-auto block h-auto w-full max-w-[15rem] rounded-2xl shadow-[6px_6px_0_var(--color-forest)] sm:mx-0 sm:justify-self-end" />
      </div>
    </section>
  )
}
