// Public website branding.
export const site = {
  name: 'BridgeFunds',
  tagline: 'Investment education with simulated USDT. BridgeFunds does not accept real funds.',
}

// Top menu. An entry with a list instead of a path becomes a dropdown.
export const nav = [
  ['Home', '/'],
  ['About', '/about'],
  ['Plans', '/plan'],
  ['Insights', [
    ['Insights', '/program'],
    ['Certificate of Operation', '/certificate-of-operation'],
    ['Certificate Of License', '/certificate-of-license'],
    ['Important Disclosure', '/important-disclosure'],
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
    .filter(([, path], index, links) => links.findIndex(([, url]) => url === path) === index),
  ['Simulation Guide', '/how-to-enroll'],
]
