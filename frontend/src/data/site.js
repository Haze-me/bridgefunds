// Public website branding.
export const site = {
  name: 'BridgeFunds',
  supportEmail: 'support@bridgefundsmanagement.com',
  smartsuppWidgetKey: 'dd980d8a1032a3654dd1e3bde84170f7882a5d7d',
  tagline: '',
  offices: [
    {
      city: 'London',
      address: '38 Seymour Street, London W1H 7BP, United Kingdom',
      neighborhood: 'Marylebone / Portman Village, near Marble Arch',
    },
    {
      city: 'New York',
      address: '505 Eighth Avenue, Suite 1805, New York, NY 10018, United States',
      neighborhood: 'Garment District / Midtown South, Manhattan',
    },
  ],
}

export function officeMapLink(address) {
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(address)
}

// Top menu. An entry with a list instead of a path becomes a dropdown.
export const nav = [
  ['Home', '/'],
  ['About', '/about'],
  ['Plans', '/plan'],
  ['Insights', [
    ['Insights', '/program'],
    ['Important Disclosure', '/important-disclosure'],
    ['Company Certificate of Compliance', '/company-certificate-of-compliance'],
  ]],
  ['Trading Programme', '/admission'],
  ['Business Account', '/business-account'],
  ['Copy Trading', '/copy-trading'],
  ['Contact', '/contact'],
  ['Account', [
    ['Login', '/login'],
    ['Sign up', '/register'],
    ['Business Account', '/business-account'],
    ['How to Buy Crypto', '/how-to-buy-crypto'],
  ]],

]

export const footerLinks = [
  ...nav.flatMap(([label, to]) => (Array.isArray(to) ? to : [[label, to]]))
    .filter(([, path], index, links) => !path || links.findIndex(([, url]) => url === path) === index),
]
