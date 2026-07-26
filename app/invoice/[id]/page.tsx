'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { supabase } from '@/app/lib/supabase'
import ScanToPay from '@/app/components/ScanToPay'
import { useAuth, useUser } from '@clerk/nextjs'
import { createAuthClient } from '@/app/lib/supabase'

export default function InvoicePage() {
  const params = useParams()
  const router = useRouter()
  const [invoice, setInvoice] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [marking, setMarking] = useState(false)
  const { getToken } = useAuth()
  const { user } = useUser()

  useEffect(() => {
    fetchInvoice()
  }, [])

    const fetchInvoice = async () => {
  const token = await getToken({ template: 'supabase' })
  const authClient = createAuthClient(token)

  const { data } = await authClient
    .from('invoices')
    .select('*')
    .eq('id', params.id)
    .eq('user_id', user?.id) // Security: only fetch if user owns it
    .single()

  setInvoice(data)
  setLoading(false)
}

const markAsPaid = async () => {
  setMarking(true)

  const token = await getToken({ template: 'supabase' })
  const authClient = createAuthClient(token)

  await authClient
    .from('invoices')
    .update({ status: 'paid' })
    .eq('id', params.id)
    .eq('user_id', user?.id) // Security: ensure user owns this invoice

  setInvoice({ ...invoice, status: 'paid' })
  setMarking(false)
}

  if (loading) return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center">
      <p className="text-gray-500">Loading invoice...</p>
    </main>
  )

  if (!invoice) return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center">
      <p className="text-gray-500">Invoice not found</p>
    </main>
  )

  const subtotal = Number(invoice.amount) || 0
  const taxAmount = Number(invoice.tax_rate) || 0
  const total = subtotal + taxAmount

  const shareWhatsApp = () => {
    const message = `Hi ${invoice.customer_name}! Here is your invoice for: ${invoice.job_description}.\n\nSubtotal: $${subtotal.toFixed(2)}\nTax: $${taxAmount.toFixed(2)}\nTotal Due: $${total.toFixed(2)}\n${invoice.payment_link ? `\nPay here: ${invoice.payment_link}` : ''}`
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`)
  }

  const shareEmail = () => {
    const subject = `Invoice ${invoice.invoice_number} from FieldPay`
    const body = `Hi ${invoice.customer_name},\n\nThank you for your business!\n\nInvoice #: ${invoice.invoice_number}\nJob: ${invoice.job_description}\n\nSubtotal: $${subtotal.toFixed(2)}\nTax: $${taxAmount.toFixed(2)}\nTotal Due: $${total.toFixed(2)}\n${invoice.payment_link ? `\nPay here: ${invoice.payment_link}` : ''}\n\nThank you!`
    window.open(`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`)
  }

  return (
    <main className="min-h-screen bg-gray-50 pb-24">

      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-4 flex items-center gap-3">
       <button
        onClick={() => router.push('/dashboard')}
        className="flex items-center gap-2 bg-[#f2f4f7] hover:bg-[#e8ecf1] px-3 py-2 rounded-lg transition"
      >
        <span className="text-[#1e293b] font-bold text-lg">←</span>
        <span className="text-[#1e293b] font-semibold text-sm">Back</span>
      </button>
        <h1 className="text-lg font-extrabold text-gray-900">Invoice</h1>
        <span className={`ml-auto text-xs px-3 py-1 rounded-full font-medium ${
          invoice.status === 'paid'
            ? 'bg-green-100 text-green-700'
            : 'bg-orange-100 text-orange-700'
        }`}>
          {invoice.status === 'paid' ? '✓ Paid' : '⏳ Pending'}
        </span>
      </div>

      <div className="px-4 py-6 max-w-2xl mx-auto space-y-4">

        {/* Invoice Card */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">

          {/* Invoice Number & Date */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wider">Invoice</p>
              <p className="font-bold text-gray-900">{invoice.invoice_number || 'N/A'}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-400 uppercase tracking-wider">Date</p>
              <p className="font-bold text-gray-900">
                {new Date(invoice.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>

          {/* Customer */}
          <div className="mb-6">
            <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Bill To</p>
            <p className="text-xl font-extrabold text-gray-900">{invoice.customer_name}</p>
            {invoice.customer_phone && (
              <p className="text-gray-500 text-sm mt-1">{invoice.customer_phone}</p>
            )}
          </div>

          {/* Job Description */}
          <div className="mb-6 bg-gray-50 rounded-xl p-4">
            <p className="text-xs text-gray-400 uppercase tracking-wider mb-2">Job Description</p>
            <p className="text-gray-700">{invoice.job_description}</p>
          </div>

          {/* Totals */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Subtotal</span>
              <span className="text-gray-900">${subtotal.toFixed(2)}</span>
            </div>
            {taxAmount > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Tax</span>
                <span className="text-gray-900">${taxAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between font-extrabold border-t border-gray-200 pt-3 mt-2">
              <span className="text-gray-900 text-lg">Total Due</span>
              <span className="text-blue-600 text-2xl">${total.toFixed(2)}</span>
            </div>
          </div>

        </div>

        {/* Scan To Pay */}
        {invoice.payment_link && (
          <ScanToPay
            basePaymentLink={invoice.payment_link}
            total={total}
            customerName={invoice.customer_name}
          />
        )}

       {/* Share Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={shareWhatsApp}
            className="bg-white border border-[#e8ecf1] hover:bg-[#f8fafc] text-[#1e293b] py-3.5 rounded-xl font-semibold text-sm transition flex items-center justify-center gap-2"
            style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}
          >
            <span className="w-2 h-2 rounded-full bg-[#1a7f5c]" />
            WhatsApp
          </button>
      <button
        onClick={shareEmail}
        className="bg-white border border-[#e8ecf1] hover:bg-[#f8fafc] text-[#1e293b] py-3.5 rounded-xl font-semibold text-sm transition flex items-center justify-center gap-2"
        style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}
      >
        <span className="w-2 h-2 rounded-full bg-[#3b6cb4]" />
        Email
      </button>
    </div>

    {/* Mark as Paid */}
    {invoice.status !== 'paid' && (
      <button
        onClick={markAsPaid}
        disabled={marking}
        className="w-full bg-[#1a7f5c] hover:bg-[#156b4d] disabled:opacity-50 text-white py-4 rounded-xl font-bold text-base transition"
        style={{ boxShadow: '0 4px 16px rgba(26,127,92,0.2)' }}
      >
        {marking ? 'Updating...' : 'Mark as Paid'}
      </button>
    )}

{invoice.status === 'paid' && (
  <div className="bg-[#e8f5ef] border border-[#1a7f5c]/20 rounded-xl p-4 text-center">
    <p className="text-[#1a7f5c] font-bold">Payment Received</p>
    <p className="text-[#1a7f5c]/70 text-sm mt-1">This invoice has been marked as paid</p>
  </div>
)}

        {invoice.status === 'paid' && (
          <div className="bg-green-50 border border-green-200 rounded-2xl p-4 text-center">
            <p className="text-green-700 font-bold">✓ Payment Received!</p>
            <p className="text-green-600 text-sm mt-1">
              This invoice has been marked as paid
            </p>
          </div>
        )}

      </div>
    </main>
  )
}