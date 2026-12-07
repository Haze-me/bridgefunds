// Business details. All placeholder text: edit freely.
export const site = {
  name: 'HazeMobile',
  tagline: 'Practical tutorials you can learn at your own pace.',
  email: 'hello@example.com',
  phone: '+000 000 0000',
  address: '12 Sample Street, Your City',
}

// Top menu. An entry with a list instead of a path becomes a dropdown.
export const nav = [
  ['Home', '/'],
  ['About', '/about'],
  ['Packages', '/plan'],
  ['Tutorial Programme', [
    ['Tutorial Programme', '/program'],
    ['Certificate of Completion', '/certificate'],
    ['Important Disclosure', '/important-disclosure'],
  ]],
  ['Admission', '/admission'],
  ['Business Account', '/business-account'],
  ['Learn Along', '/copy-trading'],
  ['Contact', '/contact'],
  ['Account', [
    ['Login', '/login'],
    ['Sign up', '/register'],
  ]],
]

export const footerLinks = [
  ...nav.flatMap(([label, to]) => (Array.isArray(to) ? to : [[label, to]])),
  ['How to Enroll', '/how-to-enroll'],
]
