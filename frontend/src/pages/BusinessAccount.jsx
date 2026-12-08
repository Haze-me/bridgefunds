import { Button, Eyebrow, wrap } from '../components/ui'

const images = `${import.meta.env.BASE_URL}images/`
const benefits = [
  ['↔', 'Compare approaches', 'Discuss how each participant allocated their hypothetical portfolio.'],
  ['◎', 'Use a shared example', 'Start with one fictional scenario so the group can compare decisions under the same conditions.'],
  ['✓', 'Review outcomes together', 'Identify the assumptions that had the biggest effect on each simulated result.'],
]

const rows = [
  {
    title: 'Account Security at BridgeFunds',
    description: 'Each participant uses their own BridgeFunds account, with separate sign-in details and simulated balances.',
    image: 'business-office.webp',
    alt: 'A person working on a laptop in an office',
  },
  {
    title: 'Two-Factor Authentication',
    description: 'Enable two-factor authentication under Account settings to require a verification code at sign-in. Keep your recovery codes somewhere safe.',
    image: 'topic-trading.webp',
    alt: 'A person reviewing charts on a tablet',
  },
  {
    title: 'Support Team',
    description: 'Signed-in users can open a support ticket or use the portal chat for help with their account or a practice exercise.',
    image: 'business-support.jpg',
    alt: 'People wearing headsets at their desks',
    action: { to: '/contact', label: 'Contact Support' },
  },
  {
    title: 'Security & Protection',
    description: 'Use fictional information in your exercises and uploads. Keep real payment details, wallet addresses, and personal documents out of the simulation.',
    image: 'business-protection.jpg',
    alt: 'A shield inside a safe in front of market chart graphics',
    action: { to: '/important-disclosure', label: 'Read the Disclosure' },
  },
]

export default function BusinessAccount() {
  return (
    <>
      <section className="bg-sage/35">
        <div className={`${wrap} py-12 md:py-16`}>
          <header className="mx-auto mb-6 max-w-3xl md:mb-8">
            <Eyebrow>Business Account</Eyebrow>
            <h1 className="text-4xl leading-tight text-forest md:text-5xl">Build Your Team’s Investing Skills with BridgeFunds</h1>
          </header>
          <img src={`${images}business-meeting.jpg`} alt="A presenter giving a strategy update to a team"
            width="1024" height="1024" className="mx-auto aspect-[16/9] w-full max-w-3xl rounded-2xl object-cover object-[center_35%]" />

          <div className="mx-auto mt-12 grid max-w-3xl gap-8 md:mt-16 md:grid-cols-2">
            <div>
              <Eyebrow>Why practise together</Eyebrow>
              <h2 className="text-3xl text-forest md:text-4xl">See what your team can learn from one scenario</h2>
              <p className="my-4 leading-relaxed">Compare different decisions side by side using simulated USDT. Each team member can practise in their own account, then discuss their approach with the group.</p>
              <Button>Create an Account</Button>
            </div>
            <ul className="space-y-3">
              {benefits.map(([icon, name, text]) => (
                <li key={name} className="flex items-start gap-3 rounded-xl border border-forest/10 bg-white p-4">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-forest font-bold text-white" aria-hidden="true">{icon}</span>
                  <div>
                    <h3 className="text-base text-forest">{name}</h3>
                    <p className="mt-1 text-sm leading-relaxed">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <div className="bg-white">
        <div className={`${wrap} divide-y divide-forest/15 pb-10`}>
          {rows.map(({ title, description, image, alt, action }) => (
            <section key={title} className="mx-auto grid max-w-3xl items-start gap-5 py-8 md:grid-cols-[minmax(0,1fr)_minmax(0,0.75fr)] md:gap-10 md:py-12">
              <div>
                <h2 className="text-2xl text-forest md:text-3xl">{title}</h2>
                <p className="mt-3 leading-relaxed">{description}</p>
                {action && <div className="mt-5"><Button to={action.to}>{action.label}</Button></div>}
              </div>
              <img src={`${images}${image}`} alt={alt} loading="lazy"
                className="aspect-[3/2] w-full rounded-lg object-cover" />
            </section>
          ))}
        </div>
      </div>
    </>
  )
}
