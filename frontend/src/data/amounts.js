// Keep the API's decimal precision while removing display-only trailing zeroes.
export function formatAmount(value) {
  if (value == null) return '—'
  const [whole, fraction = ''] = String(value).split('.')
  const decimals = fraction.replace(/0+$/, '')
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return decimals ? `${grouped}.${decimals}` : grouped === '-0' ? '0' : grouped
}
