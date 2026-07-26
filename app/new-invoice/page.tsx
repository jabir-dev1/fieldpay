'use client'

import { useState } from 'react'
import { useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { supabase } from '@/app/lib/supabase'
import { useAuth } from '@clerk/nextjs'
import { createAuthClient } from '@/app/lib/supabase'

export default function NewInvoice() {
  const { user } = useUser()
  const {getToken} = useAuth()
  const router = useRouter()
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [taxAmount2, setTaxAmount2] = useState('0')
  const [paymentLink, setPaymentLink] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const subtotal = Number(amount) || 0
  const taxAmount = Number(taxAmount2) || 0
  const total = subtotal + taxAmount

  const generateInvoiceNumber = () => {
    const date = new Date()
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
    return `INV-${year}${month}-${random}`
  }

 const handleSubmit = async () => {
  if (!customerName || !jobDescription || !amount) {
    setError('Please fill in all required fields')
    return
  }

  if (isNaN(Number(amount)) || Number(amount) <= 0) {
    setError('Please enter a valid amount')
    return
  }
  // Payment URL validation
if (paymentLink) {
  const allowedDomains = [
    'paypal.me',
    'paypal.com',
    'venmo.com',
    'cash.app',
    'zelle.com',
    'stripe.com',
    'square.com',
    'cashapp.com'
  ]

  try {
    const url = new URL(paymentLink)
    
    if (url.protocol !== 'https:') {
      setError('Payment link must start with https://')
      return
    }

    const isAllowed = allowedDomains.some(domain =>
      url.hostname === domain || url.hostname.endsWith('.' + domain)
    )

    if (!isAllowed) {
      setError('Payment link must be from PayPal, Venmo, CashApp, Zelle, Stripe or Square')
      return
    }
  } catch {
    setError('Please enter a valid payment URL')
    return
  }
}

  setLoading(true)
  setError('')

  const token = await getToken({ template: 'supabase' })
  const authClient = createAuthClient(token)

  const { data, error: insertError } = await authClient
    .from('invoices')
    .insert([{
      user_id: user?.id,
      customer_name: customerName,
      customer_phone: customerPhone,
      job_description: jobDescription,
      amount: subtotal,
      tax_rate: Number(taxAmount2),
      payment_link: paymentLink,
      status: 'pending',
      invoice_number: generateInvoiceNumber()
    }])
    .select()
    .single()

  if (insertError) {
    setError('Something went wrong. Please try again.')
    setLoading(false)
    return
  }

  router.push(`/invoice/${data.id}`)
}

  return (
    <main className="min-h-screen bg-gray-50 pb-24">

      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-4 flex items-center gap-3">
        <button
          onClick={() => router.back()}
          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition"
        >
          ←
        </button>
        <h1 className="text-lg font-extrabold text-gray-900">New Invoice</h1>
      </div>

      <div className="px-4 py-6 max-w-2xl mx-auto space-y-4">

        {/* Customer Info */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-4">
          <h2 className="font-bold text-gray-900">Customer Details</h2>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Customer Name *
            </label>
            <input
              type="text"
              placeholder="John Smith"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            />
          </div>



          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Phone <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <input
              type="tel"
              placeholder="+1 234 567 8900"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            />
          </div>
        </div>

        {/* Job Details */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-4">
          <h2 className="font-bold text-gray-900">Job Details</h2>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Job Description *
            </label>
            <textarea
              placeholder="AC unit repair and refrigerant refill..."
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              rows={4}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition resize-none"
            />
          </div>

          {/* Amount and Tax */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Amount ($) *
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-bold">$</span>
                <input
                  type="number"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-8 pr-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Tax Amount ($)
              </label>
              <div className="relative">
                <input
                  type="number"
                  placeholder="0"
                  value={taxAmount2}
                  onChange={(e) => setTaxAmount2(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500">$</span>
              </div>
            </div>
          </div>

          {/* Live Total Preview */}
          {Number(amount) > 0 && (
            <div className="bg-gray-50 rounded-xl p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Subtotal</span>
                <span className="text-gray-900">${subtotal.toFixed(2)}</span>
              </div>
             {Number(taxAmount2) > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Tax</span>
                  <span className="text-gray-900">${taxAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold border-t border-gray-200 pt-2">
                <span className="text-gray-900">Total</span>
                <span className="text-blue-600 text-lg">${total.toFixed(2)}</span>
              </div>
            </div>
          )}
        </div>

        {/* Payment Link */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
          <h2 className="font-bold text-gray-900 mb-4">Payment</h2>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Payment Link <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <input
              type="url"
              placeholder="https://paypal.me/yourname"
              value={paymentLink}
              onChange={(e) => setPaymentLink(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            />
            <p className="text-xs text-gray-400 mt-2">
              PayPal, Venmo, CashApp, Zelle — customers scan QR code to pay
            </p>
          </div>
        </div>

        {/* Error */}
        {error && (
          <p className="text-red-500 text-sm text-center">{error}</p>
        )}

      </div>

      {/* Sticky Submit */}
      <div className="fixed bottom-6 left-0 right-0 px-4">
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full max-w-2xl mx-auto block bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white py-4 rounded-2xl font-bold text-base shadow-lg transition"
        >
          {loading ? 'Creating Invoice...' : 'Generate Invoice ⚡'}
        </button>
      </div>

    </main>
  )
}