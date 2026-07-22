export function buildPaymentUrl(baseLink: string, amount: number): string {
  if (!baseLink) return ''
  
  const url = baseLink.trim().toLowerCase()
  
  // PayPal.me — append /amount
  if (url.includes('paypal.me')) {
    const base = baseLink.replace(/\/+$/, '') // remove trailing slash
    return `${base}/${amount.toFixed(2)}`
  }
  
  // Venmo
  if (url.includes('venmo.com') || url.includes('venmo://')) {
    return `${baseLink}?txn=pay&amount=${amount.toFixed(2)}&note=Invoice%20Payment`
  }
  
  // CashApp
  if (url.includes('cash.app')) {
    const base = baseLink.replace(/\/+$/, '')
    return `${base}/${amount.toFixed(2)}`
  }
  
  // Default — just return as is
  return baseLink
}